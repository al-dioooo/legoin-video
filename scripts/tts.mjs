// Makes the temporary VO: one Edge neural TTS clip per scene and voice, with word timings.
//
//   pnpm vo:tts              both voices
//   pnpm vo:tts tts-gadis    one voice
//
// Each clip is spoken at +0%, then +5% and +10% until it fits its scene: its speech
// (first word to last) must fit the scene's speech budget, which starts on the scene's
// `voOffset`, where the first word lands, and stops VO_TAIL before its end. Clips that still don't fit
// at +10% are kept, listed, and the script exits 1; scenes are never retimed here.
// Writes public/vo/<source>/NN.{mp3,words.json,vtt} and src/vo/tts.json.
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { clipName, scenes } from "../src/timeline.ts";
import { toSpoken } from "../src/subtitles/pronunciations.ts";
import { TTS_RATES, TTS_VOICES, VO_TAIL } from "../src/vo/sources.ts";

const root = new URL("..", import.meta.url).pathname;
const manifestPath = `${root}src/vo/tts.json`;
const sources = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(TTS_VOICES);
// Requests in flight at once; Edge's service throttles larger bursts.
const PARALLEL = 4;

const speak = (voice, rate, text, stem) =>
  new Promise((resolve, reject) => {
    const child = spawn(
      "uv",
      ["run", "--quiet", "--no-project", "--with", "edge-tts==7.4.2", "python", "scripts/edge_tts_words.py", voice, rate, text, stem],
      { cwd: root, stdio: ["ignore", "ignore", "inherit"] },
    );
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`edge-tts failed for ${stem} at ${rate}`))));
  });

const measure = (file) => {
  const result = spawnSync(
    `${root}node_modules/.bin/remotion`,
    ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file],
    { cwd: root, encoding: "utf8" },
  );
  if (result.status !== 0) throw new Error(`ffprobe failed for ${file}:\n${result.stderr}`);
  return Number(result.stdout.trim());
};

const makeClip = async (source, scene) => {
  const clip = clipName(scene.id);
  const stem = `public/vo/${source}/${clip}`;
  const budget = Number((scene.duration - scene.voOffset - VO_TAIL).toFixed(2));
  let entry;
  for (const rate of TTS_RATES) {
    await speak(TTS_VOICES[source], rate, toSpoken(scene.vo), stem);
    const { words } = JSON.parse(readFileSync(`${root}${stem}.words.json`, "utf8"));
    const speech = words.at(-1).end - words[0].start;
    entry = { file: `vo/${source}/${clip}.mp3`, rate, duration: measure(`${stem}.mp3`), speech, budget, words };
    if (speech <= budget) break;
  }
  return [clip, entry];
};

let manifest = {};
try {
  manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
} catch {}

const misfits = [];
for (const source of sources) {
  if (!TTS_VOICES[source]) throw new Error(`Unknown TTS source ${source}; use ${Object.keys(TTS_VOICES).join(" or ")}`);
  mkdirSync(`${root}public/vo/${source}`, { recursive: true });
  const queue = [...scenes];
  const done = [];
  await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      for (let scene = queue.shift(); scene; scene = queue.shift()) done.push(await makeClip(source, scene));
    }),
  );
  done.sort(([a], [b]) => a.localeCompare(b));
  manifest[source] = { voice: TTS_VOICES[source], clips: Object.fromEntries(done) };
  for (const [clip, { rate, duration, speech, budget }] of done) {
    const fits = speech <= budget;
    if (!fits) misfits.push(`${source} ${clip}: speech ${speech.toFixed(2)} s at ${rate}, budget ${budget.toFixed(2)} s`);
    console.log(
      `${source} ${clip}  file ${duration.toFixed(2)} s  speech ${speech.toFixed(2)} s / budget ${budget.toFixed(2)} s  rate ${rate}${fits ? "" : "  DOESN'T FIT"}`,
    );
  }
}

writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 1)}\n`);
if (misfits.length) {
  console.error(`\nThese clips don't fit their scene even at +10%:\n${misfits.join("\n")}`);
  process.exit(1);
}
