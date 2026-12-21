import { createContext, useContext, useMemo } from "react";
import { getStaticFiles, Html5Audio, Sequence, staticFile } from "remotion";
import { clipName, FPS, getScene, type SceneId, sceneFrames, sceneFrom, scenes } from "../timeline";
import { DEFAULT_VO_SOURCE, RECORDED_ROOM_TONE, type TtsSource, type VoSource, voFile } from "./sources";
import tts from "./tts.json";

type Word = { text: string; start: number; end: number };
type Clip = { file: string; rate: string; duration: number; words: Word[] };
const manifest = tts as Record<TtsSource, { voice: string; clips: Record<string, Clip> }>;

/**
 * Which VO source each scene plays. A recorded file that is missing falls back to the
 * default TTS voice, with a console error in the render log naming the file.
 */
const resolveSources = (source: VoSource): Record<string, VoSource> => {
  if (source !== "recorded") return Object.fromEntries(scenes.map((s) => [clipName(s.id), source]));
  const present = new Set(getStaticFiles().map((file) => file.name));
  return Object.fromEntries(
    scenes.map((s) => {
      const clip = clipName(s.id);
      if (present.has(voFile("recorded", clip))) return [clip, "recorded"];
      console.error(
        `VO_SOURCE=recorded: public/${voFile("recorded", clip)} is missing, scene ${s.id} falls back to ${DEFAULT_VO_SOURCE}`,
      );
      return [clip, DEFAULT_VO_SOURCE];
    }),
  );
};

const VoContext = createContext<VoSource>(DEFAULT_VO_SOURCE);

export const VoProvider = VoContext.Provider;

/** One clip per scene, starting `voOffset` in and cut off at the scene's end. */
export const Voiceover: React.FC<{ source: VoSource }> = ({ source }) => {
  const sources = useMemo(() => resolveSources(source), [source]);
  return (
    <>
      {scenes.map((scene) => {
        const clip = clipName(scene.id);
        const clipSource = sources[clip] ?? DEFAULT_VO_SOURCE;
        // A recorded file carries its own room tone before the speech.
        const lead = clipSource === "recorded" ? scene.voOffset - RECORDED_ROOM_TONE : scene.voOffset;
        const from = sceneFrom(scene) + Math.round(lead * FPS);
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
 * Frame within a scene when the VO says the `nth` word starting with `match`, from the
 * active TTS voice's word timings. The recorded VO has no timings, so it uses the default
 * voice's. Falls back to `fallback` seconds if the word isn't found.
 */
export const useWordCue = (sceneId: SceneId, match: string, fallback: number, nth = 0) => {
  const source = useContext(VoContext);
  const scene = getScene(sceneId);
  const timed: TtsSource = source === "recorded" ? DEFAULT_VO_SOURCE : source;
  const words = manifest[timed]?.clips[clipName(sceneId)]?.words ?? [];
  const found = words.filter((w) => w.text.toLowerCase().startsWith(match.toLowerCase()))[nth];
  return Math.round(((found ? found.start + scene.voOffset : fallback) * FPS));
};
