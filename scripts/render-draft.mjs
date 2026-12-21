// The review render: H.264 High at CRF 16 (x264 preset slow), yuv420p, with AAC at 256 kb/s
// from the 48 kHz mix.
//
//   pnpm render:draft                                  out/legoin-demo.mp4, recorded VO
//   VO_SOURCE=tts-ardi pnpm render:draft out/x.mp4     another voice or file
//
// On a shared host, run it under a lock: flock /tmp/gdgoc-heavy.lock pnpm render:draft.
// CONCURRENCY (default 6, at most 12) sets the browser tabs.
import { mkdirSync } from "node:fs";
import path from "node:path";
import { renderMedia } from "@remotion/renderer";
import { CONCURRENCY, prepare, root } from "./remotion.mjs";

const output = path.resolve(root, process.argv[2] ?? "out/legoin-demo.mp4");
mkdirSync(path.dirname(output), { recursive: true });

const { serveUrl, composition, inputProps } = await prepare();
let last = -1;
await renderMedia({
  serveUrl,
  composition,
  inputProps,
  codec: "h264",
  crf: 16,
  x264Preset: "slow",
  pixelFormat: "yuv420p",
  audioCodec: "aac",
  audioBitrate: "256k",
  concurrency: CONCURRENCY,
  outputLocation: output,
  onProgress: ({ progress }) => {
    const step = Math.floor(progress * 10);
    if (step !== last) {
      last = step;
      console.log(`${Math.round(progress * 100)}%`);
    }
  },
});
console.log(`${output} (VO ${inputProps.voSource}, ${composition.durationInFrames} frames at ${composition.fps} fps)`);
