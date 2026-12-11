"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { stackedSizes } from "./layout-media";
import styles from "./portfolio.module.css";
import { currentFit } from "./screen-fit";

// NASA's Lunar Reconnaissance Orbiter colour map (CGI Moon Kit, public domain), 1024 × 512.
const MAP = "/images/moon/lroc-color-1k.jpg";
// A still frame of the same render: shown before WebGL starts, and instead of it when WebGL is unavailable.
const STILL = "/images/moon/moon-still.png";
const TURN_SECONDS = 120;   // one full turn
const FRAME_MS = 1000 / 30; // the Moon turns slowly, so 30 frames a second is plenty
const START_ANGLE = 0.6;    // radians: opens on the familiar near side

const VERTEX = "attribute vec2 a;varying vec2 p;void main(){p=a;gl_Position=vec4(a,0.,1.);}";
// Each pixel of the disc is a point on a sphere: find its longitude and latitude on the map,
// then light it from the upper left, a little in front, so most of the face is bright.
const FRAGMENT = `precision mediump float;
varying vec2 p;uniform sampler2D map;uniform float turn;uniform float edge;
void main(){
  float d=dot(p,p);if(d>1.)discard;
  vec3 n=vec3(p,sqrt(1.-d));
  vec2 uv=vec2(fract((atan(n.x,n.z)+turn)/6.2831853+.5),.5-asin(n.y)/3.1415927);
  float light=max(dot(n,normalize(vec3(-.38,.3,.875))),0.);
  vec3 c=min(texture2D(map,uv).rgb*(.1+1.45*pow(light,.7))+vec3(.024,.024,.04),1.);
  float a=clamp((1.-sqrt(d))*edge,0.,1.);
  gl_FragColor=vec4(c*a,a);
}`;

type Moon = { draw: (turn: number) => void; dispose: () => void };

function createMoon(canvas: HTMLCanvasElement, image: HTMLImageElement): Moon | null {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const shader = (type: number, source: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source); gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vertex = shader(gl.VERTEX_SHADER, VERTEX), fragment = shader(gl.FRAGMENT_SHADER, FRAGMENT);
  if (!vertex || !fragment) return null;
  const program = gl.createProgram()!;
  gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  // The map is 1024 × 512 (powers of two), so it can repeat around the globe.
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const turn = gl.getUniformLocation(program, "turn"), edge = gl.getUniformLocation(program, "edge");
  return {
    draw(angle) {
      // Match the canvas to its displayed size (up to 2× for sharp screens), including any scaling to fit the screen.
      const scale = Math.min(window.devicePixelRatio || 1, 2) * currentFit();
      const size = Math.max(1, Math.round(canvas.clientWidth * scale));
      if (canvas.width !== size) { canvas.width = size; canvas.height = size; }
      gl.viewport(0, 0, size, size);
      gl.uniform1f(turn, angle);
      gl.uniform1f(edge, size / 2);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose() {
      gl.deleteTexture(texture); gl.deleteBuffer(buffer); gl.deleteProgram(program);
      gl.deleteShader(vertex); gl.deleteShader(fragment);
    },
  };
}

// A slowly turning Moon. It stops while motion is paused, while the tab is hidden or the Moon is
// off screen, and for visitors who prefer reduced motion (they see one still frame).
// One rotation shared by every Moon on the page: each draws the same angle, and whichever is showing moves it on,
// so a Moon that appears later (Personal philosophy) matches the one already turning.
const clock = { angle: START_ANGLE, at: 0 };
function advance(now: number) {
  // Several Moons may call this in the same frame; only the first moves it. The cap stops a jump after the tab was hidden.
  if (clock.at) clock.angle = (clock.angle + Math.min(Math.max(now - clock.at, 0), 100) / 1000 * (2 * Math.PI / TURN_SECONDS)) % (2 * Math.PI);
  clock.at = now;
  return clock.angle;
}

export function MoonGlobe({ paused }: { paused: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  const resume = useRef<() => void>(() => {});
  const [live, setLive] = useState(false);

  useEffect(() => {
    const element = canvas.current;
    // No WebGL (older browsers, test environments): keep the still image.
    if (!element || typeof window.WebGLRenderingContext === "undefined") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let moon: Moon | null = null, frame = 0, drawn = 0, visible = true, disposed = false;

    const tick = (now: number) => {
      frame = 0;
      if (!moon || pausedRef.current || !visible || reduced?.matches) return;
      // Every Moon draws in the same frames (the same 1/30 s slot of the shared clock) at exactly the same angle.
      const angle = advance(now), slot = Math.floor(now / FRAME_MS);
      if (slot !== drawn) { moon.draw(angle); drawn = slot; }
      frame = requestAnimationFrame(tick);
    };
    resume.current = () => {
      if (frame || !moon) return;
      // After a pause (or while hidden), carry on from where the shared turn stopped, without a jump.
      if (performance.now() - clock.at > 100) clock.at = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const image = new window.Image();
    image.decoding = "async";
    image.onload = () => {
      if (disposed) return;
      moon = createMoon(element, image);
      if (!moon) return;
      moon.draw(clock.angle);
      setLive(true);
      resume.current();
    };
    image.src = MAP;

    const onLost = (event: Event) => { event.preventDefault(); cancelAnimationFrame(frame); frame = 0; moon = null; setLive(false); };
    element.addEventListener("webglcontextlost", onLost);
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) resume.current();
    });
    observer?.observe(element);
    const onResize = () => moon?.draw(clock.angle);
    window.addEventListener("resize", onResize);
    const onMotionPreference = () => { if (reduced?.matches) moon?.draw(clock.angle); else resume.current(); };
    reduced?.addEventListener?.("change", onMotionPreference);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", onResize);
      reduced?.removeEventListener?.("change", onMotionPreference);
      element.removeEventListener("webglcontextlost", onLost);
      moon?.dispose();
      resume.current = () => {};
    };
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) resume.current();
  }, [paused]);

  return (
    <span className={styles.moon} data-live={live} aria-hidden="true">
      <Image className={styles.moonStill} src={STILL} alt="" width={360} height={360} sizes={stackedSizes("110px", "165px")} priority />
      <canvas ref={canvas} className={styles.moonCanvas} />
    </span>
  );
}
