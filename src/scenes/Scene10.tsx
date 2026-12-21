import { useCurrentFrame } from "remotion";
import { ui } from "../captures";
import { SceneShell } from "../components/SceneShell";
import { Piece, Ring, Shot } from "../components/Shot";
import { Sticker } from "../components/Sticker";
import { camera, clickIn, progress } from "../motion";
import { duration } from "../tokens";
import { useWordCue } from "../vo/Voiceover";

const ASPECT = 1.6;
const BROWSER = { left: 300, top: 70, width: 1320 };
/** Scan cards with their hard shadow. */
const CARDS = ui.history.cards.map((r) => ({ x: r.x - 2, y: r.y - 2, w: r.w + 12, h: r.h + 12 }));

/** UI-real: the scan history's cards click in with a stagger while the page drifts up. */
export const Scene10: React.FC = () => {
  const frame = useCurrentFrame();
  const semua = useWordCue(10, "Semua", 0.41);
  const tersimpan = useWordCue(10, "tersimpan", 1.8);
  const akunmu = useWordCue(10, "akunmu", 2.31);
  const landed = semua + 2 * 7 + duration.click;

  return (
    <SceneShell>
      <div style={{ position: "absolute", inset: 0, ...clickIn(frame, 0, { drop: 24 }) }}>
        <Shot
          capture="history"
          view={camera(frame, [[0, { cx: 905, cy: 500, w: 1250 }], [180, { cx: 905, cy: 528, w: 1230 }]], ASPECT)}
          width={BROWSER.width}
          holes={frame < landed ? CARDS : undefined}
          style={BROWSER}
        >
          {frame < landed
            ? CARDS.map((rect, i) => {
                const drop = clickIn(frame, semua + i * 7, { drop: 22 });
                return <Piece key={rect.x * 10 + rect.y} rect={rect} style={{ transform: drop.transform, opacity: drop.opacity }} />;
              })
            : null}
          <Ring rect={ui.history.cards[0]} progress={progress(frame, tersimpan - 4, duration.click)} pad={8} round={26} />
        </Shot>
      </div>
      <div style={{ position: "absolute", left: 1270, top: 860, ...clickIn(frame, akunmu - 2, { drop: 36, rotate: -3 }) }}>
        <Sticker face="sans" size={48} tone="card" rotate={0}>
          Tersimpan di akunmu
        </Sticker>
      </div>
    </SceneShell>
  );
};
