import { Html5Audio, staticFile } from "remotion";

/**
 * The music bed's place in the timeline. There's no track yet: with no file or a volume
 * of 0 it renders nothing. Put a track in public/music/ and set the `music` and
 * `musicVolume` props to use it.
 */
export const MusicSlot: React.FC<{ src: string | null; volume: number }> = ({ src, volume }) =>
  src && volume > 0 ? <Html5Audio src={staticFile(src)} volume={volume} /> : null;
