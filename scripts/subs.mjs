// Subtitle sidecars from the same cues the video burns in.
//
//   pnpm subs           checks the cues, then writes out/legoin-demo.{srt,vtt} and review/subtitles.srt
//   pnpm check:subs     checks only
//
// Checks: the TTS spoke exactly the VO line with PRONUNCIATIONS applied, every written
// word lines up with the words the TTS spoke, and every cue keeps to two lines of 42
// characters, shows for at least a second, overlaps no other and stays inside its scene.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { buildCues, MAX_LINE, MAX_LINES, MIN_DURATION, toSrt, toVtt } from "../src/subtitles/cues.ts";
import { PRONUNCIATIONS, toSpoken } from "../src/subtitles/pronunciations.ts";
import { clipName, FPS, scenes } from "../src/timeline.ts";

const root = path.resolve(import.meta.dirname, "..");
const read = (file) => JSON.parse(readFileSync(path.join(root, file), "utf8"));
const problems = [];

for (const scene of scenes) {
  const { text } = read(`public/vo/tts-ardi/${clipName(scene.id)}.words.json`);
  if (text !== toSpoken(scene.vo)) problems.push(`scene ${scene.id}: the TTS was given "${text}", not the VO line with PRONUNCIATIONS applied`);
}
for (const { display } of PRONUNCIATIONS) {
  if (!scenes.some((s) => s.vo.includes(display))) problems.push(`PRONUNCIATIONS has "${display}", which no VO line uses`);
}

const tts = read("src/vo/tts.json");
const cues = buildCues(Object.fromEntries(Object.entries(tts["tts-ardi"].clips).map(([clip, { words }]) => [clip, words])));
const frame = 1 / FPS;
for (const [i, cue] of cues.entries()) {
  const scene = scenes.find((s) => s.id === cue.scene);
  const where = `cue ${cue.index} (scene ${cue.scene})`;
  if (cue.lines.length > MAX_LINES) problems.push(`${where} has ${cue.lines.length} lines`);
  for (const line of cue.lines) if (line.length > MAX_LINE) problems.push(`${where}: "${line}" is ${line.length} characters`);
  if (cue.end - cue.start < MIN_DURATION - frame / 2) problems.push(`${where} shows for ${(cue.end - cue.start).toFixed(2)} s`);
  if (cue.start < scene.start || cue.end > scene.start + scene.duration) problems.push(`${where} leaves its scene`);
  const next = cues[i + 1];
  if (next && next.start < cue.end) problems.push(`${where} overlaps cue ${next.index}`);
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`${cues.length} cues check out`);

if (!process.argv.includes("--check")) {
  mkdirSync(path.join(root, "out"), { recursive: true });
  mkdirSync(path.join(root, "review"), { recursive: true });
  writeFileSync(path.join(root, "out/legoin-demo.srt"), toSrt(cues));
  writeFileSync(path.join(root, "out/legoin-demo.vtt"), toVtt(cues));
  writeFileSync(path.join(root, "review/subtitles.srt"), toSrt(cues));
  console.log("wrote out/legoin-demo.srt, out/legoin-demo.vtt and review/subtitles.srt");
}
