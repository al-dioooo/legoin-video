import { useCurrentFrame } from "remotion";
import { ui } from "../captures";
import { SceneShell } from "../components/SceneShell";
import { Piece, Ring, Shot } from "../components/Shot";
import { Sticker } from "../components/Sticker";
import { camera, clickIn, progress } from "../motion";
import { color, duration, ease, motion } from "../tokens";
import { useWordCue } from "../vo/Voiceover";

const ASPECT = 1.6;
const BROWSER = { left: 250, top: 72, width: 1420 };
const R = ui.results;
/** The selected-piece panel with its hard shadow. */
const PANEL = { x: R.panel.x - 2, y: R.panel.y - 2, w: R.panel.w + 12, h: R.panel.h + 12 };

/**
 * UI-real: the unsure pieces are flagged, the selected box lifts and tilts, its panel
 * clicks in with the correction form, then the camera pans down to the inventory.
 */
export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const perlu = useWordCue(6, "perlu", 2.14);
  const pilih = useWordCue(6, "pilih", 4.03);
  const perbaiki = useWordCue(6, "perbaiki", 4.83);
  const inventori = useWordCue(6, "inventorimu", 6.95);

  const lift = progress(frame, pilih - 2, duration.lift, ease.settle);
  const panel = clickIn(frame, pilih + 4, { drop: 18 });
  const sel = R.selected;

  return (
    <SceneShell>
      <div style={{ position: "absolute", inset: 0, ...clickIn(frame, 0, { drop: 24 }) }}>
        <Shot
          capture="results"
          view={camera(
            frame,
            [
              [0, { cx: 905, cy: 405, w: 1250 }],
              [inventori - 2, { cx: 905, cy: 420, w: 1220 }],
              [inventori + 22, { cx: 1180, cy: 880, w: 1000 }],
            ],
            ASPECT,
          )}
          width={BROWSER.width}
          holes={frame < pilih + 4 ? [PANEL] : undefined}
          style={BROWSER}
        >
          <Ring rect={R.badge} progress={progress(frame, perlu - 4, duration.click)} pad={6} round={16} />
          {/* The selected piece lifts off the photo, leaving a dotted footprint. */}
          {lift > 0 ? (
            <>
              <div
                style={{
                  position: "absolute",
                  left: sel.x + 2,
                  top: sel.y + 24,
                  width: sel.w - 26,
                  height: sel.h - 26,
                  border: `2.5px dashed ${color.highlight}`,
                  borderRadius: 6,
                  opacity: lift,
                }}
              />
              <Piece
                rect={sel}
                style={{
                  transform: `translate(${-motion.liftX * 2 * lift}px, ${-motion.liftY * 2 * lift}px) rotate(${motion.liftTilt * 2 * lift}deg)`,
                  boxShadow: `${6 * lift}px ${6 * lift}px 0 ${color.ink}`,
                  borderRadius: 6,
                }}
              />
            </>
          ) : null}
          {frame >= pilih + 4 ? <Piece rect={PANEL} style={{ transform: panel.transform, opacity: panel.opacity }} /> : null}
          <Ring rect={R.fixForm} progress={progress(frame, perbaiki - 4, duration.click)} pad={6} round={18} />
          <Ring rect={R.firstTile} progress={progress(frame, inventori + 20, duration.click)} pad={6} round={18} />
          {/* Beside the "23 kepingan perlu dicek" badge, on empty baseplate. */}
          <div style={{ position: "absolute", left: 622, top: 180, ...clickIn(frame, perlu - 4, { drop: 20, rotate: -3 }) }}>
            <Sticker size={42} rotate={0}>
              Perlu dicek
            </Sticker>
          </div>
        </Shot>
      </div>
    </SceneShell>
  );
};
