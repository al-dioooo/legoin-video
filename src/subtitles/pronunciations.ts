// The one table between how the VO is written and how the TTS is told to say it, from
// the storyboard's pronunciation notes. The TTS reads `spoken`; subtitles show `display`.
// `pnpm check:subs` fails if a word the TTS spoke has no match here.

export const PRONUNCIATIONS = [
  { display: "YOLO11n", spoken: "Yolo sebelas en" },
  { display: "MobileNetV3", spoken: "Mobile-net vi tiga" },
  { display: "K-Means", spoken: "Kei-mins" },
  { display: "3D", spoken: "tri-di" },
] as const;

/** The VO line as the TTS should speak it. */
export const toSpoken = (vo: string) =>
  PRONUNCIATIONS.reduce((line, { display, spoken }) => line.replaceAll(display, spoken), vo);
