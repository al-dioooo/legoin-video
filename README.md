# legoin-video

The demo video for **Legoin**, a LEGO scanner web app with AI build ideas: scan a pile of bricks, see what was detected, and get build ideas with 3D previews. Legoin is the final project of Kelompok 5 for Visual Komputer Cerdas (VISKOM), SV IPB University.

The video runs about 90 seconds at 1920×1080 (16:9), with a Bahasa Indonesia voiceover. It mixes motion graphics with real captures of the app.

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

## Related repositories

- [legoin-web](https://github.com/al-dioooo/legoin-web): the web app.
- [legoin-api](https://github.com/al-dioooo/legoin-api): the backend.
- [legoin-ml](https://github.com/al-dioooo/legoin-ml): the brick detector.
- [legoin-docs](https://github.com/al-dioooo/legoin-docs): guidelines and decisions.

## Contributing

Follow the [team guidelines](https://github.com/al-dioooo/legoin-docs/tree/main/guidelines): small Conventional Commits and trunk-based work, with every change reaching `main` through a pull request. Use pnpm for Node tooling. Never commit `.env` files, keys or credentials.
