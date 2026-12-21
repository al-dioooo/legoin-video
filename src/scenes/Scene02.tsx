import { interpolate, spring, useCurrentFrame } from "remotion";
import { LogoMark } from "../components/LogoMark";
import { SceneShell } from "../components/SceneShell";
import { Shot } from "../components/Shot";
import { font } from "../fonts";
import { camera, clickIn, framing, progress } from "../motion";
import { FPS } from "../timeline";
import { color, duration, ease, outline, shadowOffset } from "../tokens";
import { useWordCue } from "../vo/Voiceover";
import { Pile } from "./Pile";

/** Ends above the subtitle band, even at the end of the push-in. */
const BROWSER = { left: 300, top: 56, width: 1320 };
/** The whole hero, from the page top to the gutter above "Cara kerjanya". */
const HERO = { x: 209, y: 0, w: 1502, h: 860 };
const ASPECT = HERO.w / HERO.h;

/**
 * Hybrid: the Legoin logo assembles while the pile slides out left, then the logo
 * moves onto a sticker and the home page slides in, with a slow push-in on the hero.
 */
export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const legoin = useWordCue(2, "Legoin", 1.32);
  const cukup = useWordCue(2, "Cukup", 2.9);
  const moveAt = cukup - 26;

  const pileOut = progress(frame, 0, 20, ease.inOut);
  const assemble = progress(frame, 2, duration.click * 2.2, ease.outExpo);
  const word = clickIn(frame, legoin - 10, { drop: 30 });
  const move = progress(frame, moveAt, duration.morph * 1.3, ease.inOut);
  const slide = spring({ frame: frame - moveAt, fps: FPS, config: { damping: 15, stiffness: 120, mass: 0.8 } });

  // The logo travels from the middle of the frame onto a sticker over the browser's corner.
  const logoX = interpolate(move, [0, 1], [960, 360]);
  const logoY = interpolate(move, [0, 1], [520, 92]);
  const logoScale = interpolate(move, [0, 1], [1, 0.4]);

  // The push-in scales the whole window, so the framing never crops the hero's text.
  const pushIn = 1 + 0.04 * progress(frame, moveAt + 10, 255 - moveAt - 10, ease.inOut);

  return (
    <SceneShell>
      {pileOut < 1 ? <Pile frame={frame} offsetX={-1700 * pileOut} /> : null}
      <Shot
        capture="home"
        view={camera(frame, [[0, framing(HERO)]], ASPECT)}
        width={BROWSER.width}
        style={{
          left: BROWSER.left + (1 - slide) * 1600,
          top: BROWSER.top,
          opacity: frame >= moveAt ? 1 : 0,
          transform: `scale(${pushIn})`,
          transformOrigin: "50% 45%",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: logoX,
          top: logoY,
          transform: `translate(-50%, -50%) scale(${logoScale}) rotate(${-3 * move}deg)`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 44,
            padding: "26px 70px 26px 48px",
            borderRadius: 999,
            backgroundColor: `rgb(255 255 255 / ${move})`,
            border: `${outline.card * 2.5}px solid rgb(5 19 29 / ${move})`,
            boxShadow: move > 0 ? `${shadowOffset.raised * 2 * move}px ${shadowOffset.raised * 2 * move}px 0 ${color.ink}` : "none",
          }}
        >
          <LogoMark size={230} assemble={assemble} />
          <div
            style={{
              fontFamily: font.display,
              fontSize: 210,
              lineHeight: 1.2,
              letterSpacing: "-0.02em",
              color: color.ink,
              paddingBottom: 18,
              ...word,
            }}
          >
            Legoin
          </div>
        </div>
      </div>
    </SceneShell>
  );
};
