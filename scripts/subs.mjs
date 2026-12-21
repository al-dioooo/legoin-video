// Subtitle sidecars from the same cues the video burns in, for the default VO source.
//
//   pnpm subs           checks the cues, then writes out/legoin-demo.{srt,vtt} and review/subtitles.srt
//   pnpm check:subs     checks only
//
// Checks, for the recorded VO and the Ardi TTS:
// - each clip was given exactly its line with PRONUNCIATIONS applied (for the recorded VO,
//   the line as read, from src/vo/as-recorded.ts), and every written word lines up with the
//   spoken words;
// - every clip's speech starts on its scene's voOffset, ends VO_TAIL before the scene does,
//   and the file ends inside the scene;
// - every cue keeps to two lines of 42 characters, shows for at least a second, overlaps no
//   other and stays inside its scene, and each scene's first cue starts within 150 ms of its
//   first word.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { buildCues, MAX_LINE, MAX_LINES, MIN_DURATION, toSrt, toVtt } from "../src/subtitles/cues.ts";
import { PRONUNCIATIONS, toSpoken } from "../src/subtitles/pronunciations.ts";
import { clipName, FPS, scenes } from "../src/timeline.ts";
import { recordedLine } from "../src/vo/as-recorded.ts";
import { DEFAULT_VO_SOURCE, VO_TAIL } from "../src/vo/sources.ts";
import { voTimings } from "../src/vo/timings.ts";

const root = path.resolve(import.meta.dirname, "..");
const read = (file) => JSON.parse(readFileSync(path.join(root, file), "utf8"));
const manifests = { ...read("src/vo/tts.json"), recorded: read("src/vo/recorded.json") };
const CHECKED = ["recorded", "tts-ardi"];
const FIRST_CUE_SLACK = 0.15;
const frame = 1 / FPS;
const problems = [];

for (const { display } of PRONUNCIATIONS) {
  if (!scenes.some((s) => s.vo.includes(display))) problems.push(`PRONUNCIATIONS has "${display}", which no VO line uses`);
}

const cuesBySource = {};
for (const source of CHECKED) {
  const { timings, missing } = voTimings(source, manifests);
  if (missing.length) problems.push(`${source}: no word timings for clip ${missing.join(", ")}`);
  for (const scene of scenes) {
    const clip = clipName(scene.id);
    const line = source === "recorded" ? recordedLine(scene) : scene.vo;
    const { text } = read(`public/vo/${source}/${clip}.words.json`);
    if (text !== toSpoken(line)) problems.push(`${source} ${clip}: the clip was aligned to "${text}", not its line with PRONUNCIATIONS applied`);
    const { words, clipStart } = timings[clip];
    const where = `${source} ${clip}`;
    if (Math.abs(words[0].start - scene.voOffset) > frame) problems.push(`${where}: speech starts ${words[0].start.toFixed(2)} s in, not on voOffset ${scene.voOffset}`);
    if (words.at(-1).end > scene.duration - VO_TAIL + frame / 2) {
      problems.push(`${where}: speech ends ${words.at(-1).end.toFixed(2)} s in, past the scene's ${scene.duration} s less the ${VO_TAIL} s tail`);
    }
    const file = manifests[source].clips[clip].duration;
    if (clipStart + file > scene.duration + frame / 2) problems.push(`${where}: the file runs ${(clipStart + file - scene.duration).toFixed(2)} s past the scene`);
  }

  const cues = buildCues(timings);
  cuesBySource[source] = cues;
  for (const [i, cue] of cues.entries()) {
    const scene = scenes.find((s) => s.id === cue.scene);
    const where = `${source} cue ${cue.index} (scene ${cue.scene})`;
    if (cue.lines.length > MAX_LINES) problems.push(`${where} has ${cue.lines.length} lines`);
    for (const line of cue.lines) if (line.length > MAX_LINE) problems.push(`${where}: "${line}" is ${line.length} characters`);
    if (cue.end - cue.start < MIN_DURATION - frame / 2) problems.push(`${where} shows for ${(cue.end - cue.start).toFixed(2)} s`);
    if (cue.start < scene.start || cue.end > scene.start + scene.duration) problems.push(`${where} leaves its scene`);
    const next = cues[i + 1];
    if (next && next.start < cue.end) problems.push(`${where} overlaps cue ${next.index}`);
    if (cues[i - 1]?.scene !== cue.scene) {
      const first = scene.start + timings[clipName(scene.id)].words[0].start;
      if (Math.abs(cue.start - first) > FIRST_CUE_SLACK) problems.push(`${where} starts ${(cue.start - first).toFixed(3)} s off the first word`);
    }
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(CHECKED.map((source) => `${source}: ${cuesBySource[source].length} cues`).join(", ") + " check out");

if (!process.argv.includes("--check")) {
  const cues = cuesBySource[DEFAULT_VO_SOURCE] ?? buildCues(voTimings(DEFAULT_VO_SOURCE, manifests).timings);
  mkdirSync(path.join(root, "out"), { recursive: true });
  mkdirSync(path.join(root, "review"), { recursive: true });
  writeFileSync(path.join(root, "out/legoin-demo.srt"), toSrt(cues));
  writeFileSync(path.join(root, "out/legoin-demo.vtt"), toVtt(cues));
  writeFileSync(path.join(root, "review/subtitles.srt"), toSrt(cues));
  console.log(`wrote ${DEFAULT_VO_SOURCE} cues to out/legoin-demo.srt, out/legoin-demo.vtt and review/subtitles.srt`);
}
