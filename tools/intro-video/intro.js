// Deterministic animation: render(t) draws the frame at time t (seconds).
const $ = id => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
const prog = (t, a, d) => ease((t - a) / d);
const lin = (t, a, d) => clamp((t - a) / d);
const mix = (a, b, p) => a + (b - a) * p;
const BG = "#08090c", INK = "#e9ecf1", ACC = "#b9c5d8";

// The Moon, drawn exactly as on the site (src/components/portfolio/MoonGlobe.tsx): NASA's LRO colour map
// on a lit sphere. Each frame sets its turn from t, so the video renders the same every time.
const MOON_FRAGMENT = `precision mediump float;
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
function makeMoon(host, pixels, image) {
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = pixels; host.appendChild(canvas);
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, "attribute vec2 a;varying vec2 p;void main(){p=a;gl_Position=vec4(a,0.,1.);}"));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, MOON_FRAGMENT));
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(prog, "a"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.viewport(0, 0, pixels, pixels); gl.uniform1f(gl.getUniformLocation(prog, "edge"), pixels / 2);
  const turn = gl.getUniformLocation(prog, "turn");
  return angle => { gl.uniform1f(turn, angle); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
}
const moonTurn = t => 0.6 + t * 2 * Math.PI / 40; // one turn every 40 seconds
const moons = {};
window.moonReady = new Promise(resolve => {
  const image = new Image();
  image.onload = () => {
    moons.mini = makeMoon($("miniMoon"), 64, image);
    moons.big = makeMoon($("bigMoon"), 600, image);
    moons.end = makeMoon($("endMoon"), 260, image);
    resolve();
  };
  image.src = "moon.jpg";
});

const T = window.TIMING; // { total, scenes: [{ start, end, cues: [[a, b], ...] }] }
const sc = T.scenes;
const show = (el, o, x = 0, y = 0, s = 1) => { el.style.opacity = o; el.style.transform = `translate(${x}px, ${y}px) scale(${s})`; };

// ---- static construction for scenes ----
// Scene 2: headline words + timeline nodes
const words1 = "I didn't start with computers.".split(" ");
$("head1").innerHTML = words1.map(w => `<span style="display:inline-block;margin-right:.28em">${w}</span>`).join("");
const tl = [["01", "Diploma", "Computer Engineering"], ["02", "B.Tech", "Computer Science & Engineering"], ["03", "Building", "things myself"]];
const tlx = [200, 640, 1080];
$("nodes1").innerHTML = tlx.map(x => `<circle cx="${x}" cy="430" r="9" fill="${BG}" stroke="${ACC}" stroke-width="1.5"/>`).join("");
$("labels1").innerHTML = tl.map(([n, a, b], i) => `<div class="a" style="left:${tlx[i] - 170}px;width:340px;top:462px;text-align:center"><div style="color:${ACC};font-size:14px;letter-spacing:.12em">${n}</div><div class="serif" style="font-size:30px;margin-top:8px">${a}</div><div style="margin-top:8px;font-size:17px;color:#c9ced8">${b}</div></div>`).join("");

// Scene 3: loop nodes
const loop = [["build", 0], ["measure", 90], ["find where it breaks", 180], ["improve", 270]];
const lp = a => [640 + 180 * Math.cos((a - 90) * Math.PI / 180), 390 + 180 * Math.sin((a - 90) * Math.PI / 180)];
$("nodes2").innerHTML = loop.map(([, a]) => { const [x, y] = lp(a); return `<circle cx="${x}" cy="${y}" r="10" fill="${BG}" stroke="${ACC}" stroke-width="1.5"/>`; }).join("");
$("labels2").innerHTML = loop.map(([w, a]) => { const [x, y] = lp(a);
  const pos = a === 0 ? `left:${x - 200}px;width:400px;top:${y - 58}px;text-align:center` : a === 180 ? `left:${x - 200}px;width:400px;top:${y + 22}px;text-align:center` : a === 90 ? `left:${x + 26}px;top:${y - 16}px` : `left:${x - 226}px;width:200px;top:${y - 16}px;text-align:right`;
  return `<div class="a" style="${pos};font-size:24px">${w}</div>`; }).join("");

// Scene 4: workspace grid + two trajectories
const G = { cols: 28, rows: 20, size: 20 };
let cells = "";
for (let r = 0; r < G.rows; r++) for (let c = 0; c < G.cols; c++) cells += `<rect x="${c * G.size + 1}" y="${r * G.size + 1}" width="${G.size - 2}" height="${G.size - 2}" fill="${ACC}" fill-opacity="0" stroke="#1a1d24"/>`;
const traj = [[1.3, .4, 1.0, 0, 5, .07], [0.9, 2.1, 1.4, 1.2, 7, .05]].map(([fx, px, fy, py, fw, aw]) => Array.from({ length: 700 }, (_, k) => {
  const th = k / 699 * 4 * Math.PI;
  return [280 + 210 * Math.sin(fx * th + px) + 560 * aw * Math.sin(fw * th), 200 + 150 * Math.sin(fy * th + py) + 400 * aw * Math.cos(fw * .7 * th)];
}));
$("grid3").innerHTML = `<g id="cells3">${cells}</g>` + traj.map((_, i) => `<polyline id="tr3${i}" fill="none" stroke="${i ? INK : ACC}" stroke-width="2" stroke-linejoin="round" opacity=".9"/><circle id="hd3${i}" r="5" fill="${i ? INK : ACC}"/>`).join("");
const cellEls = $("cells3").children;
const cellOf = ([x, y]) => clamp(Math.floor(y / G.size), 0, G.rows - 1) * G.cols + clamp(Math.floor(x / G.size), 0, G.cols - 1);

// Scene 5: ranked rows (baseline order -> candidate order)
const rel = [0, 1, 0, 1, 1], widths = [430, 390, 350, 300, 260];
const orderB = [1, 3, 4, 0, 2]; // relevant results move up
$("rows4").innerHTML = rel.map((r, i) => `<div class="a" id="row4${i}" style="left:640px;top:0;width:540px;height:44px;display:flex;align-items:center;gap:14px"><span class="muted" id="rk4${i}" style="width:26px;font-size:15px"></span><span style="height:10px;width:${widths[i]}px;border-radius:5px;background:${r ? "#4f5a6d" : "#22262e"}"></span><span style="width:12px;height:12px;border-radius:50%;${r ? `background:${ACC}` : `border:1px solid #3a404c`}"></span></div>`).join("");

