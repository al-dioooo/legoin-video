import { DEFAULT_VO_SOURCE, type VoSource } from "./vo/sources";

export type DemoProps = {
  /** `tts-ardi`, `tts-gadis` (default) or `recorded`. The render scripts read VO_SOURCE. */
  voSource: VoSource;
  /** A music file under public/, such as `music/track.mp3`; none yet. */
  music: string | null;
  /** Music volume, 0–1. The slot stays muted at 0. */
  musicVolume: number;
};

export const defaultProps: DemoProps = {
  voSource: DEFAULT_VO_SOURCE,
  music: null,
  musicVolume: 0,
};
