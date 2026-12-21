# legoin-video

The demo video for **Legoin**, a LEGO scanner web app with AI build ideas: scan a pile of bricks, see what was detected, and get build ideas with 3D previews. Legoin is the final project of Kelompok 5 for Visual Komputer Cerdas (VISKOM), SV IPB University.

The video runs 1:55.5 at 1920×1080 (16:9), with a Bahasa Indonesia voiceover. It mixes motion graphics with real captures of the app.

## Status

- **Phase 1:** storyboard and real UI captures, in `storyboard/`.
- **Phase 2:** storyboard frames from image generation.
- **Phase 3:** the video itself, built with [Remotion](https://www.remotion.dev/) in `src/`.

## Develop

Needs Node 24 and pnpm. Remotion downloads its own headless Chrome on first use; the fonts come from Google Fonts.

```sh
pnpm install --frozen-lockfile
pnpm studio   # preview and scrub the LegoinDemo composition
pnpm check    # typecheck, and check src/timeline.ts against the storyboard
pnpm bundle   # build the Remotion bundle into build/bundle
```

- `src/timeline.ts` holds each scene's timing, type, on-screen text and VO line, mirrored from `storyboard/STORYBOARD.md`. Change both together; `pnpm check:timeline` fails if they drift.
- `src/tokens.ts` holds the design tokens from legoin-web `DESIGN.md`: colors, outlines, hard shadows and motion.

## Scenes

One component per scene in `src/scenes/` (`Scene01.tsx` to `Scene11.tsx`), each placed by `src/timeline.ts`.

- **UI-real and hybrid scenes** animate the real captures in `public/captures/`, which are unchanged copies of `storyboard/captures/`. They pan, zoom, crop, ring and click in parts of the page; nothing in the UI is redrawn or retyped. `src/captures.ts` holds the capture sizes and the measured rects of what the scenes point at.
- **Scene 5** reveals the detection boxes over the original scan photo (`public/captures/scan-photo.jpg`), using the scan's own boxes in `src/data/scan.ts`.
- **Mograph scenes** (1, 2, 5's stage strip, 11) are drawn in the Legoin style from `src/tokens.ts`.
- Word-synced beats follow the VO's word timings through `useWordCue()`, so a stage card lands when its name is spoken.

## Voiceover

The `voSource` prop (`VO_SOURCE` for the render scripts) picks the VO:

| Source | Files | Notes |
| --- | --- | --- |
| `recorded` (default) | `public/vo/recorded/NN.wav` | The real VO, briefed in [`docs/VO-RECORDING.md`](docs/VO-RECORDING.md) and made by `pnpm vo:prepare`. A missing file falls back to `tts-ardi` with a console error. |
| `tts-ardi` | `public/vo/tts-ardi/NN.mp3` | Temporary Edge neural TTS, `id-ID-ArdiNeural`. Every clip fits at +0%. |
| `tts-gadis` | `public/vo/tts-gadis/NN.mp3` | `id-ID-GadisNeural`. Too slow for the scenes even at +10%; kept so the switch works. |

The recorded VO comes from the team's Drive as `01.m4a` … `11.m4a`. Three scripts turn it into what the video plays; they need [uv](https://docs.astral.sh/uv/) and download pinned Python packages and models on first use. On the shared host, run them under `flock /tmp/gdgoc-heavy.lock`.

- **`pnpm vo:prepare [dir]`** (default `$VO_SRC`, else `../.orchestration/vo-recorded-src`) leaves the originals untouched and writes `public/vo/recorded/NN.wav`, 48 kHz 24-bit mono:
  - downmix to mono, drop the start click, high-pass at 80 Hz;
  - DeepFilterNet3 limited to 12 dB, plus a −12 dB expander on the pauses only;
  - trim to 0.3 s of room tone at each end, and cap pauses at 0.4 s with equal-power crossfades in the silence;
  - −16 LUFS with true peak ≤ −1.5 dBTP, then 10 ms and 30 ms fades.

  `prep-report.json` records each clip's levels, speech span, pause cuts, the room-tone floor before and after, and the edit list from clip time to source time.
- **`pnpm vo:align [dir]`** forced-aligns each clip to its line as spoken, with Whisper large-v3-turbo through stable-ts on CPU (`TORCH_THREADS`, default 6). It writes `NN.words.json` and `src/vo/recorded.json`, the timings the video uses.
  - The line is the one in `src/vo/as-recorded.ts` where the reading differs from the script, with `PRONUNCIATIONS` applied.
  - It also transcribes each clip freely and writes `align-report.json`: word confidence for the clip and its source, the transcript, and where the transcript differs from the line.
- **`pnpm vo:review [dir]`** draws source vs prepared spectrograms into `review/vo-prep/`.

`pnpm vo:tts` remakes the TTS clips (it needs uv and network access; no key). Next to each clip it keeps the word timings as `NN.words.json` and `NN.vtt`, and it writes them all to `src/vo/tts.json`. A clip fits when its speech fits between its scene's `voOffset` and 0.8 s before the scene ends; the script tries +0%, +5% and +10%, then lists any clip that still doesn't fit and exits 1.

Every clip, recorded or TTS, is placed so its first word lands on its scene's `voOffset`: 0.5 s in, or as little as 0.3 s where the 0.8 s tail needs it. Word cues and subtitles use the same source's timings (`src/vo/timings.ts`). A recorded clip without timings falls back to `tts-ardi`'s, with a console warning. There's no music yet: `public/music/` and the `music` and `musicVolume` props are a muted slot.

## Subtitles

Bahasa Indonesia subtitles are burned in by default; `SUBTITLES=off` (or the `subtitles` prop) turns them off.

- **Cues** come from `src/subtitles/cues.ts`: each scene's VO line, timed by the active VO source's words (the recorded VO's forced alignment by default). Each cue is at most 2 lines of 42 characters, broken between phrases, shows for at least a second and stays inside its scene, and a scene's first cue starts with its first word. Back-to-back cues swap without a gap. For the recorded VO, a line the reader changed follows what was said, from `src/vo/as-recorded.ts`.
- **Spellings:** the text uses the written spellings (YOLO11n, MobileNetV3, K-Means, 3D). `src/subtitles/pronunciations.ts` is the one table from those to what the TTS says, and `tts.mjs` builds the TTS text from it. `pnpm check:subs`, part of `pnpm check`, fails if a spoken word has no match there.
- **Placement:** DM Sans 600 at 40 px, ink on a paper pill with a 2 px ink outline, bottom-centre inside the title-safe area. Each scene records its band in `src/timeline.ts` (`subtitles`), and its layout keeps the demonstrated UI and stickers above that band.
- **Sidecars:** `pnpm subs` writes `out/legoin-demo.srt` and `.vtt` from the same cues and commits a copy to `review/subtitles.srt`.
- **Checks:** `pnpm check:subs` checks both the recorded VO and `tts-ardi`. It confirms each clip was aligned to its line, every speech starts on `voOffset` and ends 0.8 s before its scene does, no file runs past its scene, and every cue keeps the rules above.

## Render

```sh
pnpm render:draft                                            # out/legoin-demo.mp4 with the recorded VO
VO_SOURCE=tts-ardi pnpm render:draft out/legoin-tts.mp4      # another VO source or file
pnpm stills                                                  # review/stills/NN-<slug>.png, each scene's midpoint
pnpm stills 5@3.2 9@7 --out=/tmp/stills                      # given scenes at given seconds in
```

The render is H.264 High at CRF 16 (x264 preset slow), yuv420p, with AAC at 256 kb/s from the 48 kHz mix, 1920×1080 at 30 fps, 115.5 s. `out/` is gitignored; `review/stills/` is committed for review. Both scripts bundle once with `@remotion/bundler` and render with `@remotion/renderer`, using 6 browser tabs by default (`CONCURRENCY`, at most 12, when the host is free). On the shared host, run them under `flock /tmp/gdgoc-heavy.lock`.

## Related repositories

- [legoin-web](https://github.com/al-dioooo/legoin-web): the web app.
- [legoin-api](https://github.com/al-dioooo/legoin-api): the backend.
- [legoin-ml](https://github.com/al-dioooo/legoin-ml): the brick detector.
- [legoin-docs](https://github.com/al-dioooo/legoin-docs): guidelines and decisions.

## Contributing

Follow the [team guidelines](https://github.com/al-dioooo/legoin-docs/tree/main/guidelines): small Conventional Commits and trunk-based work, with every change reaching `main` through a pull request. Use pnpm for Node tooling. Never commit `.env` files, keys or credentials.
