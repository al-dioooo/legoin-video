# Capturing the real UI

`capture.mjs` drives legoin-web in Chromium with Playwright and saves the storyboard's UI captures to `../captures/`. The app runs against a **local** legoin-api, never production.

- Desktop: 1920×1080 viewport, `deviceScaleFactor` 2, so each PNG is 3840×2160.
- Phone (`m*.png`): 390×844 viewport, `deviceScaleFactor` 3 (1170×2532), for device-frame shots.
- Language: `/id`, so the UI copy matches the Bahasa Indonesia voiceover.

## The local stack

Both apps run from clean clones of their `main` branches, outside their working repositories:

| Service | URL | Notes |
| --- | --- | --- |
| legoin-api | `http://localhost:8137` | `LEGOIN_PIPELINE=models` (legoin-ml v0.2.0), `LEGOIN_SCAN_BUILDS=anthropic`, `LDRAW_LIBRARY_PATH` set to the official LDraw library, CORS for `http://localhost:3137` |
| legoin-web | `http://localhost:3137` | Production build (`next build`, then `next start`) with `NEXT_PUBLIC_API_URL=http://localhost:8137/v1` |

On Evergarden, the clones and start scripts are in `~/dev/legoin/.cache/video-stack/`:

```bash
~/dev/legoin/.cache/video-stack/run-api.sh   # reads the Anthropic key with uv's --env-file
~/dev/legoin/.cache/video-stack/run-web.sh
```

`run-api.sh` passes `~/credentials/legoin/anthropic.env` to `uv run --env-file`, so the key never appears on a command line. The API keeps its data in `~/dev/legoin/.cache/video-stack/api-data/`. To rebuild the web app against another API URL, run `next build` again with the new `NEXT_PUBLIC_API_URL`, since it's read at build time.

## Running it

```bash
pnpm install
CAPTURE_LIVE=1 pnpm capture                       # new scan and new ideas: costs Anthropic spend
SCAN_ID=scn_... pnpm capture                      # reuse a scan that keeps its ideas: no spend
CAPTURE_LIVE=1 SCAN_ID=scn_... pnpm capture       # resume a live run after its scan
```

| Variable | Default | What it sets |
| --- | --- | --- |
| `LEGOIN_WEB_URL` | `http://localhost:3137` | The web app |
| `LEGOIN_API_URL` | `http://localhost:8137/v1` | The API, read to pick the piece to select |
| `LEGOIN_DEMO_ENV` | `~/credentials/legoin/demo-video.env` | `LEGOIN_DEMO_EMAIL` and `LEGOIN_DEMO_PASSWORD` of the local demo account. Never printed or committed. |
| `LEGOIN_PHOTO` | `ml-datasets/lego_yolo/images/test/photos_29_IMG_20201127_001359.jpg` | The photo to scan, a real test photo of 29 bricks |
| `LEGOIN_THEME` | `vehicles` | The theme to ask ideas for |
| `LEGOIN_LANG` | `id` | The UI language |

The script refuses production hosts. Reusing a scan checks first that it keeps finished ideas for the theme, because opening the ideas page for any other theme asks for a new set.

**Cost.** Each live run asks for one set of ideas: three Claude builds, about $0.30 to $0.39 (ADR-0013), and one of the account's three sets a day.

## What the script changes for a capture

Nothing in the app. It does three things a person at the keyboard would also cause:

- It holds the upload's answer for 4 seconds, because a local scan takes about half a second, too fast to catch the progress screen (`05-scan-progress.png`).
- It moves the pointer off the baseplate before each shot, so the stud glow doesn't follow the last click.
- It selects the piece the detector is surest of, so the selected-piece panel shows a real confidence.
