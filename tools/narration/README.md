# Listen: the read-aloud audio

About, the three case studies and the three posts each have a **Listen** control. Its audio is the page's own
text read by **Kokoro-82M** (Apache-2.0), an open-source voice model run on this machine: no account, no API
key, nothing sent anywhere. The voice is `am_michael`. The control says "AI voice", because it isn't Omprakash's.

- `generate.mjs`: speaks each block of text, writes `public/audio/narration/<id>.mp3` (48 kbps mono) and
  records its length, a hash of its text and when each block starts in `src/data/narration.json`. The start
  times let the page light up the paragraph being read.
- What is read is decided by `narrationBlocks` in `src/components/narration/narration-text.ts`: the story, not
  the facts column, the "At a glance" strip, buttons or anything marked `data-narration-skip`.
- `generate.mjs` also has the pronunciation list (`SAY`): acronyms spelled out, symbols read as words.

## After changing the text of a long read

`npm test` fails when a read's text no longer matches its audio. Make it again (only changed reads are redone;
about 1.5 minutes of work per minute of audio on a laptop CPU):

```sh
npm i --prefix tools/narration --onnxruntime-node-install-cuda=skip
NARRATION_EXPORT=/tmp/narration-texts npx vitest run src/components/narration
node tools/narration/generate.mjs /tmp/narration-texts
```

The first run downloads the model (about 330 MB) to the Hugging Face cache.
