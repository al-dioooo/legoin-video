import { useCurrentFrame } from "remotion";
import { type Rect, ui } from "../captures";
import { TopBrick } from "../components/Bricks";
import { SceneShell } from "../components/SceneShell";
import { Piece, Shot } from "../components/Shot";
import { Sticker } from "../components/Sticker";
import { camera, clickIn, framing, MOVE_FADE, progress } from "../motion";
import { color, ease, hardShadow, outline, radius, shadowOffset } from "../tokens";
import { useWordCue } from "../vo/Voiceover";

/** While building: title to "Coba ide lain". When ready: status line to the cards' end. */
const BUILDING = { x: 380, y: 100, w: 1170, h: 590 };
const READY = { x: 380, y: 270, w: 1170, h: 590 };
const ASPECT = BUILDING.w / BUILDING.h;
const BROWSER = { left: 70, top: 64, width: 1220 };
const I = ui.ideas;
/** A card with its hard shadow. */
const withShadow = (r: Rect) => ({ x: r.x - 2, y: r.y - 2, w: r.w + 12, h: r.h + 12 });
/** The four-stud icon in the middle of each placeholder. */
const studsIcon = (r: Rect) => ({ x: r.x + r.w / 2 - 26, y: r.y + 62, w: 52, h: 52 });