// Scene 6: arrows + bars
$("arrows5").innerHTML = `<path id="ar5a" d="M 222 345 H 372"/><path id="ar5b" d="M 600 345 C 690 345 690 285 772 285"/><path id="ar5c" d="M 600 345 H 772"/><path id="ar5d" d="M 600 345 C 690 345 690 405 772 405"/>`;
for (const p of $("arrows5").children) { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.dataset.len = L; }
$("bars5").innerHTML = [["Plain Codex", 11, "#6d7380"], ["EvidencePatch", 12, ACC]].map(([n, , c], i) => `<div class="a" id="bar5${i}" style="left:100px;top:${492 + i * 62}px;display:flex;align-items:center;gap:20px;font-size:19px"><span style="width:190px">${n}</span><span style="width:600px;height:14px;border-radius:7px;background:#171a21;position:relative"><span id="fill5${i}" style="position:absolute;left:0;top:0;bottom:0;width:0;border-radius:7px;background:${c}"></span></span><span id="num5${i}" style="width:180px">0 / 12 verified</span></div>`).join("");

// Scene 7: GPU tiles
const tiles = Array.from({ length: 24 }, (_, i) => ({ c: i % 6, r: Math.floor(i / 6), h: .55 + .45 * Math.abs(Math.sin(i * 2.3 + 1)) }));
$("tiles6").innerHTML = tiles.map((tile, i) => `<div class="a" id="tile6${i}" style="left:${720 + tile.c * 78}px;top:${200 + tile.r * 78}px;width:70px;height:70px;border-radius:8px;font-size:11px;padding:6px;color:#08090c">GPU ${String(i + 1).padStart(2, "0")}</div>`).join("");
const hot = [224, 112, 58], cool = [79, 107, 120];
const heat = h => `rgb(${hot.map((v, k) => Math.round(mix(cool[k], v, h))).join(",")})`;

function sceneOpacity(i, t) {
  const { start, end } = sc[i];
  const fin = i === 0 ? prog(t, 0, .5) : prog(t, start, .45);
  const fout = i === sc.length - 1 ? 1 : 1 - prog(t, end - .4, .4);
  return Math.min(fin, fout);
}

