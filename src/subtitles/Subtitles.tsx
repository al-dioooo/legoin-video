import { AbsoluteFill, useCurrentFrame } from "remotion";
import { font } from "../fonts";
import { progress } from "../motion";
import { FPS, getScene, type SceneId } from "../timeline";
import { color } from "../tokens";
import type { VoSource } from "../vo/sources";
import tts from "../vo/tts.json";
import { buildCues } from "./cues";

/** Cues timed by the Ardi TTS. Every VO source uses them until the recording is measured. */
const CUES = buildCues(Object.fromEntries(Object.entries(tts["tts-ardi"].clips).map(([clip, { words }]) => [clip, words])));

/** Bottom and side margins: the 1080p title-safe area, about 5%. */
const SAFE = { y: 54, x: 96 };
const FADE = 4;

let warned = false;

/**
 * Burned-in subtitles: DM Sans 600 at 40 px, ink on a paper pill with a 2 px ink outline
 * and no shadow, in the band each scene's `subtitles` placement gives.
 */
export const Subtitles: React.FC<{ source: VoSource }> = ({ source }) => {
  const frame = useCurrentFrame();
  if (source === "recorded" && !warned) {
    warned = true;
    console.warn("VO_SOURCE=recorded: subtitles keep the Ardi TTS timings until the recording's own are measured");
  }
  const t = frame / FPS;
  const at = CUES.findIndex((c) => t >= c.start && t < c.end);
  const cue = CUES[at];
  if (!cue) return null;
  const prev = CUES[at - 1];
  const next = CUES[at + 1];
  // Back-to-back cues swap in place; a cue after a gap fades in, one before a gap fades out.
  const fadeIn = prev && prev.end >= cue.start ? 1 : progress(frame, cue.start * FPS, FADE);
  const fadeOut = next && next.start <= cue.end ? 1 : 1 - progress(frame, cue.end * FPS - FADE, FADE);
  const { band, lift = 0 } = getScene(cue.scene as SceneId).subtitles;
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: band === "top" ? "flex-start" : "flex-end",
        padding: band === "top" ? `${SAFE.y}px ${SAFE.x}px 0` : `0 ${SAFE.x}px ${SAFE.y + lift}px`,
        opacity: Math.min(fadeIn, fadeOut),
      }}
    >
      <div
        style={{
          fontFamily: font.sans,
          fontWeight: 600,
          fontSize: 40,
          lineHeight: 1.3,
          color: color.ink,
          backgroundColor: color.paper,
          border: `2px solid ${color.ink}`,
          borderRadius: cue.lines.length > 1 ? 28 : 999,
          padding: "10px 30px 12px",
          textAlign: "center",
        }}
      >
        {cue.lines.map((line) => (
          <div key={line} style={{ whiteSpace: "nowrap" }}>
            {line}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
