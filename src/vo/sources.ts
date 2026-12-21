// Where the VO comes from. Plain data with no imports, so scripts/tts.mjs can read it too.

/** The temporary Edge neural TTS voices, by VO source. */
export const TTS_VOICES = {
  "tts-ardi": "id-ID-ArdiNeural",
  "tts-gadis": "id-ID-GadisNeural",
} as const;

export type TtsSource = keyof typeof TTS_VOICES;

/** `recorded` reads public/vo/recorded/NN.wav, the real VO made by `pnpm vo:prepare`. */
export const VO_SOURCES = ["tts-ardi", "tts-gadis", "recorded"] as const;

export type VoSource = (typeof VO_SOURCES)[number];

export const DEFAULT_VO_SOURCE: VoSource = "recorded";

/** Plays, or times, a recorded clip whose file or word timings are missing. */
export const FALLBACK_TTS: TtsSource = "tts-ardi";

/** TTS rates tried in turn until a clip fits its scene; never faster than +10%. */
export const TTS_RATES = ["+0%", "+5%", "+10%"] as const;

/**
 * Seconds of quiet after the last word before the scene ends. A clip fits when its
 * speech ends by `duration - voOffset - VO_TAIL`: that span is the scene's speech budget.
 */
export const VO_TAIL = 0.8;

/**
 * Seconds of room tone the recorded files carry before and after the speech. Placement
 * uses the aligned first word; this is for a clip without word timings.
 */
export const RECORDED_ROOM_TONE = 0.3;

export const voFile = (source: VoSource, clip: string) =>
  source === "recorded" ? `vo/recorded/${clip}.wav` : `vo/${source}/${clip}.mp3`;
