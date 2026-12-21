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

/** Odometer roll: the integer shown while counting up to `to`. */
export const odometer = (frame: number, start: number, to: number, length = duration.tick) =>
  Math.round(to * progress(frame, start, length, ease.outExpo));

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
