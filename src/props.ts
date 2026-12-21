import { DEFAULT_VO_SOURCE, type VoSource } from "./vo/sources";

export type DemoProps = {
  /** `tts-ardi` (default), `tts-gadis` or `recorded`. The render scripts read VO_SOURCE. */
  voSource: VoSource;
  /** Burned-in Bahasa Indonesia subtitles, on by default. The render scripts read SUBTITLES=off. */
  subtitles: boolean;
  /** A music file under public/, such as `music/track.mp3`; none yet. */
  music: string | null;
  /** Music volume, 0–1. The slot stays muted at 0. */
  musicVolume: number;
};

export const defaultProps: DemoProps = {
  voSource: DEFAULT_VO_SOURCE,
  subtitles: true,
  music: null,
  musicVolume: 0,
};
