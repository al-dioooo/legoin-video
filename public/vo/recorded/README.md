# Recorded VO

The real voiceover, `01.wav` to `11.wav`: 48 kHz, 24-bit, mono, about 0.3 s of room tone at each end, −16 LUFS. `pnpm vo:prepare` makes them from the originals on the team's Drive and writes `prep-report.json`; `pnpm vo:align` writes the word timings `NN.words.json` and `align-report.json`. The recording brief is [`docs/VO-RECORDING.md`](../../../docs/VO-RECORDING.md).

`recorded` is the default VO source. A missing file falls back to the `tts-ardi` voice, and the render log shows a console error naming it.
