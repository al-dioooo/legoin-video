// Word timings for the recorded VO, and a check that it says the script.
//
//   pnpm vo:align [SOURCE_DIR]     default $VO_SRC, else ../.orchestration/vo-recorded-src
//
// Run after `pnpm vo:prepare`, under the heavy-work lock on a shared host. Through
// scripts/vo_align.py (Whisper large-v3-turbo via stable-ts, CPU, 6 threads) it
// forced-aligns each public/vo/recorded/NN.wav to its line as spoken (the line as read,
// from src/vo/as-recorded.ts, with PRONUNCIATIONS applied) and transcribes it freely.
// Writes public/vo/recorded/NN.words.json, src/vo/recorded.json (the timings the video
// uses) and public/vo/recorded/align-report.json: word confidence for the prepared clip
// and its source, the free transcript, and where it differs from the line. Prints each
// clip's speech against its scene, with the length the retiming rule asks for.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { toSpoken } from "../src/subtitles/pronunciations.ts";
import { clipName, scenes } from "../src/timeline.ts";
import { recordedLine } from "../src/vo/as-recorded.ts";
import { VO_TAIL } from "../src/vo/sources.ts";

const root = path.resolve(import.meta.dirname, "..");
const dir = path.join(root, "public/vo/recorded");
const source = path.resolve(root, process.argv[2] ?? process.env.VO_SRC ?? "../.orchestration/vo-recorded-src");
const LEAD = 0.3;
/** An aligned first word starting this much after the speech onset starts at the onset instead. */
const LATE_START = 0.1;

const clips = Object.fromEntries(scenes.map((s) => [clipName(s.id), toSpoken(recordedLine(s))]));
const run = spawnSync("uv", ["run", "--quiet", "scripts/vo_align.py"], {
  cwd: root,
  input: JSON.stringify({ source, clips }),
  encoding: "utf8",
  stdio: ["pipe", "pipe", "inherit"],
  maxBuffer: 64 * 1024 * 1024,
});
if (run.status !== 0) throw new Error("vo_align.py failed");
const aligned = JSON.parse(run.stdout);
const prep = JSON.parse(readFileSync(path.join(dir, "prep-report.json"), "utf8"));

/** Indonesian number words for the digits Whisper writes, 0–99. */
const UNITS = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan"];
const spellNumber = (n) => {
  if (n < 10) return UNITS[n];
  if (n === 10) return "sepuluh";
  if (n === 11) return "sebelas";
  if (n < 20) return `${UNITS[n % 10]} belas`;
  return `${UNITS[Math.floor(n / 10)]} puluh${n % 10 ? ` ${UNITS[n % 10]}` : ""}`;
};
const tokens = (text) =>
  text
    .toLowerCase()
    .replace(/\b\d{1,2}\b/g, (d) => spellNumber(Number(d)))
    .split(/[\s-]+/)
    .map((w) => w.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter(Boolean);

/** Word-level differences between the line and what was heard, as {line, heard} hunks. */
const diff = (line, heard) => {
  const a = tokens(line);
  const b = tokens(heard);
  const lcs = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
  }
  const hunks = [];
  let hunk = null;
  let i = 0;
  let j = 0;
  const flush = () => {
    if (hunk) hunks.push({ line: hunk.line.join(" "), heard: hunk.heard.join(" ") });
    hunk = null;
  };
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      flush();
      i++;
      j++;
    } else {
      hunk ??= { line: [], heard: [] };
      if (j >= b.length || (i < a.length && lcs[i + 1][j] >= lcs[i][j + 1])) hunk.line.push(a[i++]);
      else hunk.heard.push(b[j++]);
    }
  }
  flush();
  return hunks;
};

const manifest = { model: null, clips: {} };
const report = {};
console.log("clip  speech  scene  needs  first word  p prepared/source  heard ≠ line");
for (const scene of scenes) {
  const clip = clipName(scene.id);
  const { model, words } = JSON.parse(readFileSync(path.join(dir, `${clip}.words.json`), "utf8"));
  const { probability, lowest, heard } = aligned[clip];
  // Whisper places a clip's first word worst, sometimes with no length or after a pause
  // that isn't there. It starts where the prep's gate first hears speech.
  const onset = prep.clips[clip].prepared.speechStart;
  const firstWordFix = words[0].start - onset > LATE_START || words[0].end - words[0].start < 0.02 ? { from: words[0].start, to: onset } : null;
  if (firstWordFix) words[0].start = onset;
  manifest.model = model;
  manifest.clips[clip] = {
    file: `vo/recorded/${clip}.wav`,
    duration: prep.clips[clip].prepared.duration,
    words: words.map(({ text, start, end }) => ({ text, start, end })),
  };
  const speech = words.at(-1).end - words[0].start;
  const needs = Math.max(scene.duration, Math.ceil((LEAD + speech + VO_TAIL) * 2) / 2);
  const deviations = diff(clips[clip], heard);
  report[clip] = { probability, lowest, firstWordFix, speech: Number(speech.toFixed(3)), heard, deviations };
  console.log(
    `${clip}    ${speech.toFixed(2).padStart(5)}  ${String(scene.duration).padStart(5)}  ${String(needs).padStart(5)}  ${words[0].start.toFixed(2).padStart(10)}  ${probability.prepared}/${probability.source}  ${deviations.map((d) => `"${d.line}" → "${d.heard}"`).join("; ")}`,
  );
}
writeFileSync(path.join(root, "src/vo/recorded.json"), `${JSON.stringify(manifest, null, 1)}\n`);
writeFileSync(path.join(dir, "align-report.json"), `${JSON.stringify({ model: manifest.model, clips: report }, null, 1)}\n`);
