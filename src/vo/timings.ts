// Each scene's VO word timings for a source, shared by the player, the word-synced
// animations, the subtitles and `pnpm subs`. Manifests come in as arguments, so Node
// scripts can import this file directly.
import { clipName, FPS, type Scene, scenes } from "../timeline.ts";
import { recordedLine } from "./as-recorded.ts";
import { FALLBACK_TTS, RECORDED_ROOM_TONE, type TtsSource, type VoSource } from "./sources.ts";

export type Word = { text: string; start: number; end: number };
/** src/vo/tts.json per TTS voice and src/vo/recorded.json: word timings from the start of each clip file. */
export type Manifest = { clips: Readonly<Record<string, { words: readonly Word[] }>> };
export type Manifests = Readonly<Record<TtsSource | "recorded", Manifest>>;

export type SceneTimings = {
  /** The line the clip says, in display spelling. */
  line: string;
  /** The source whose words time the scene: the VO source, or the fallback TTS for a recorded clip without timings. */
  timedBy: VoSource;
  /** Seconds into the scene where the clip file starts playing, whole frames. */
  clipStart: number;
  /** The spoken words, in seconds from the scene's start. The first lands on `voOffset`. */
  words: readonly Word[];
};

const toFrame = (seconds: number) => Math.round(seconds * FPS) / FPS;

/**
 * Timings for every scene, by clip name. A recorded clip without timings is timed by the
 * fallback TTS and listed in `missing`, for the caller to warn about.
 */
export const voTimings = (source: VoSource, manifests: Manifests) => {
  const missing: string[] = [];
  const timings: Record<string, SceneTimings> = {};
  for (const scene of scenes as readonly Scene[]) {
    const clip = clipName(scene.id);
    const own = manifests[source].clips[clip]?.words;
    if (!own) missing.push(clip);
    const timedBy = own ? source : FALLBACK_TTS;
    const words = own ?? manifests[FALLBACK_TTS].clips[clip]!.words;
    // The clip plays from where its first word lands on voOffset.
    const shift = toFrame(Math.max(0, scene.voOffset - words[0]!.start));
    timings[clip] = {
      line: timedBy === "recorded" ? recordedLine(scene) : scene.vo,
      timedBy,
      clipStart: own || source !== "recorded" ? shift : toFrame(scene.voOffset - RECORDED_ROOM_TONE),
      words: words.map((w) => ({ text: w.text, start: w.start + shift, end: w.end + shift })),
    };
  }
  return { timings, missing };
};
