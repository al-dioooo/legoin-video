import { interpolate, useCurrentFrame } from "remotion";
import { ui } from "../captures";
import { SceneShell } from "../components/SceneShell";
import { Cursor, Piece, Ring, Shot, useShotScale } from "../components/Shot";
import { Sticker } from "../components/Sticker";
import { camera, clickIn, framing, press, progress } from "../motion";
import { color, duration, ease } from "../tokens";
import { useWordCue } from "../vo/Voiceover";

/** The page top, whole header and themes down to the gutter above the footer. */
const THEMES = { x: 380, y: 0, w: 1165, h: 620 };
const ASPECT = THEMES.w / THEMES.h;
/** Ends above the subtitle band. */
const BROWSER = { left: 250, top: 80, width: 1400 };
const T = ui.ideasTheme;
const [KENDARAAN] = T.cards;

/**
 * The step marker sliding from Kepingan to Ide: step 2's nav, from the results page,
 * fades out under a yellow pill that slides across and lands on step 3.
 */
const StepMarker: React.FC<{ t: number }> = ({ t }) => {
  const scale = useShotScale();
  if (t >= 1) return null;
  const from = T.kepingan;
  const to = T.ide;
  return (
    <>
      <Piece rect={ui.results.nav} capture="results" style={{ opacity: 1 - t }} />
      <div
        style={{
          position: "absolute",
          left: interpolate(t, [0, 1], [from.x, to.x]),
          top: from.y,
          width: interpolate(t, [0, 1], [from.w, to.w]),
          height: from.h,
          borderRadius: 999,
          backgroundColor: color.highlight,
          border: `${2 / scale}px solid ${color.ink}`,
          mixBlendMode: "multiply",
          boxSizing: "border-box",
          opacity: t > 0.85 ? (1 - t) / 0.15 : 1,
        }}
      />
    </>
  );
};

/**
 * UI-real: the step marker slides to 3, the cursor picks Kendaraan, which turns yellow,
 * and each other theme lights up as the VO names it.
 */
export const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const kendaraan = useWordCue(7, "kendaraan", 3.45);
  const named = [useWordCue(7, "hewan", 4.43), useWordCue(7, "bangunan", 5.25), useWordCue(7, "kejutan", 6.43)];

  const marker = progress(frame, 9, duration.morph, ease.inOut);
  const click = kendaraan;
  const pressed = press(frame, click);
  // The click lands on the card's empty right side, clear of its label.
  const target = { x: KENDARAAN.x + 255, y: KENDARAAN.y + 45 };
  const travel = progress(frame, click - 34, 30, ease.inOut);
  // Before the click Kendaraan shows unselected: the same card with its yellow fill washed
  // to white. After it, the real yellow card wipes in from the click.
  const wipe = progress(frame, click + 1, 10, ease.outExpo);

  return (
    <SceneShell>
      <div style={{ position: "absolute", inset: 0, ...clickIn(frame, 0, { drop: 24 }) }}>
        <Shot capture="ideasTheme" view={camera(frame, [[0, framing(THEMES)]], ASPECT)} width={BROWSER.width} style={BROWSER}>
          <StepMarker t={marker} />
          {wipe < 1 ? (
            <Piece
              rect={KENDARAAN}
              style={{
                borderRadius: 14,
                filter: "grayscale(1) brightness(1.25) contrast(1.4)",
                WebkitMaskImage: `radial-gradient(circle at ${target.x - KENDARAAN.x}px ${target.y - KENDARAAN.y}px, transparent ${wipe * 260}px, black ${wipe * 260 + 1}px)`,
                transform: `scale(${1 - pressed * 0.02})`,
                transformOrigin: "50% 50%",
              }}
            />
          ) : null}
          <Ring rect={KENDARAAN} progress={progress(frame, click, duration.click)} round={18} />
          {T.cards.slice(1).map((card, i) => {
            const at = named[i]!;
            const glow = progress(frame, at - 3, 6, ease.outExpo) * (1 - progress(frame, at + 12, 10, ease.inOut));
            return glow > 0 ? <Ring key={card.y * 10 + card.x} rect={card} progress={glow} round={18} /> : null;
          })}
          {frame >= click - 36 ? (
            <Cursor
              x={interpolate(travel, [0, 1], [1180, target.x])}
              y={interpolate(travel, [0, 1], [600, target.y])}
              press={pressed}
              ripple={progress(frame, click, 14, ease.outExpo)}
            />
          ) : null}
        </Shot>
      </div>
      <div style={{ position: "absolute", left: 1450, top: 52, ...clickIn(frame, 16, { drop: 30, rotate: 3 }) }}>
        <Sticker face="mono" size={44} rotate={0}>
          3 · Ide
        </Sticker>
      </div>
    </SceneShell>
  );
};
