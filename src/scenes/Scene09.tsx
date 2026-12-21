import { spring, useCurrentFrame } from "remotion";
import { ui } from "../captures";
import { SceneShell } from "../components/SceneShell";
import { Ring, Shot, useShotScale } from "../components/Shot";
import { camera, clickIn, framing, MOVE_FADE, progress } from "../motion";
import { FPS } from "../timeline";
import { color, ease } from "../tokens";
import { useWordCue } from "../vo/Voiceover";

/**
 * Three framings on the page's gutters: the whole page to the gutter under step 6, the
 * truck render with its download button, and the six steps with parts and what's missing.
 */
const OVERVIEW = { x: 180, y: 84, w: 1561, h: 1055 };
const TRUCK = { x: 1050, y: 200, w: 600, h: 405 };
const STEPS = { x: 365, y: 532, w: 1190, h: 804 };
const ASPECT = 1.48;
/** The window and the phone end above the subtitle band. */
const BROWSER = { left: 64, top: 50, width: 1150 };
const D = ui.ideaDetail;
const PHONE_WIDTH = 330;

/** A tick drawn into a step's empty circle: a yellow dot with an ink check. */
const Tick: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const scale = useShotScale();
  if (t <= 0) return null;
  return (
    <svg width={34} height={34} viewBox="0 0 34 34" style={{ position: "absolute", left: x - 17, top: y - 17, overflow: "visible" }}>
      <circle cx={17} cy={17} r={15.5 * Math.min(1, t * 1.6)} fill={color.highlight} stroke={color.ink} strokeWidth={2.5} />
      <path
        d="M9 17.5 L15 23 L25.5 11"
        fill="none"
        stroke={color.ink}
        strokeWidth={Math.max(3.4, 4 / scale)}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - progress(t, 0.4, 0.6, ease.outExpo)}
      />
    </svg>
  );
};

/**
 * UI-real: push in on the rendered truck, tick off its six steps, show that all 16
 * pieces are there, then ring the .ldr download as the phone version slides up.
 */
export const Scene09: React.FC = () => {
  const frame = useCurrentFrame();
  const ada = useWordCue(9, "Ada", 2.46);
  const enam = useWordCue(9, "enam", 3.6);
  const lengkap = useWordCue(9, "lengkap", 6.77);
  const modelnya = useWordCue(9, "Modelnya", 8.18);
  const unduh = useWordCue(9, "unduh", 9.39);

  const phone = spring({ frame: frame - (modelnya - 10), fps: FPS, config: { damping: 16, stiffness: 110, mass: 0.9 } });

  return (
    <SceneShell>
      <div style={{ position: "absolute", inset: 0, ...clickIn(frame, 0, { drop: 24 }) }}>
        <Shot
          capture="ideaDetail"
          view={camera(
            frame,
            [
              [4, framing(OVERVIEW)],
              [ada - 6, framing(TRUCK)],
              [enam - 8, framing(TRUCK)],
              [enam + 10, framing(STEPS)],
              [modelnya - 10, framing(STEPS)],
              [modelnya + 12, framing(TRUCK)],
            ],
            ASPECT,
          )}
          width={BROWSER.width}
          fadeEdges={MOVE_FADE}
          style={BROWSER}
        >
          <Ring rect={D.render} progress={progress(frame, ada - 2, 12) * (1 - progress(frame, enam, 8))} pad={6} round={24} />
          {D.ticks.map((tick, i) => (
            <Tick key={tick.y} x={tick.x} y={tick.y} t={progress(frame, enam + 8 + i * 6, 9, ease.outExpo)} />
          ))}
          <Ring rect={D.counts} progress={progress(frame, lengkap - 6, 12)} pad={8} round={18} />
          <Ring rect={D.download} progress={progress(frame, unduh - 10, 12)} pad={6} round={22} />
        </Shot>
      </div>
      <Shot
        capture="phoneIdea"
        view={{ x: 0, y: 0, w: 390, h: 844 }}
        width={PHONE_WIDTH}
        chrome="phone"
        style={{ left: 1320, top: 90 + (1 - phone) * 1000, transform: "rotate(2deg)", opacity: frame >= modelnya - 10 ? 1 : 0 }}
      />
    </SceneShell>
  );
};
