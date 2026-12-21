// The app's one motion, the click-in, plus the few helpers the scenes share.
// A piece drops onto the studs, squashes a little on impact and settles (ADR-0006).
import { interpolate, spring } from "remotion";
import { duration, ease, motion } from "./tokens";
import { FPS } from "./timeline";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type ClickIn = {
  transform: string;
  opacity: number;
  /** 0 before the piece lands, 1 once it has settled. */
  progress: number;
};

/**
 * Click-in entrance starting at `start` (frames). `drop` is the fall distance in px;
 * `rotate` is the resting tilt of a sticker.
 */
export const clickIn = (
  frame: number,
  start: number,
  { drop = motion.clickDrop, rotate = 0, scale = 1 }: { drop?: number; rotate?: number; scale?: number } = {},
): ClickIn => {
  const local = frame - start;
  const fall = duration.click * 0.45;
  const y = interpolate(local, [0, fall], [-drop, 0], { ...clamp, easing: ease.drop });
  const settle = spring({
    frame: local - fall,
    fps: FPS,
    config: { damping: 11, stiffness: 260, mass: 0.6 },
  });
  const landed = local >= fall;
  const scaleX = landed ? interpolate(settle, [0, 1], [motion.clickSquashX, 1]) : 1;
  const scaleY = landed ? interpolate(settle, [0, 1], [motion.clickSquashY, 1]) : 1;
  return {
    transform: `translateY(${y}px) rotate(${rotate}deg) scale(${scale * scaleX}, ${scale * scaleY})`,
    opacity: interpolate(local, [0, fall * 0.6], [0, 1], clamp),
    progress: landed ? Math.min(settle, 1) : 0,
  };
};

/** Pop-off exit: exits are faster than entrances. */
export const popOff = (frame: number, start: number) => {
  const p = interpolate(frame - start, [0, duration.exit], [0, 1], { ...clamp, easing: ease.press });
  return {
    transform: `scale(${interpolate(p, [0, 1], [1, 0.97])})`,
    opacity: 1 - p,
  };
};

/** 0→1 over `length` frames from `start`, eased; clamped at both ends. */
export const progress = (
  frame: number,
  start: number,
  length: number,
  easing: (t: number) => number = ease.inOut,
) => interpolate(frame - start, [0, length], [0, 1], { ...clamp, easing });

/** Spring scale for a sticker slapping on: big, squashed, then settled. */
export const slap = (frame: number, start: number) => {
  const s = spring({ frame: frame - start, fps: FPS, config: { damping: 9, stiffness: 180, mass: 0.7 } });
  return {
    scaleX: interpolate(s, [0, 1], [1.6, 1]),
    scaleY: interpolate(s, [0, 1], [1.25, 1]),
    opacity: interpolate(frame - start, [0, 3], [0, 1], clamp),
  };
};

export const seconds = (s: number) => Math.round(s * FPS);

/** A camera position on a capture: its center and visible width, in capture CSS px. */
export type View = { cx: number; cy: number; w: number };

/** Edge fade, in screen px, for camera moves that pass across text. */
export const MOVE_FADE = 36;

/** The camera position that shows exactly `rect` (a framing chosen on the page's gutters). */
export const framing = (rect: { x: number; y: number; w: number; h: number }): View => ({
  cx: rect.x + rect.w / 2,
  cy: rect.y + rect.h / 2,
  w: rect.w,
});

/** The capture rect a camera position shows at a fixed aspect ratio. */
export const viewRect = ({ cx, cy, w }: View, aspect: number) => ({
  x: cx - w / 2,
  y: cy - w / aspect / 2,
  w,
  h: w / aspect,
});

/**
 * Camera moves between keyframes `[frame, view]`, eased in and out, holding before the
 * first and after the last. Zoom interpolates in log space so it feels even.
 */
export const camera = (frame: number, keys: readonly (readonly [number, View])[], aspect: number) => {
  const next = keys.findIndex(([at]) => at > frame);
  if (next === -1) return viewRect(keys[keys.length - 1]![1], aspect);
  if (next === 0) return viewRect(keys[0]![1], aspect);
  const [from, a] = keys[next - 1]!;
  const [to, b] = keys[next]!;
  const t = progress(frame, from, to - from, ease.inOut);
  return viewRect(
    {
      cx: a.cx + (b.cx - a.cx) * t,
      cy: a.cy + (b.cy - a.cy) * t,
      w: Math.exp(Math.log(a.w) + (Math.log(b.w) - Math.log(a.w)) * t),
    },
    aspect,
  );
};

/** A button press at `at`: 0→1 while it sinks into its shadow, then springs back to 0. */
export const press = (frame: number, at: number) => {
  if (frame < at) return 0;
  if (frame < at + duration.press) return progress(frame, at, duration.press, ease.press);
  return 1 - progress(frame, at + duration.press, duration.release, ease.settle);
};
