import { Img, staticFile, useCurrentFrame } from "remotion";
import { photoIn } from "../captures";
import { SceneShell } from "../components/SceneShell";
import { Piece, Shot } from "../components/Shot";
import { Sticker } from "../components/Sticker";
import { detections, PHOTO } from "../data/scan";
import { font } from "../fonts";
import { camera, clickIn, framing, progress } from "../motion";
import { color, ease, hardShadow, outline, radius, shadowOffset } from "../tokens";
import { useWordCue } from "../vo/Voiceover";

/**
 * The results page from the badge row to the gutter under the eighth inventory row: the
 * whole photo card, panel and tiles, with every edge on a gutter.
 */
const RESULTS = { x: 380, y: 240, w: 1160, h: 1000 };
const ASPECT = RESULTS.w / RESULTS.h;
/** The window, stage strip and stickers all end above the subtitle band. */
const BROWSER = { left: 560, top: 16, width: 800 };
const STRIP = { top: 778, width: 330, height: 100, gap: 90 };
const stripLeft = (i: number) => (1920 - 3 * STRIP.width - 2 * STRIP.gap) / 2 + i * (STRIP.width + STRIP.gap);
const P = photoIn.results;
const BOX_STAGGER = 3;

/**
 * Each detection box with the label above it, as a rect of the results page, top to
 * bottom: these click in one by one over the clean photo.
 */
const BOXES = detections
  .map((d) => {
    const x = P.x + d.x * P.w;
    const y = P.y + d.y * P.h;
    const w = d.w * P.w;
    return { x: x - 5, y: Math.max(P.y, y - 26), w: Math.max(w + 10, 70), h: y + d.h * P.h + 5 - Math.max(P.y, y - 26) };
  })
  .sort((a, b) => a.y - b.y || a.x - b.x);

const STAGES = [
  { name: "YOLO11n", job: "temukan", word: "Yolo", fallback: 3.03 },
  { name: "MobileNetV3", job: "kenali", word: "Mobile", fallback: 5.26 },
  { name: "K-Means", job: "warna", word: "Kei", fallback: 7.95 },
] as const;

const StageCard: React.FC<{ name: string; job: string; style: React.CSSProperties }> = ({ name, job, style }) => (
  <div
    style={{
      position: "absolute",
      top: STRIP.top,
      width: STRIP.width,
      height: STRIP.height,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 4,
      backgroundColor: color.card,
      border: `${outline.card}px solid ${color.ink}`,
      borderRadius: radius.card,
      boxShadow: hardShadow(shadowOffset.card),
      ...style,
    }}
  >
    <div style={{ fontFamily: font.display, fontSize: 36, lineHeight: 1.2, color: color.ink }}>{name}</div>
    <div style={{ fontFamily: font.sans, fontWeight: 600, fontSize: 24, lineHeight: 1.3, color: color.inkSecondary }}>{job}</div>
  </div>
);

const Arrow: React.FC<{ left: number; draw: number }> = ({ left, draw }) => (
  <svg width={60} height={40} style={{ position: "absolute", left, top: STRIP.top + STRIP.height / 2 - 20, overflow: "visible" }}>
    <path
      d="M4 20 H50 M36 7 L52 20 L36 33"
      fill="none"
      stroke={color.ink}
      strokeWidth={6}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - draw}
    />
  </svg>
);

/**
 * Hybrid: the results page with every box clicking in over the clean photo while the
 * count rolls up, a slow zoom on the photo, and the three-stage strip below.
 */
export const Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const stageAt = STAGES.map((s) => useWordCue(5, s.word, s.fallback));
  const tiap = useWordCue(5, "tiap", 4.21);
  const sembilan = useWordCue(5, "sembilan", 12.51);
  const boxesAt = stageAt[0]!;
  // The count rolls up with the boxes, one per box.
  const shown = BOXES.filter((_, i) => frame >= boxesAt + i * BOX_STAGGER).length;

  // The count bumps when the VO says "dua puluh sembilan".
  const bump = 1 + 0.18 * Math.sin(Math.PI * progress(frame, sembilan - 2, 12, ease.outExpo));
  const metric = clickIn(frame, tiap, { drop: 36, rotate: -4 });

  // The slow zoom scales the whole window toward the photo, so nothing is cropped.
  const zoom = 1 + 0.05 * progress(frame, 8, 420, ease.inOut);
  const scale = BROWSER.width / RESULTS.w;
  const photoCenter = { x: (P.x + P.w / 2 - RESULTS.x) * scale, y: 40 + (P.y + P.h / 2 - RESULTS.y) * scale };

  return (
    <SceneShell>
      <div style={{ position: "absolute", inset: 0, ...clickIn(frame, 0, { drop: 24 }) }}>
        <Shot
          capture="results"
          view={camera(frame, [[0, framing(RESULTS)]], ASPECT)}
          width={BROWSER.width}
          style={{ ...BROWSER, transform: `scale(${zoom})`, transformOrigin: `${photoCenter.x}px ${photoCenter.y}px` }}
        >
          <Img
            src={staticFile(PHOTO.file)}
            style={{ position: "absolute", left: P.x, top: P.y, width: P.w, height: P.h, borderRadius: 13 }}
          />
          {BOXES.map((rect, i) => {
            const at = boxesAt + i * BOX_STAGGER;
            if (frame < at) return null;
            const drop = clickIn(frame, at, { drop: 8 });
            return <Piece key={`${rect.x}-${rect.y}`} rect={rect} style={{ transform: drop.transform, opacity: drop.opacity }} />;
          })}
        </Shot>
      </div>
      <div style={{ position: "absolute", left: 90, top: 300, ...metric }}>
        <Sticker face="mono" size={40} rotate={0}>
          mAP@50 0,992
        </Sticker>
      </div>
      <div
        style={{
          position: "absolute",
          left: 1410,
          top: 330,
          ...clickIn(frame, boxesAt - 6, { drop: 36, rotate: 3 }),
        }}
      >
        <div style={{ transform: `scale(${bump})` }}>
          <Sticker face="mono" size={44} tone="card" rotate={0}>
            {`${shown} kepingan`}
          </Sticker>
        </div>
      </div>
      {STAGES.map((stage, i) => {
        const at = stageAt[i]!;
        return (
          <div key={stage.name}>
            <StageCard
              name={stage.name}
              job={stage.job}
              style={{ left: stripLeft(i), ...clickIn(frame, at - 3, { drop: 30, rotate: i === 1 ? 1 : -1 }) }}
            />
            {i > 0 ? <Arrow left={stripLeft(i) - STRIP.gap / 2 - 30} draw={progress(frame, at - 14, 10, ease.outExpo)} /> : null}
          </div>
        );
      })}
    </SceneShell>
  );
};
