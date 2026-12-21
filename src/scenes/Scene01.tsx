import { useCurrentFrame, useVideoConfig } from "remotion";
import { SceneShell } from "../components/SceneShell";
import { Sticker } from "../components/Sticker";
import { font } from "../fonts";
import { clickIn, popOff, slap } from "../motion";
import { color, hardShadow, outline, shadowOffset } from "../tokens";
import { useWordCue } from "../vo/Voiceover";
import { PILE, Pile } from "./Pile";

const STAGGER = 4;
const FIRST_DROP = 6;

/** Decaying wobble in degrees, `amp` at `at` and gone half a second later. */
const wobbleAt = (frame: number, at: number, amp: number) =>
  frame < at ? 0 : amp * Math.sin((frame - at) / 2.6) * Math.exp(-(frame - at) / 9);

/** Mograph: a messy pile of loose bricks clicks in, wobbles, and a question slaps on. */
export const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const mau = useWordCue(1, "Mau", 4.05);
  const ya = useWordCue(1, "ya", 5.4);
  const bingung = useWordCue(1, "Bingung", 6.7);
  const settled = FIRST_DROP + PILE.length * STAGGER + 10;

  const headline = clickIn(frame, mau - 6, { drop: 40, rotate: -4 });
  const question = slap(frame, ya - 4);
  const exit = popOff(frame, durationInFrames - 8);

  return (
    <SceneShell exit={false}>
      <Pile frame={frame} start={FIRST_DROP} stagger={STAGGER} wobble={wobbleAt(frame, settled, 2.2)} />
      <div style={{ position: "absolute", left: 110, top: 120, ...headline, ...(frame > durationInFrames - 8 ? exit : {}) }}>
        <Sticker size={96} rotate={0}>
          Mau rakit apa?
        </Sticker>
      </div>
      <div
        style={{
          position: "absolute",
          left: 1130,
          top: 540,
          width: 0,
          height: 0,
          opacity: question.opacity * (frame > durationInFrames - 8 ? exit.opacity : 1),
        }}
      >
        <div
          style={{
            position: "absolute",
            left: -120,
            top: -135,
            width: 240,
            height: 270,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: color.highlight,
            border: `${outline.card * 1.6}px solid ${color.ink}`,
            borderRadius: 40,
            boxShadow: hardShadow(shadowOffset.raised),
            transform: `rotate(${-3 + wobbleAt(frame, bingung, 6)}deg) scale(${question.scaleX}, ${question.scaleY})`,
            fontFamily: font.display,
            fontSize: 220,
            lineHeight: 1,
            color: color.ink,
            paddingBottom: 6,
            boxSizing: "border-box",
          }}
        >
          ?
        </div>
      </div>
    </SceneShell>
  );
};
