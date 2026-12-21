import { createContext, useContext, useMemo } from "react";
import { getStaticFiles, Html5Audio, Sequence, staticFile } from "remotion";
import { clipName, FPS, type SceneId, sceneFrames, sceneFrom, scenes } from "../timeline";
import recorded from "./recorded.json";
import { DEFAULT_VO_SOURCE, FALLBACK_TTS, VO_SOURCES, type VoSource, voFile } from "./sources";
import { type Manifests, type SceneTimings, voTimings } from "./timings";
import tts from "./tts.json";

const MANIFESTS: Manifests = { ...tts, recorded };

/** Each source's timings, worked out once. A recorded clip without timings warns once. */
export const TIMINGS = Object.fromEntries(
  VO_SOURCES.map((source) => {
    const { timings, missing } = voTimings(source, MANIFESTS);
    if (missing.length) {
      console.warn(
        `VO_SOURCE=${source}: no word timings for clip ${missing.join(", ")} in src/vo/recorded.json; subtitles and word cues use ${FALLBACK_TTS}'s. Run pnpm vo:align.`,
      );
    }
    return [source, timings];
  }),
) as Record<VoSource, Record<string, SceneTimings>>;

/**
 * Which VO source each scene plays. A recorded file that is missing falls back to the
 * fallback TTS voice, with a console error in the render log naming the file.
 */
const resolveSources = (source: VoSource): Record<string, VoSource> => {
  if (source !== "recorded") return Object.fromEntries(scenes.map((s) => [clipName(s.id), source]));
  const present = new Set(getStaticFiles().map((file) => file.name));
  return Object.fromEntries(
    scenes.map((s) => {
      const clip = clipName(s.id);
      if (present.has(voFile("recorded", clip))) return [clip, "recorded"];
      console.error(
        `VO_SOURCE=recorded: public/${voFile("recorded", clip)} is missing, scene ${s.id} falls back to ${FALLBACK_TTS}`,
      );
      return [clip, FALLBACK_TTS];
    }),
  );
};

const VoContext = createContext<VoSource>(DEFAULT_VO_SOURCE);

export const VoProvider = VoContext.Provider;

/** One clip per scene, placed so its first word lands `voOffset` in, cut off at the scene's end. */
export const Voiceover: React.FC<{ source: VoSource }> = ({ source }) => {
  const sources = useMemo(() => resolveSources(source), [source]);
  return (
    <>
      {scenes.map((scene) => {
        const clip = clipName(scene.id);
        const clipSource = sources[clip] ?? FALLBACK_TTS;
        const from = sceneFrom(scene) + Math.round(TIMINGS[clipSource][clip]!.clipStart * FPS);
        return (
          <Sequence
            key={clip}
            name={`VO ${clip} (${clipSource})`}
            from={from}
            durationInFrames={sceneFrom(scene) + sceneFrames(scene) - from}
            layout="none"
          >
            <Html5Audio src={staticFile(voFile(clipSource, clip))} />
          </Sequence>
        );
      })}
    </>
  );
};

/**
 * Frame within a scene when the active VO says the `nth` word starting with `match`.
 * Falls back to `fallback` seconds into the scene if the word isn't found.
 */
export const useWordCue = (sceneId: SceneId, match: string, fallback: number, nth = 0) => {
  const source = useContext(VoContext);
  const words = TIMINGS[source][clipName(sceneId)]!.words;
  const found = words.filter((w) => w.text.toLowerCase().startsWith(match.toLowerCase()))[nth];
  return Math.round((found ? found.start : fallback) * FPS);
};
