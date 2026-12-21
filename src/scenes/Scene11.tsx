import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { TopBrick } from "../components/Bricks";
import { LogoMark } from "../components/LogoMark";
import { SceneShell } from "../components/SceneShell";
import { Sticker } from "../components/Sticker";
import { font } from "../fonts";
import { clickIn, progress, seconds } from "../motion";
import type { BrickColor } from "../tokens";
import { color, duration, ease } from "../tokens";
import { useWordCue } from "../vo/Voiceover";

const CREDIT = "Kelompok 5 · Visual Komputer Cerdas · SV IPB University";
/** Pixels per frame the tape scrolls: slow, so the credit stays readable. */
const TAPE_SPEED = 1.2;
/** One repeat of the credit on the tape, as wide as the band. */
const TAPE_REPEAT = 2040;
/** The last frames are black: hold, then cut. */
const BLACKOUT = seconds(0.4);

const CORNERS: readonly { left: number; top: number; cols: number; rows: number; fill: BrickColor; rotate: number }[] = [
  { left: 80, top: 120, cols: 2, rows: 4, fill: "red", rotate: -24 },
  { left: 230, top: 250, cols: 2, rows: 2, fill: "yellow", rotate: 12 },
  { left: 1660, top: 100, cols: 2, rows: 3, fill: "blue", rotate: 20 },
  { left: 1560, top: 270, cols: 1, rows: 2, fill: "green", rotate: -10 },
  { left: 110, top: 800, cols: 2, rows: 2, fill: "green", rotate: 8 },
  { left: 1700, top: 790, cols: 2, rows: 3, fill: "yellow", rotate: -16 },
];

const Word: React.FC<{ frame: number; at: number; children: React.ReactNode }> = ({ frame, at, children }) => (
  <span style={{ display: "inline-block", ...clickIn(frame, at - 3, { drop: 40 }) }}>{children}</span>
);

/** Mograph: logo, tagline words dropping in with the VO, the credit tape, then black. */
export const Scene11: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const legoin = useWordCue(11, "Legoin", 0.4);
  const words = (["Rakit", "dari", "kepingan", "yang", "kamu", "punya"] as const).map((w, i) =>
    useWordCue(11, w, 2.06 + i * 0.27),
  );
  const dibuat = useWordCue(11, "Dibuat", 4.79);
  const [rakit, dari, kepingan, yang, kamu, punya] = words as [number, number, number, number, number, number];

  const tape = clickIn(frame, dibuat - 6, { drop: -60, rotate: -1.5 });
  // The tape arrives with the credit centered, then scrolls left.
  const scroll = (Math.max(0, frame - dibuat) * TAPE_SPEED) % TAPE_REPEAT;

  return (
    <SceneShell exit={false}>
      {CORNERS.map((b, i) => (
        <div key={b.left * 10 + b.top} style={{ position: "absolute", left: b.left, top: b.top, ...clickIn(frame, 2 + i * 3, { drop: 50, rotate: b.rotate }) }}>
          <TopBrick cols={b.cols} rows={b.rows} fill={b.fill} stud={34} />
        </div>
      ))}
      {/* Logo, tagline and tape all sit above the subtitle band. */}
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
          <LogoMark size={200} assemble={progress(frame, legoin - 8, duration.click * 2.2, ease.outExpo)} />
          <div
            style={{
              fontFamily: font.display,
              fontSize: 190,
              lineHeight: 1.25,
              letterSpacing: "-0.02em",
              color: color.ink,
              ...clickIn(frame, legoin - 2, { drop: 40 }),
            }}
          >
            Legoin
          </div>
        </div>
        <div
          style={{
            marginTop: 30,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            fontFamily: font.display,
            fontSize: 78,
            lineHeight: 1.3,
            color: color.ink,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
            <Word frame={frame} at={rakit}>
              Rakit
            </Word>
            <Word frame={frame} at={dari}>
              dari
            </Word>
            <Word frame={frame} at={kepingan}>
              <Sticker size={78} rotate={-2}>
                kepingan
              </Sticker>
            </Word>
          </div>
          <div style={{ display: "flex", gap: 28 }}>
            <Word frame={frame} at={yang}>
              yang
            </Word>
            <Word frame={frame} at={kamu}>
              kamu
            </Word>
            <Word frame={frame} at={punya}>
              punya.
            </Word>
          </div>
        </div>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: -60,
          right: -60,
          top: 650,
          height: 116,
          backgroundColor: color.ink,
          overflow: "hidden",
          ...tape,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            display: "flex",
            transform: `translateX(${-scroll}px)`,
            whiteSpace: "nowrap",
            fontFamily: font.display,
            fontSize: 50,
            lineHeight: "116px",
            color: color.card,
          }}
        >
          {[0, 1, 2].map((i) => (
            <span key={i} style={{ width: TAPE_REPEAT, flex: "none", textAlign: "center" }}>
              {CREDIT}
            </span>
          ))}
        </div>
      </div>
      {frame >= durationInFrames - BLACKOUT ? <AbsoluteFill style={{ backgroundColor: color.black }} /> : null}
    </SceneShell>
  );
};
