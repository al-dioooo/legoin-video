// Checks that src/timeline.ts mirrors storyboard/STORYBOARD.md: each scene's time,
// length, type, on-screen text and VO line. Exits non-zero on the first mismatch list.
import { readFileSync } from "node:fs";
import { DURATION_IN_SECONDS, scenes } from "../src/timeline.ts";

const markdown = readFileSync(new URL("../storyboard/STORYBOARD.md", import.meta.url), "utf8");
const section = (title) => markdown.split(`\n## ${title}\n`)[1]?.split("\n## ")[0] ?? "";
const rows = (text) =>
  text
    .split("\n")
    .filter((line) => /^\| \d+ \|/.test(line))
    .map((line) => line.slice(2, -2).split(" | "));
const seconds = (time) => {
  const [m, s] = time.split(":").map(Number);
  return m * 60 + s;
};

const problems = [];
const expect = (scene, field, actual, wanted) => {
  if (JSON.stringify(actual) !== JSON.stringify(wanted)) {
    problems.push(`scene ${scene}: ${field} is ${JSON.stringify(actual)}, storyboard says ${JSON.stringify(wanted)}`);
  }
};

const sceneRows = rows(section("Scenes"));
const voRows = rows(section("VO script"));
expect("all", "scene count", scenes.length, sceneRows.length);

for (const [i, scene] of scenes.entries()) {
  const [number, time, length, type, , , onScreen, vo] = sceneRows[i] ?? [];
  const [from, to] = (time ?? "").split("–").map(seconds);
  expect(scene.id, "number", scene.id, Number(number));
  expect(scene.id, "start", scene.start, from);
  expect(scene.id, "duration", scene.duration, to - from);
  expect(scene.id, "length column", `${scene.duration} s`, length);
  expect(scene.id, "type", scene.type, type);
  expect(scene.id, "on-screen text", scene.onScreen, [...(onScreen ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]));
  expect(scene.id, "VO", scene.vo, vo);
  expect(scene.id, "VO script line", scene.vo, voRows[i]?.[2]);
  expect(scene.id, "VO script time", scene.start, seconds(voRows[i]?.[1] ?? ""));
}

const last = scenes.at(-1);
expect("all", "total length", last.start + last.duration, DURATION_IN_SECONDS);

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`timeline matches the storyboard: ${scenes.length} scenes, ${DURATION_IN_SECONDS} s`);
