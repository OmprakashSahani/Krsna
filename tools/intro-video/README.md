# Introduction video

Source for the 70-second video that opens from the Moon on the home page:
`public/videos/introduction/introduction.mp4`, its poster `public/images/introduction/introduction-poster.webp`
and captions `public/videos/introduction/introduction.vtt`.

- `intro.html`: the 1280 × 720 stage, eight scenes.
- `intro.js`: `render(t)` draws the frame at `t` seconds, so every render is identical. The Moon uses the same
  shader and NASA map as the site (`src/components/portfolio/MoonGlobe.tsx`).
- `render.mjs`: opens the page in headless Chromium, takes 25 frames a second, and encodes them with the narration.

Scene timing comes from the captions file. Each scene covers a fixed number of caption lines (`perScene` in `render.mjs`).

## Render

These tools are not project dependencies. Install them without saving, from the repo root:

```sh
npm i --no-save playwright ffmpeg-static
npx playwright install chromium
node tools/intro-video/render.mjs stills /tmp/intro   # one frame per scene, to check the look
node tools/intro-video/render.mjs video /tmp/intro    # introduction.mp4 + introduction-poster.webp (about 3 minutes)
```

Then copy the two files into `public/videos/introduction/` and `public/images/introduction/`.

## Narration

By default the audio track of the current video is copied in unchanged. The voice is a computer-voice
placeholder: [Piper](https://github.com/rhasspy/piper) with the `en_US-ryan-high` voice at `--length_scale 1.05`.
It was built one sentence at a time, with 0.5 s of silence before the first line, 0.35 s between lines in a scene,
0.7 s between scenes and 1.2 s at the end.

To use a new recording, such as your own voice:

1. Record it, and update the cue times in `introduction.vtt` to match.
2. Render with `AUDIO=/path/to/recording.wav node tools/intro-video/render.mjs video /tmp/intro`.

If the script changes, update both the captions and the matching text in `intro.html` and `intro.js`.
