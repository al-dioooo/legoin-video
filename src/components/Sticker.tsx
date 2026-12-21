import type { CSSProperties, ReactNode } from "react";
import { font } from "../fonts";
import { color, hardShadow, outline, shadowOffset } from "../tokens";

type Tone = "highlight" | "paper" | "card" | "ink";

const tones: Record<Tone, { background: string; color: string }> = {
  highlight: { background: color.highlight, color: color.ink },
  paper: { background: color.paper, color: color.ink },
  card: { background: color.card, color: color.ink },
  ink: { background: color.ink, color: color.card },
};

/**
 * A die-cut sticker: ink outline, hard shadow, a couple of degrees off-axis.
 * Padding is in em, so descenders and the shadow always have room.
 */
export const Sticker: React.FC<{
  children: ReactNode;
  tone?: Tone;
  face?: "display" | "mono" | "sans";
  size: number;
  rotate?: number;
  shadow?: number;
  radius?: number;
  style?: CSSProperties;
}> = ({
  children,
  tone = "highlight",
  face = "display",
  size,
  rotate = -2,
  shadow = shadowOffset.card,
  radius = 14,
  style,
}) => (
  <div
    style={{
      display: "inline-block",
      ...tones[tone],
      fontFamily: font[face],
      fontSize: size,
      fontWeight: face === "display" ? 400 : 700,
      letterSpacing: face === "mono" ? "0.08em" : face === "display" ? "-0.01em" : 0,
      lineHeight: 1.25,
      padding: "0.18em 0.5em 0.24em",
      border: `${outline.card}px solid ${color.ink}`,
      borderRadius: radius,
      boxShadow: hardShadow(shadow),
      transform: `rotate(${rotate}deg)`,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);