/** An ink line that draws itself from 0 to 1. */
const Ink: React.FC<{ d: string; draw: number; left: number; top: number; width: number; height: number }> = ({
  d,
  draw,
  left,
  top,
  width,
  height,
}) => (
  <svg width={width} height={height} style={{ position: "absolute", left, top, overflow: "visible" }}>
    <path
      d={d}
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

/** The photo tile of the inset: a picture icon in ink line art on a white sticker. */
const PhotoIcon: React.FC<{ style: React.CSSProperties }> = ({ style }) => (
  <div
    style={{
      position: "absolute",
      width: 120,
      height: 104,
      backgroundColor: color.card,
      border: `${outline.card}px solid ${color.ink}`,
      borderRadius: 16,
      boxShadow: hardShadow(shadowOffset.card),
      ...style,
    }}
  >
    <svg width={120} height={104} viewBox="0 0 120 104" style={{ position: "absolute", left: -outline.card, top: -outline.card }}>
      <rect x={14} y={14} width={92} height={76} rx={8} fill={color.paper} stroke={color.ink} strokeWidth={4} />
      <circle cx={80} cy={36} r={9} fill={color.highlight} stroke={color.ink} strokeWidth={3.5} />
      <path d="M16 86 L46 52 L66 74 L76 64 L104 88 Z" fill={color.ink} />
    </svg>
  </div>
);

/**
 * Hybrid: placeholders pulse while Claude builds, each card clicks in over its
 * placeholder, and an ink diagram draws itself: photo + pieces → Claude → BrickLayer.
 */
export const Scene08: React.FC = () => {
  const frame = useCurrentFrame();
  const claude = useWordCue(8, "Claude", 0.41);
  const kepinganmu = useWordCue(8, "kepinganmu", 3.16);
  const kartunya = useWordCue(8, "Kartunya", 5.02);
  const dicek = useWordCue(8, "dicek", 7.6);
  const brickLayer = useWordCue(8, "BrickLayer", 7.88);
  const melayang = useWordCue(8, "melayang", 9.27);

  const cardAt = [kartunya, kartunya + 22, kartunya + 38];
  const toFirst = progress(frame, cardAt[0]! + 4, 6);
  const toReady = progress(frame, cardAt[2]! + 14, 6);
  const pulse = 1 + 0.12 * Math.max(0, Math.sin(frame / 4.5));

  const pending = (i: number) => frame < cardAt[i]!;
  // The camera moves down to the taller cards as they land.
  const view = camera(frame, [[kartunya - 6, framing(BUILDING)], [kartunya + 30, framing(READY)]], ASPECT);

  return (
    <SceneShell>
      <div style={{ position: "absolute", inset: 0, ...clickIn(frame, 0, { drop: 24 }) }}>
        <Shot capture="ideasBuilding" view={view} width={BROWSER.width} fadeEdges={MOVE_FADE} style={BROWSER}>
          {I.building.map((r, i) => (pending(i) ? <Piece key={r.x} rect={studsIcon(r)} style={{ transform: `scale(${pulse})`, transformOrigin: "50% 50%" }} /> : null))}
          {frame >= cardAt[0]! ? (
            <Piece
              rect={withShadow(I.first)}
              capture="ideasFirst"
              style={clickIn(frame, cardAt[0]!, { drop: 20 })}
            />
          ) : null}
        </Shot>
        <Shot capture="ideasFirst" view={view} width={BROWSER.width} fadeEdges={MOVE_FADE} style={{ ...BROWSER, opacity: toFirst * (1 - toReady) }}>
          {I.building.slice(1).map((r, i) => (pending(i + 1) ? <Piece key={r.x} rect={studsIcon(r)} style={{ transform: `scale(${pulse})`, transformOrigin: "50% 50%" }} /> : null))}
          {I.ready.slice(1).map((r, i) =>
            frame >= cardAt[i + 1]! ? (
              <Piece key={r.x} rect={withShadow(r)} capture="ideasReady" style={clickIn(frame, cardAt[i + 1]!, { drop: 20 })} />
            ) : null,
          )}
        </Shot>
        <Shot capture="ideasReady" view={view} width={BROWSER.width} fadeEdges={MOVE_FADE} style={{ ...BROWSER, opacity: toReady }} />
      </div>

      {/* The inset diagram on the right, drawn as ink. */}
      <PhotoIcon style={{ left: 1395, top: 150, ...clickIn(frame, claude + 30, { drop: 30, rotate: -4 }) }} />
      <div style={{ position: "absolute", left: 1585, top: 140, ...clickIn(frame, claude + 38, { drop: 30, rotate: 6 }) }}>
        <TopBrick cols={2} rows={3} fill="yellow" stud={40} />
      </div>
      <Ink d="M20 4 V20 M12 12 H28" draw={progress(frame, claude + 34, 6)} left={1538} top={180} width={40} height={40} />
      <Ink d="M120 6 V96 M100 78 L120 98 L140 78" draw={progress(frame, claude + 46, 14, ease.outExpo)} left={1500} top={300} width={240} height={110} />
      <div style={{ position: "absolute", left: 1492, top: 434, ...clickIn(frame, claude + 60, { drop: 30 }) }}>
        <Sticker size={64} tone="card" rotate={0} shadow={shadowOffset.raised} radius={radius.card} style={{ padding: "0.3em 0.8em 0.36em" }}>
          Claude
        </Sticker>
      </div>
      <Ink d="M120 6 V96 M100 78 L120 98 L140 78" draw={progress(frame, dicek - 10, 14, ease.outExpo)} left={1482} top={570} width={240} height={110} />
      <div style={{ position: "absolute", left: 1340, top: 702, ...clickIn(frame, brickLayer - 4, { drop: 34, rotate: -2 }) }}>
        <Sticker size={42} rotate={0}>
          Dicek BrickLayer
        </Sticker>
      </div>
      <Ink
        d="M6 30 L26 50 L66 8"
        draw={progress(frame, melayang, 12, ease.outExpo)}
        left={1838}
        top={690}
        width={72}
        height={60}
      />
      {/* Under the window, above the subtitle band. */}
      <div style={{ position: "absolute", left: 110, top: 770, ...clickIn(frame, kepinganmu - 4, { drop: 36, rotate: -2 }) }}>
        <Sticker size={56} rotate={0}>
          Dirakit dari kepinganmu
        </Sticker>
      </div>
    </SceneShell>
  );
};