window.render = function (t) {
  $("bar").style.transform = `scaleX(${clamp(t / T.total)})`;
  moons.mini(moonTurn(t));
  sc.forEach((_, i) => { const o = sceneOpacity(i, t); const el = $("sc" + i); el.style.opacity = o; el.style.visibility = o > 0.001 ? "visible" : "hidden"; });

  // 1 · introduction
  { const s = sc[0], [c1, c2] = s.cues;
    const move = prog(t, 1.5, 1.2); // the big Moon shrinks onto the ring and orbits the photo
    const ang = (-90 + t * 32) * Math.PI / 180;
    const cx = mix(370, 370 + 166 * Math.cos(ang), move), cy = mix(360, 360 + 166 * Math.sin(ang), move);
    const size = mix(300, 46, move);
    const bc = $("bigMoon"); bc.style.width = bc.style.height = size + "px";
    bc.style.opacity = prog(t, .05, .6);
    bc.style.transform = `translate(${cx - size / 2}px, ${cy - size / 2}px)`;
    moons.big(moonTurn(t));
    $("ring0").style.strokeDashoffset = 1043 * (1 - prog(t, 1.7, 1.6));
    show($("photo"), prog(t, 2.0, 1.0), 0, 0, mix(.9, 1, prog(t, 2.0, 1.2)));
    show($("e0"), prog(t, .5, .6), 0, 10 * (1 - prog(t, .5, .6)));
    $("name0").style.transform = `translateY(${110 * (1 - prog(t, c1[0], .9))}%)`;
    show($("role0"), prog(t, c2[0], .6), 0, 12 * (1 - prog(t, c2[0], .6)));
    [...$("tags0").children].forEach((tag, k) => { const a = c2[0] + .5 + k * (c2[1] - c2[0] - .8) / 4; show(tag, prog(t, a, .45), 0, 14 * (1 - prog(t, a, .45))); });
  }
  // 2 · background
  { const s = sc[1], [c1, c2] = s.cues;
    [...$("head1").children].forEach((w, k) => { const a = c1[0] - .1 + k * .2; show(w, prog(t, a, .5), 0, 22 * (1 - prog(t, a, .5))); });
    const draw = lin(t, c2[0] - .2, (c2[1] - c2[0]) * .85);
    $("line1").style.strokeDashoffset = 880 * (1 - draw);
    [...$("nodes1").children].forEach((n, k) => { const at = (tlx[k] - 200) / 880, on = draw >= at - .001;
      n.setAttribute("fill", on ? ACC : BG); });
    [...$("labels1").children].forEach((l, k) => { const at = c2[0] - .2 + (tlx[k] - 200) / 880 * (c2[1] - c2[0]) * .85; show(l, prog(t, at, .5), 0, 16 * (1 - prog(t, at, .5))); });
  }
  // 3 · how I work
  { const s = sc[2], [c1] = s.cues;
    $("loop2").style.strokeDashoffset = 1131 * (1 - prog(t, s.start + .1, 1.0));
    const p = lin(t, c1[0] + .9, c1[1] - c1[0] - .6); // dot travels as each step is spoken
    const a = p * 360; const [x, y] = lp(a);
    $("dot2").setAttribute("cx", x); $("dot2").setAttribute("cy", y); $("dot2").style.opacity = prog(t, c1[0] + .7, .3);
    [...$("nodes2").children].forEach((n, k) => n.setAttribute("fill", p * 360 >= loop[k][1] - .5 && t > c1[0] + .8 ? ACC : BG));
    [...$("labels2").children].forEach((l, k) => { const on = p * 360 >= loop[k][1] - .5 && t > c1[0] + .8; l.style.color = on ? INK : "#5b6270"; l.style.opacity = prog(t, s.start + .3 + k * .12, .5); });
  }
  // 4 · LeRobot
  { const s = sc[3];
    const p = lin(t, s.start + .4, s.end - s.start - .9);
    const counts = new Uint16Array(G.cols * G.rows);
    traj.forEach((pts, i) => {
      const n = Math.max(1, Math.floor(p * (pts.length - 1)));
      for (let k = 0; k < n; k++) counts[cellOf(pts[k])]++;
      $("tr3" + i).setAttribute("points", pts.slice(0, n).map(q => q.map(v => v.toFixed(1)).join(",")).join(" "));
      const [hx, hy] = pts[n - 1]; $("hd3" + i).setAttribute("cx", hx); $("hd3" + i).setAttribute("cy", hy);
    });
    for (let k = 0; k < cellEls.length; k++) cellEls[k].setAttribute("fill-opacity", Math.min(.75, counts[k] * .12).toFixed(2));
  }
  // 5 · SearchEval
  { const s = sc[4], dur = s.end - s.start;
    const q = "robot arm datasets"; $("qtext4").textContent = q.slice(0, Math.floor(q.length * lin(t, s.start + .3, 1.0)));
    const swap = prog(t, s.start + dur * .45, .9);
    $("method4").textContent = swap > .5 ? "CANDIDATE RANKING" : "BASELINE RANKING";
    rel.forEach((_, i) => { const ya = 236 + i * 56, yb = 236 + orderB.indexOf(i) * 56; const row = $("row4" + i);
      row.style.opacity = prog(t, s.start + .5 + i * .12, .4); row.style.top = mix(ya, yb, swap) + "px";
      $("rk4" + i).textContent = String((swap > .5 ? orderB.indexOf(i) : i) + 1); });
    [...$("chips4").children].forEach((c, k) => show(c, prog(t, s.start + dur * .62 + k * .18, .4), 0, 10 * (1 - prog(t, s.start + dur * .62 + k * .18, .4))));
    show($("check4"), prog(t, s.start + dur * .82, .5));
  }
  // 6 · EvidencePatch
  { const s = sc[5], [c1, c2] = s.cues;
    const steps = [["f5a", c1[0] + .1], ["ar5a", c1[0] + .6], ["f5b", c1[0] + 1.1], ["ar5b", c1[0] + 1.7], ["ar5c", c1[0] + 1.9], ["ar5d", c1[0] + 2.1], ["f5c", c1[0] + 2.3], ["f5d", c1[0] + 2.45], ["f5e", c1[0] + 2.6]];
    for (const [id, a] of steps) { const el = $(id);
      if (id.startsWith("ar")) el.style.strokeDashoffset = el.dataset.len * (1 - prog(t, a, .6)); else show(el, prog(t, a, .45), 0, 10 * (1 - prog(t, a, .45))); }
    [11, 12].forEach((v, i) => { const a = c2[0] + .3 + i * .9, p = prog(t, a, 1.6);
      show($("bar5" + i), prog(t, a - .3, .4)); $("fill5" + i).style.width = (600 * v / 12 * p) + "px";
      $("num5" + i).textContent = `${Math.round(v * p)} / 12 verified`; });
    show($("note5"), prog(t, c2[1] - 1.2, .6));
  }
  // 7 · ThermalShift
  { const s = sc[6], [, c2] = s.cues;
    tiles.forEach((tile, i) => { const p = prog(t, c2[0] + (i % 6) * .12 + tile.r * .1, 2.2);
      const el = $("tile6" + i); el.style.background = heat(tile.h * (1 - .45 * p)); show(el, prog(t, s.start + .2 + i * .02, .4)); });
    const p = prog(t, c2[0] + .2, 2.6); $("count6").textContent = (20.1 * p).toFixed(1) + "%";
    show($("count6"), prog(t, c2[0] - .2, .4)); show($("lbl6"), prog(t, c2[0], .5));
    show($("dead6"), prog(t, c2[0] + (c2[1] - c2[0]) * .7, .5)); show($("replay6"), prog(t, c2[0] + (c2[1] - c2[0]) * .45, .5));
  }
  // 8 · contact
  { const s = sc[7], [c1, c2] = s.cues;
    show($("endMoon"), prog(t, s.start + .1, .6), 0, 0, mix(.6, 1, prog(t, s.start + .1, .8)));
    moons.end(moonTurn(t));
    show($("talk7"), prog(t, c1[0], .6), 0, 16 * (1 - prog(t, c1[0], .6)));
    show($("line7"), prog(t, c1[0] + .9, .6));
    [...$("links7").children].forEach((l, k) => show(l, prog(t, c2[0] + k * .5, .5), 0, 10 * (1 - prog(t, c2[0] + k * .5, .5))));
    $("fade").style.opacity = prog(t, T.total - .9, .9);
  }
};
