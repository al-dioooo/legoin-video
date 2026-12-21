// Design tokens from legoin-web DESIGN.md and src/app/tokens.css (ADR-0003, ADR-0006).
// The exact hex values, outlines, hard shadows and motion of the app, in one place.
// Literal colors live only in this file.
import { Easing } from "remotion";
import { FPS } from "./timeline";

export const color = {
  paper: "#fbf8f1",
  card: "#ffffff",
  ink: "#05131d",
  inkSecondary: "#54595d",
  /** LEGO Red: the one main action. */
  primary: "#c91a09",
  /** LEGO Yellow: highlights and stickers, always with ink on it. */
  highlight: "#f2cd37",
  highlightSubtle: "#fef7df",
  successSubtle: "#def3e2",
  dangerSubtle: "#fee7e3",
  studRing: "rgb(5 19 29 / 0.09)",
  studLit: "rgb(242 205 55 / 0.95)",
  studLitSoft: "rgb(242 205 55 / 0.6)",
  logoBrick: "#f2cd37",
  logoInk: "#05131d",
  /** The final cut to black. */
  black: "#000000",
} as const;

/** Brick colors are data: they paint real bricks only. */
export const brick = {
  red: "#c91a09",
  blue: "#0055bf",
  yellow: "#f2cd37",
  green: "#237841",
  black: "#05131d",
  white: "#ffffff",
  lightGray: "#a0a5a9",
  darkGray: "#6c6e68",
  orange: "#fe8a18",
  brown: "#582a12",
} as const;

export type BrickColor = keyof typeof brick;

/**
 * The app's tokens are CSS pixels for a page read up close. On a 1080p video frame the
 * chrome around the captures is drawn at this multiple, so outlines and shadows keep
 * the same weight relative to the UI shown at about 0.8–1.2×.
 */
export const VIDEO_SCALE = 1.25;
const v = (px: number) => px * VIDEO_SCALE;

export const outline = {
  /** Cards, buttons, inputs and part boxes. */
  card: v(2.5),
  /** Badges and tiles. */
  badge: v(2),
} as const;

/** Hard comic shadows: solid ink, offset down and right, no blur. */
export const shadowOffset = {
  sticker: v(3),
  button: v(4),
  card: v(5),
  raised: v(8),
} as const;

export const hardShadow = (offset: number) => `${offset}px ${offset}px 0 ${color.ink}`;

export const radius = {
  card: v(22),
  callout: v(14),
  pill: 9999,
} as const;

/** The baseplate: faint ink stud rings, one stud apart. */
export const stud = {
  size: v(24),
  ringRadius: v(7),
  ringWidth: v(1.75),
} as const;

const ms = (value: number) => (value / 1000) * FPS;

/** Motion tokens in frames at 30 fps. */
export const duration = {
  press: ms(80),
  release: ms(280),
  lift: ms(260),
  click: ms(420),
  exit: ms(200),
  morph: ms(440),
  tick: ms(900),
  sweep: ms(2200),
  stagger: ms(55),
} as const;

export const motion = {
  clickDrop: v(12),
  clickSquashX: 1.04,
  clickSquashY: 0.92,
  liftX: v(4),
  liftY: v(6),
  liftTilt: -1.5,
  popScale: 1.12,
} as const;

export const ease = {
  spring: Easing.bezier(0.34, 1.56, 0.64, 1),
  outExpo: Easing.bezier(0.16, 1, 0.3, 1),
  /** Falls like a weight. */
  drop: Easing.bezier(0.55, 0, 0.85, 0.35),
  /** Settles with a small overshoot. */
  settle: Easing.bezier(0.22, 1.3, 0.36, 1),
  press: Easing.bezier(0.3, 0, 0.2, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
} as const;
