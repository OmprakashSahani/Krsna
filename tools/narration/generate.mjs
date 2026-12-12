// Turns the site's long reads into audio for "Listen". See README.md.
//   node tools/narration/generate.mjs <texts folder>
// The texts folder comes from the narration test (NARRATION_EXPORT). For each read whose text changed, this
// speaks every block with Kokoro-82M (Apache-2.0, run locally), writes public/audio/narration/<id>.mp3,
// and records its length, text hash and block start times in src/data/narration.json.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { KokoroTTS } from "kokoro-js";
import { Mp3Encoder } from "@breezystack/lamejs";
import { narrationHash } from "../../src/components/narration/narration-text.ts";

const VOICE = "am_michael";
const RATE = 24000;
const KBPS = 48;
const GAP = { sentence: .3, block: .6, heading: .8 };
const root = path.resolve(import.meta.dirname, "../..");
const manifestPath = path.join(root, "src/data/narration.json");
const audioDir = path.join(root, "public/audio/narration");

// How the text is said, not what it says: spell out acronyms, read symbols as words.
const SAY = [
  [/(\d\.\d+) cm\b/g, "$1 centimetres"], [/\bPR\b/g, "P R"], [/\bCI\b/g, "C I"], [/\bPUE\b/g, "P U E"],
  [/\bCP-SAT\b/g, "C P SAT"], [/\bOR-Tools\b/g, "O R Tools"], [/\bP(10|90)\b/g, "P $1"],
  [/\bThermalShift\b/g, "Thermal Shift"], [/\bFortyGuard\b/g, "Forty Guard"],
  [/(\d)–(\d)/g, "$1 to $2"], [/\s×\s/g, " times "], [/\s−\s/g, " minus "], [/(\d) cm\b/g, "$1 centimetre"], [/(\d) Hz\b/g, "$1 hertz"],
  [/\bACT\b/g, "A C T"], [/\bPPO\b/g, "P P O"], [/\bGRU\b/g, "G R U"], [/\bKV\b/g, "K V"], [/\bGPU\b/g, "G P U"],
  [/\bICRA\b/g, "I C R A"], [/\bCoRL\b/g, "Coral"], [/\bDK1\b/g, "D K 1"], [/\bTransformer-XL\b/g, "Transformer X L"],
  [/\barXiv\b/g, "archive"], [/\b3D\b/g, "3 D"], [/\b4h\b/g, "4 hour"],
  [/\bTF-IDF\b/g, "T F I D F"], [/\bBM25\b/g, "B M 25"], [/\bNDCG\b/g, "N D C G"], [/\bMRR\b/g, "M R R"],
  [/\bJSONL\b/g, "Jason L"], [/\bqrels\b/g, "Q rels"], [/\bURDF\b/g, "U R D F"], [/\bMCP\b/g, "M C P"],
  [/\bCLI\b/g, "C L I"], [/\bFastAPI\b/g, "Fast A P I"], [/\bHTTP\b/g, "H T T P"], [/\bAPI\b/g, "A P I"],
  [/\bTRLC-DK1\b/g, "T R L C D K 1"], [/\bLeRobot\b/g, "Le Robot"], [/\bPyTorch\b/g, "Pie Torch"],
  [/\bSearchEval\b/g, "Search Eval"], [/\bEvidencePatch\b/g, "Evidence Patch"], [/\bgpt-5\.6-sol\b/gi, "GPT 5.6 Sol"],
  [/\bB\.Tech\b/g, "B Tech"], [/\bC\+\+/g, "C plus plus"], [/\bML\b/g, "M L"], [/\bAI\b/g, "A I"], [/\bCNNs\b/g, "C N Ns"],
  [/@(\d+)/g, " at $1"], [/(\d)\s*\/\s*(\d)/g, "$1 of $2"], [/(\d)×/g, "$1 times"], [/\+(\d)/g, "plus $1"],
  [/(\d) m\b/g, "$1 metres"], [/_/g, " "], [/\s*\/\s*/g, ", "], [/\s*[·—–]\s*/g, ", "], [/[“”"]/g, ""],
];

function speakable(text) {
  let said = text.replace(/^\s*→\s*/, "");
  // A chain of steps (learn → build → test …) reads as a list; a single arrow reads as "to".
  said = (said.match(/→/g) ?? []).length > 1 ? said.replace(/\s*→\s*/g, ", ") : said.replace(/\s*→\s*/g, " to ");
  for (const [pattern, replacement] of SAY) said = said.replace(pattern, replacement);
  return said.replace(/\s+/g, " ").replace(/\s+([,.;:])/g, "$1").trim();
}

// Sentences, with any very long one split at a semicolon or comma.
function sentences(text) {
  const parts = text.split(/(?<=[.!?:])\s+(?=[A-Z0-9])/);
  return parts.flatMap(part => {
    if (part.length <= 320) return [part];
    const pieces = [];
    let rest = part;
    while (rest.length > 320) {
      const cut = Math.max(rest.lastIndexOf("; ", 320), rest.lastIndexOf(", ", 320));
      if (cut < 80) break;
      pieces.push(rest.slice(0, cut + 1));
      rest = rest.slice(cut + 2);
    }
    return [...pieces, rest];
  });
}

const isHeading = text => text.length < 70 && !/[.!?:]$/.test(text);

// Cut each clip's own leading and trailing silence so the gaps are ours.
function trim(samples) {
  const loud = .01;
  let start = 0, end = samples.length;
  while (start < end && Math.abs(samples[start]) < loud) start++;
  while (end > start && Math.abs(samples[end - 1]) < loud) end--;
  const pad = Math.round(RATE * .03);
  return samples.subarray(Math.max(0, start - pad), Math.min(samples.length, end + pad));
}

function mp3(chunks) {
  const encoder = new Mp3Encoder(1, RATE, KBPS);
  const out = [];
  for (const chunk of chunks) {
    const pcm = new Int16Array(chunk.length);
    for (let i = 0; i < chunk.length; i++) pcm[i] = Math.max(-1, Math.min(1, chunk[i])) * 32767;
    for (let i = 0; i < pcm.length; i += 1152) out.push(encoder.encodeBuffer(pcm.subarray(i, i + 1152)));
  }
  out.push(encoder.flush());
  return Buffer.concat(out.map(part => Buffer.from(part.buffer, part.byteOffset, part.byteLength)));
}

const textsDir = process.argv[2];
if (!textsDir) throw new Error("Usage: node tools/narration/generate.mjs <texts folder from the narration test>");
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : {};
const reads = readdirSync(textsDir).filter(name => name.endsWith(".json")).map(name => JSON.parse(readFileSync(path.join(textsDir, name), "utf8")));
mkdirSync(audioDir, { recursive: true });

let tts;
for (const { id, title, texts } of reads) {
  const hash = narrationHash(texts);
  if (manifest[id]?.hash === hash && existsSync(path.join(root, "public", manifest[id].src))) { console.log(`${id}: up to date`); continue; }
  tts ??= await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "fp32", device: "cpu" });
  const began = Date.now();
  const chunks = [];
  const starts = [];
  let length = 0;
  const silence = seconds => { const gap = new Float32Array(Math.round(seconds * RATE)); chunks.push(gap); length += gap.length; };
  silence(.25);
  for (const text of texts) {
    starts.push(Math.round(length / RATE * 100) / 100);
    const said = sentences(speakable(text));
    for (const [index, sentence] of said.entries()) {
      const audio = await tts.generate(sentence, { voice: VOICE });
      const clip = trim(audio.audio);
      chunks.push(clip);
      length += clip.length;
      if (index < said.length - 1) silence(GAP.sentence);
    }
    silence(isHeading(text) ? GAP.heading : GAP.block);
  }
  const file = `${id}.mp3`;
  writeFileSync(path.join(audioDir, file), mp3(chunks));
  manifest[id] = { src: `/audio/narration/${file}`, duration: Math.round(length / RATE * 10) / 10, hash, starts };
  writeFileSync(manifestPath, `${JSON.stringify(Object.fromEntries(Object.entries(manifest).sort()), null, 2)}\n`);
  console.log(`${id} (${title}): ${(length / RATE / 60).toFixed(1)} min of audio in ${((Date.now() - began) / 60000).toFixed(1)} min`);
}
