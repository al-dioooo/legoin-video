// Subtitle cues from the VO script, timed by the Ardi TTS word boundaries. One source for
// the burned-in subtitles and the .srt/.vtt sidecars (`pnpm subs`).
// Imports carry .ts extensions so Node scripts can import this file directly.
import { FPS, type Scene, scenes } from "../timeline.ts";
import { PRONUNCIATIONS } from "./pronunciations.ts";

export type Word = { text: string; start: number; end: number };
export type Cue = { index: number; scene: number; start: number; end: number; lines: string[] };

export const MAX_LINE = 42;
export const MAX_LINES = 2;
export const MIN_DURATION = 1;
/** Gaps shorter than this between two cues close up, so the text never blinks off. */
const BRIDGE = 0.5;
/** How long a scene's last cue stays up after its last word. */
const HOLD = 0.6;
/** A line may start with one of these, so a long phrase breaks before them first. */
const LINE_STARTS: Record<string, true> = { dan: true, lalu: true, atau: true, yang: true, di: true, dari: true };
/** Spelled-out numbers stay on one line: "dua puluh sembilan". */
const NUMBER_WORDS: Record<string, true> = {
  dua: true,
  tiga: true,
  lima: true,
  enam: true,
  sembilan: true,
  puluh: true,
  belas: true,
};

type Token = { text: string; start: number; end: number };

const bare = (word: string) => word.toLowerCase().replace(/[^\p{L}\p{N}-]/gu, "");
const textOf = (tokens: readonly Token[]) => tokens.map((t) => t.text).join(" ");
const endsPhrase = (token: Token) => /[,;:.?!…]$/u.test(token.text);
const endsSentence = (tokens: readonly Token[]) => /[.?!…]$/u.test(tokens[tokens.length - 1]!.text);
const toFrame = (seconds: number) => Math.round(seconds * FPS) / FPS;

/** The VO's written words, each timed by the TTS words that say it. */
const align = (scene: Scene, words: readonly Word[]): Token[] => {
  const tokens: Token[] = [];
  let at = 0;
  for (const text of scene.vo.split(/\s+/)) {
    const written = text.replace(/[.,:;?!…]+$/u, "");
    const said = (PRONUNCIATIONS.find((p) => p.display === written)?.spoken ?? written).split(/\s+/);
    const span = words.slice(at, at + said.length);
    if (span.length !== said.length || span.some((w, i) => bare(w.text) !== bare(said[i]!))) {
      throw new Error(
        `scene ${scene.id}: "${text}" doesn't match the TTS words "${span.map((w) => w.text).join(" ")}"; add its pronunciation to PRONUNCIATIONS`,
      );
    }
    tokens.push({ text, start: span[0]!.start, end: span[span.length - 1]!.end });
    at += said.length;
  }
  if (at !== words.length) throw new Error(`scene ${scene.id}: the TTS spoke ${words.length - at} more words than the VO line`);
  return tokens;
};

/**
 * Lines for a cue, or undefined if it doesn't read well as one. One line up to MAX_LINE;
 * otherwise two balanced lines, broken between phrases. A single long phrase breaks
 * between words, preferably before a conjunction.
 */
const breakLines = (phrases: readonly Token[][]): string[] | undefined => {
  const tokens = phrases.flat();
  const text = textOf(tokens);
  if (text.length <= MAX_LINE) return [text];
  const single = phrases.length === 1;
  let best: { score: number; lines: string[] } | undefined;
  for (let k = 1; k < tokens.length; k++) {
    if (!single && !endsPhrase(tokens[k - 1]!)) continue;
    const lines = [textOf(tokens.slice(0, k)), textOf(tokens.slice(k))];
    if (lines.some((line) => line.length > MAX_LINE)) continue;
    const splitsNumber = NUMBER_WORDS[bare(tokens[k - 1]!.text)] && NUMBER_WORDS[bare(tokens[k]!.text)];
    const score =
      Math.abs(lines[0]!.length - lines[1]!.length) - (LINE_STARTS[tokens[k]!.text] ? 10 : 0) + (splitsNumber ? 40 : 0);
    if (!best || score < best.score) best = { score, lines };
  }
  return best?.lines;
};

/** Phrases end at punctuation. A cue is one sentence's phrases, joined while they still read well. */
const group = (tokens: readonly Token[]): Token[][][] => {
  const phrases: Token[][] = [];
  let phrase: Token[] = [];
  for (const token of tokens) {
    phrase.push(token);
    if (endsPhrase(token)) {
      phrases.push(phrase);
      phrase = [];
    }
  }
  if (phrase.length) phrases.push(phrase);

  const cues: Token[][][] = [];
  for (const next of phrases) {
    const current = cues[cues.length - 1];
    if (current && !endsSentence(current.flat()) && breakLines([...current, next])) current.push(next);
    else cues.push([next]);
  }
  // A cue that can't show for a second before the next one starts joins it, if they read well together.
  for (let i = 0; i < cues.length - 1; i++) {
    const joined = [...cues[i]!, ...cues[i + 1]!];
    if (cues[i + 1]![0]![0]!.start - cues[i]![0]![0]!.start < MIN_DURATION && breakLines(joined)) {
      cues.splice(i, 2, joined);
      i--;
    }
  }
  return cues;
};

/**
 * Every cue of the video. `words` holds each scene's TTS word timings by clip name
 * ("01"…"11"), in seconds from the start of the clip.
 */
export const buildCues = (words: Readonly<Record<string, readonly Word[]>>): Cue[] => {
  const cues: Cue[] = [];
  for (const scene of scenes) {
    const clip = String(scene.id).padStart(2, "0");
    const sceneWords = words[clip];
    if (!sceneWords) throw new Error(`No word timings for scene ${scene.id}`);
    const offset = scene.start + scene.voOffset;
    const sceneEnd = scene.start + scene.duration;
    const groups = group(align(scene, sceneWords));
    groups.forEach((phrases, i) => {
      const tokens = phrases.flat();
      const lines = breakLines(phrases);
      if (!lines) throw new Error(`"${textOf(tokens)}" doesn't fit ${MAX_LINES} lines of ${MAX_LINE} characters`);
      const start = offset + tokens[0]!.start;
      const spoken = offset + tokens[tokens.length - 1]!.end;
      const next = groups[i + 1];
      const nextStart = next ? offset + next[0]![0]!.start : sceneEnd - 0.1;
      let end = Math.max(spoken + (next ? 0 : HOLD), start + MIN_DURATION);
      if (next && nextStart - end < BRIDGE) end = nextStart;
      end = Math.min(end, nextStart);
      cues.push({ index: cues.length + 1, scene: scene.id, start: toFrame(start), end: toFrame(end), lines });
    });
  }
  return cues;
};

const stamp = (seconds: number, separator: "," | ".") => {
  const ms = Math.round(seconds * 1000);
  const pad = (n: number, size = 2) => String(n).padStart(size, "0");
  return `${pad(Math.floor(ms / 3_600_000))}:${pad(Math.floor(ms / 60_000) % 60)}:${pad(Math.floor(ms / 1000) % 60)}${separator}${pad(ms % 1000, 3)}`;
};

export const toSrt = (cues: readonly Cue[]) =>
  cues.map((c) => `${c.index}\n${stamp(c.start, ",")} --> ${stamp(c.end, ",")}\n${c.lines.join("\n")}\n`).join("\n");

export const toVtt = (cues: readonly Cue[]) =>
  `WEBVTT\n\n${cues.map((c) => `${c.index}\n${stamp(c.start, ".")} --> ${stamp(c.end, ".")}\n${c.lines.join("\n")}\n`).join("\n")}`;
