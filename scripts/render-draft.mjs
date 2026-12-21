// The draft render: H.264 at CRF 18 with AAC audio.
//
//   pnpm render:draft                                  out/legoin-demo-draft.mp4, tts-ardi
//   VO_SOURCE=tts-gadis pnpm render:draft out/x.mp4    another voice or file
//
// On a shared host, run it under a lock: flock /tmp/gdgoc-heavy.lock pnpm render:draft.
// CONCURRENCY (default and maximum 6) sets the browser tabs.
import { mkdirSync } from "node:fs";
import path from "node:path";
import { renderMedia } from "@remotion/renderer";
import { CONCURRENCY, prepare, root } from "./remotion.mjs";

const output = path.resolve(root, process.argv[2] ?? "out/legoin-demo-draft.mp4");
mkdirSync(path.dirname(output), { recursive: true });

const { serveUrl, composition, inputProps } = await prepare();
let last = -1;
await renderMedia({
  serveUrl,
  composition,
  inputProps,
  codec: "h264",
  crf: 18,
  audioCodec: "aac",
  pixelFormat: "yuv420p",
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
