import { interpolate, useCurrentFrame } from "remotion";
import { ui } from "../captures";
import { SceneShell } from "../components/SceneShell";
import { Cursor, Piece, PressedButton, Ring, Shot } from "../components/Shot";
import { Sticker } from "../components/Sticker";
import { camera, clickIn, framing, press, progress } from "../motion";
import { duration, ease } from "../tokens";
import { useWordCue } from "../vo/Voiceover";

/** Ends above the subtitle band. */
const BROWSER = { left: 430, top: 70, width: 1060 };
const ASPECT = 1.4;
/** Framings on the pages' gutters: below the header, above the footer. */
const LOGIN = { x: 484, y: 90, w: 952, h: 680 };
const SCAN_START = { x: 333.5, y: 95, w: 1253, h: 895 };
/** Tip cards with their 5 px hard shadow. */
const TIPS = ui.scanStart.tips.map((r) => ({ x: r.x - 2, y: r.y - 2, w: r.w + 10, h: r.h + 10 }));

/** UI-real: log in with a click on Masuk, the page fades, and the photo tips click in. */
export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const akunmu = useWordCue(3, "akunmu", 1.09);
  const lalu = useWordCue(3, "Lalu", 2.53);
  const sebar = useWordCue(3, "sebar", 2.78);
  const click = akunmu + 4;
  const fade = progress(frame, lalu - 14, 12, ease.inOut);

  const entrance = clickIn(frame, 0, { drop: 24 });
  const masuk = ui.login.masuk;
  const target = { x: masuk.x + masuk.w * 0.55, y: masuk.y + masuk.h * 0.6 };
  const travel = progress(frame, 8, click - 10, ease.inOut);
  const pressed = press(frame, click);

  return (
    <SceneShell>
      <div style={{ position: "absolute", inset: 0, ...entrance }}>
        <Shot capture="login" view={camera(frame, [[0, framing(LOGIN)]], ASPECT)} width={BROWSER.width} style={BROWSER}>
          <PressedButton face={{ x: 761, y: 547, w: 398, h: 51 }} pressed={pressed} />
          <Ring rect={masuk} progress={progress(frame, click - 12, duration.click)} round={27} />
          <Cursor
            x={interpolate(travel, [0, 1], [1330, target.x])}
            y={interpolate(travel, [0, 1], [760, target.y])}
            press={pressed}
            ripple={progress(frame, click, 14, ease.outExpo)}
          />
        </Shot>
        <Shot
          capture="scanStart"
          view={camera(frame, [[0, framing(SCAN_START)]], ASPECT)}
          width={BROWSER.width}
          holes={TIPS}
          style={{ ...BROWSER, opacity: fade }}
        >
          {TIPS.map((rect, i) => {
            const drop = clickIn(frame, sebar + i * 9, { drop: 22 });
            return <Piece key={rect.y} rect={rect} style={{ transform: drop.transform, opacity: drop.opacity }} />;
          })}
        </Shot>
      </div>
      <div style={{ position: "absolute", left: 120, top: 58, ...clickIn(frame, 6, { drop: 30, rotate: -3 }) }}>
        <Sticker face="mono" size={44} rotate={0}>
          1 · Foto
        </Sticker>
      </div>
    </SceneShell>
  );
};
