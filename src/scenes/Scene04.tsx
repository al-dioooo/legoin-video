import { interpolate, useCurrentFrame } from "remotion";
import { photoIn, ui } from "../captures";
import { SceneShell } from "../components/SceneShell";
import { Cursor, PressedButton, Ring, Shot, useShotScale } from "../components/Shot";
import { Sticker } from "../components/Sticker";
import { camera, clickIn, framing, MOVE_FADE, press, progress } from "../motion";
import { color, duration, ease } from "../tokens";
import { useWordCue } from "../vo/Voiceover";

const ASPECT = 0.705;
/** Ends above the subtitle band. */
const WIDTH = 578;
const BROWSER = { left: (1920 - WIDTH) / 2 + 40, top: 12, width: WIDTH };

/** 04's left column below the header: heading, photo and Pindai kepingan, with no text cut. */
const PHOTO_STEP = { x: 391, y: 80, w: 705, h: 1000 };

/** 05's camera, and the 04 camera that puts the photo exactly where 05 shows it. */
const SCANNER = { cx: 772, cy: 525, w: 740 };
const ratio = photoIn.scanPhoto.w / photoIn.scanProgress.w;
const MATCHED = {
  w: SCANNER.w * ratio,
  cx: photoIn.scanPhoto.x - (photoIn.scanProgress.x - (SCANNER.cx - SCANNER.w / 2)) * ratio + (SCANNER.w * ratio) / 2,
  cy:
    photoIn.scanPhoto.y -
    (photoIn.scanProgress.y - (SCANNER.cy - SCANNER.w / ASPECT / 2)) * ratio +
    (SCANNER.w * ratio) / ASPECT / 2,
};

/** The visible photo inside the scanner card of 05, which the beam sweeps. */
const SWEEP = { x: 422, y: 0, w: 694, h: 812 };
const SWEEP_FRAMES = duration.sweep;

/** The scanner beam with the studs it lights in its wake. */
const Beam: React.FC<{ t: number }> = ({ t }) => {
  const scale = useShotScale();
  const y = SWEEP.y + SWEEP.h * t;
  const cols = Math.floor(SWEEP.w / 24);
  const rows = Math.floor(SWEEP.h / 24);
  return (
    <div style={{ position: "absolute", left: SWEEP.x, top: SWEEP.y, width: SWEEP.w, height: SWEEP.h, overflow: "hidden" }}>
      <svg width={SWEEP.w} height={SWEEP.h} style={{ position: "absolute" }}>
        {Array.from({ length: cols * rows }, (_, i) => {
          const cy = 12 + Math.floor(i / cols) * 24;
          const behind = y - (SWEEP.y + cy);
          if (behind < 0 || behind > 260) return null;
          return (
            <circle
              key={i}
              cx={12 + (i % cols) * 24}
              cy={cy}
              r={7}
              fill={color.studLitSoft}
              stroke={color.ink}
              strokeWidth={1.4}
              opacity={1 - behind / 260}
            />
          );
        })}
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: y - SWEEP.y - 5 / scale,
          width: SWEEP.w,
          height: 10 / scale,
          backgroundColor: color.highlight,
          borderTop: `${2.5 / scale}px solid ${color.ink}`,
          borderBottom: `${2.5 / scale}px solid ${color.ink}`,
        }}
      />
    </div>
  );
};

/**
 * UI-real: Pindai kepingan sinks into its shadow, the photo morphs into the scanner,
 * and the yellow beam sweeps it while the three stages light up in turn.
 */
export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const pindai = useWordCue(4, "Pindai", 1.91);
  const kepingan = useWordCue(4, "kepingan", 2.21);
  const stages = [useWordCue(4, "mencari", 4.05), useWordCue(4, "mengenali", 5.19), useWordCue(4, "membaca", 6.7)];

  const click = pindai + 2;
  const morph = kepingan + 6;
  const morphLength = duration.morph * 1.4;
  const sweepStart = morph + morphLength;
  const pressed = press(frame, click);
  const button = ui.scanPhoto.pindai;
  const target = { x: button.x + button.w * 0.6, y: button.y + button.h * 0.6 };
  const travel = progress(frame, 10, click - 14, ease.inOut);

  const active = stages.filter((at) => frame >= at - 4).length - 1;
  const stage = ui.scanProgress.stages[Math.max(active, 0)]!;

  return (
    <SceneShell>
      <div style={{ position: "absolute", inset: 0, ...clickIn(frame, 0, { drop: 24 }) }}>
        <Shot
          capture="scanPhoto"
          view={camera(frame, [[morph, framing(PHOTO_STEP)], [morph + morphLength, MATCHED]], ASPECT)}
          width={BROWSER.width}
          fadeEdges={frame > morph ? MOVE_FADE : 0}
          style={BROWSER}
        >
          <PressedButton face={button} pressed={pressed} />
          <Ring rect={{ ...button, w: button.w + 4, h: button.h + 4 }} progress={progress(frame, click - 14, duration.click)} round={25} />
          <Cursor
            x={interpolate(travel, [0, 1], [900, target.x])}
            y={interpolate(travel, [0, 1], [760, target.y])}
            press={pressed}
            ripple={progress(frame, click, 14, ease.outExpo)}
          />
        </Shot>
        <Shot
          capture="scanProgress"
          view={camera(frame, [[0, SCANNER]], ASPECT)}
          width={BROWSER.width}
          style={{ ...BROWSER, opacity: progress(frame, morph + morphLength * 0.5, morphLength * 0.5, ease.inOut) }}
        >
          {frame >= sweepStart ? <Beam t={((frame - sweepStart) % SWEEP_FRAMES) / SWEEP_FRAMES} /> : null}
          {active >= 0 ? <Ring rect={stage} progress={progress(frame, stages[active]! - 4, duration.click)} pad={4} round={20} /> : null}
        </Shot>
      </div>
      <div style={{ position: "absolute", left: 70, top: 150, ...clickIn(frame, morph + 4, { drop: 36, rotate: -3 }) }}>
        <Sticker size={64} rotate={0}>
          Memindai…
        </Sticker>
      </div>
    </SceneShell>
  );
};
