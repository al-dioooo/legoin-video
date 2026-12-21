import { AbsoluteFill, useCurrentFrame } from "remotion";
import { LogoMark } from "../components/LogoMark";
import { Sticker } from "../components/Sticker";
import { font } from "../fonts";
import { clickIn, progress } from "../motion";
import type { Scene } from "../timeline";
import { color, duration } from "../tokens";

/** Stand-in for a scene until it is built: its number, type and on-screen text. */
export const Placeholder: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 48 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
        <LogoMark size={120} assemble={progress(frame, 0, duration.click * 2)} />
        <Sticker face="mono" size={36} tone="card" rotate={2}>
          {`${String(scene.id).padStart(2, "0")} · ${scene.type}`}
        </Sticker>
      </div>
      {scene.onScreen.map((text, i) => (
        <div key={text} style={clickIn(frame, 10 + i * duration.stagger * 3, { rotate: i % 2 ? 2 : -2 })}>
          <Sticker size={64}>{text}</Sticker>
        </div>
      ))}
      <p
        style={{
          fontFamily: font.sans,
          fontSize: 30,
          lineHeight: 1.4,
          color: color.inkSecondary,
          maxWidth: 1300,
          textAlign: "center",
          margin: 0,
        }}
      >
        {scene.vo}
      </p>
    </AbsoluteFill>
  );
};
