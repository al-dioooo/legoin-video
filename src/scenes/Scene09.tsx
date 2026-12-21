import { spring, useCurrentFrame } from "remotion";
import { ui } from "../captures";
import { SceneShell } from "../components/SceneShell";
import { Ring, Shot, useShotScale } from "../components/Shot";
import { camera, clickIn, progress } from "../motion";
import { FPS } from "../timeline";
import { color, ease } from "../tokens";
import { useWordCue } from "../vo/Voiceover";

const ASPECT = 1.48;
const BROWSER = { left: 64, top: 90, width: 1210 };
const D = ui.ideaDetail;
const PHONE_WIDTH = 350;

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
  const belas = useWordCue(9, "Enam", 5.5, 1);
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
              [4, { cx: 960, cy: 520, w: 1200 }],
              [ada - 6, { cx: 1250, cy: 390, w: 760 }],
              [enam - 8, { cx: 1250, cy: 390, w: 760 }],
              [enam + 10, { cx: 715, cy: 835, w: 900 }],
              [belas - 6, { cx: 715, cy: 835, w: 900 }],
              [belas + 14, { cx: 1290, cy: 960, w: 700 }],
              [modelnya - 10, { cx: 1290, cy: 960, w: 700 }],
              [modelnya + 12, { cx: 960, cy: 470, w: 1180 }],
            ],
            ASPECT,
          )}
          width={BROWSER.width}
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
        style={{ left: 1430, top: 120 + (1 - phone) * 1000, transform: "rotate(2deg)", opacity: frame >= modelnya - 10 ? 1 : 0 }}
      />
    </SceneShell>
  );
};
