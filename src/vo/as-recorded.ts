// Where the recorded VO says something other than the storyboard line. The storyboard keeps
// the script; the recorded VO's subtitles and its forced alignment (`pnpm vo:align`) follow
// what was actually said. Display spelling, as in the storyboard.
import type { Scene } from "../timeline.ts";

export const AS_RECORDED: Readonly<Partial<Record<number, string>>> = {};

export const recordedLine = (scene: Scene) => AS_RECORDED[scene.id] ?? scene.vo;
