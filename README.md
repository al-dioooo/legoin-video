# legoin-video

The demo video for **Legoin**, a LEGO scanner web app with AI build ideas: scan a pile of bricks, see what was detected, and get build ideas with 3D previews. Legoin is the final project of Kelompok 5 for Visual Komputer Cerdas (VISKOM), SV IPB University.

The video runs 1:48.5 at 1920×1080 (16:9), with a Bahasa Indonesia voiceover. It mixes motion graphics with real captures of the app.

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
| `tts-ardi` (default) | `public/vo/tts-ardi/NN.mp3` | Temporary Edge neural TTS, `id-ID-ArdiNeural`. Every clip fits at +0%. |
| `tts-gadis` | `public/vo/tts-gadis/NN.mp3` | `id-ID-GadisNeural`. Too slow for the scenes even at +10%; kept so the switch works. |
| `recorded` | `public/vo/recorded/NN.wav` | The real VO, briefed in [`docs/VO-RECORDING.md`](docs/VO-RECORDING.md). A missing file falls back to `tts-ardi` with a console error. |

`pnpm vo:tts` remakes the TTS clips (it needs [uv](https://docs.astral.sh/uv/) and network access; no key). Next to each clip it keeps the word timings as `NN.words.json` and `NN.vtt`, and it writes them all to `src/vo/tts.json` for word-synced animation. A clip fits when its speech ends 0.8 s before its scene does; the script tries +0%, +5% and +10%, then lists any clip that still doesn't fit and exits 1.

Each clip starts 0.3 s into its scene. Recorded files start at the scene's first frame, since they carry 0.3 s of room tone. There's no music yet: `public/music/` and the `music` and `musicVolume` props are a muted slot.

## Subtitles

Bahasa Indonesia subtitles are burned in by default; `SUBTITLES=off` (or the `subtitles` prop) turns them off.

- **Cues** come from `src/subtitles/cues.ts`: the storyboard's VO lines, timed by the Ardi TTS word boundaries. Each cue is at most 2 lines of 42 characters, broken between phrases, shows for at least a second and stays inside its scene. Back-to-back cues swap without a gap.
- **Spellings:** the text uses the written spellings (YOLO11n, MobileNetV3, K-Means, 3D). `src/subtitles/pronunciations.ts` is the one table from those to what the TTS says, and `tts.mjs` builds the TTS text from it. `pnpm check:subs`, part of `pnpm check`, fails if a spoken word has no match there.
- **Placement:** DM Sans 600 at 40 px, ink on a paper pill with a 2 px ink outline, bottom-centre inside the title-safe area. Each scene records its band in `src/timeline.ts` (`subtitles`), and its layout keeps the demonstrated UI and stickers above that band.
- **Sidecars:** `pnpm subs` writes `out/legoin-demo.srt` and `.vtt` from the same cues and commits a copy to `review/subtitles.srt`.
- **`VO_SOURCE=recorded`:** subtitles keep the Ardi timings, and the render logs a warning saying so, until the recording's own timings are measured.

## Render

```sh
pnpm render:draft                                            # out/legoin-demo-draft.mp4 with tts-ardi
VO_SOURCE=recorded pnpm render:draft out/legoin-demo.mp4     # another VO source or file
pnpm stills                                                  # review/stills/NN-<slug>.png, each scene's midpoint
pnpm stills 5@3.2 9@7 --out=/tmp/stills                      # given scenes at given seconds in
```

The draft is H.264 at CRF 18 with AAC audio, 1920×1080 at 30 fps, 108.5 s. `out/` is gitignored; `review/stills/` is committed for review. Both scripts bundle once with `@remotion/bundler` and render with `@remotion/renderer`, using at most 6 browser tabs (`CONCURRENCY` lowers it). On the shared host, run them under `flock /tmp/gdgoc-heavy.lock`.

## Related repositories

- [legoin-web](https://github.com/al-dioooo/legoin-web): the web app.
- [legoin-api](https://github.com/al-dioooo/legoin-api): the backend.
- [legoin-ml](https://github.com/al-dioooo/legoin-ml): the brick detector.
- [legoin-docs](https://github.com/al-dioooo/legoin-docs): guidelines and decisions.

## Contributing

Follow the [team guidelines](https://github.com/al-dioooo/legoin-docs/tree/main/guidelines): small Conventional Commits and trunk-based work, with every change reaching `main` through a pull request. Use pnpm for Node tooling. Never commit `.env` files, keys or credentials.
