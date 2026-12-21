import { useCurrentFrame } from "remotion";
import { ui } from "../captures";
import { SceneShell } from "../components/SceneShell";
import { Piece, Ring, Shot } from "../components/Shot";
import { Sticker } from "../components/Sticker";
import { camera, clickIn, framing, progress } from "../motion";
import { duration, ease } from "../tokens";
import { useWordCue } from "../vo/Voiceover";

/** The title down to the gutter under the scan cards. */
const HISTORY = { x: 370, y: 95, w: 1080, h: 885 };
const ASPECT = HISTORY.w / HISTORY.h;
/** Ends above the subtitle band. */
const BROWSER = { left: 500, top: 60, width: 920 };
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
          view={camera(frame, [[0, framing(HISTORY)]], ASPECT)}
          width={BROWSER.width}
          holes={frame < landed ? CARDS : undefined}
          // The slow drift up moves the whole window, so nothing is cropped.
          style={{ ...BROWSER, top: BROWSER.top - 26 * progress(frame, 0, 180, ease.inOut) }}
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
      <div style={{ position: "absolute", left: 1330, top: 700, ...clickIn(frame, akunmu - 2, { drop: 36, rotate: -3 }) }}>
        <Sticker face="sans" size={48} tone="card" rotate={0}>
          Tersimpan di akunmu
        </Sticker>
      </div>
    </SceneShell>
  );
};
