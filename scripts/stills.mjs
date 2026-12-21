// One PNG per scene at its midpoint, for review: review/stills/NN-<slug>.png.
//
//   pnpm stills                         every scene's midpoint
//   pnpm stills 5@3.2 9@7 --out=/tmp/x  given scenes at given seconds into the scene
import { mkdirSync } from "node:fs";
import path from "node:path";
import { renderStill } from "@remotion/renderer";
import { clipName, FPS, scenes } from "../src/timeline.ts";
import { prepare, root } from "./remotion.mjs";

const args = process.argv.slice(2);
const outDir = path.resolve(root, args.find((a) => a.startsWith("--out="))?.slice(6) ?? "review/stills");
const picks = args.filter((a) => !a.startsWith("--"));
const shots = picks.length
  ? picks.map((pick) => {
      const [id, at] = pick.split("@").map(Number);
      const scene = scenes.find((s) => s.id === id);
      if (!scene) throw new Error(`No scene ${id}`);
      return { scene, at, name: `${clipName(id)}-${scene.slug}-${String(at).replace(".", "_")}s.png` };
    })
  : scenes.map((scene) => ({ scene, at: scene.duration / 2, name: `${clipName(scene.id)}-${scene.slug}.png` }));

mkdirSync(outDir, { recursive: true });
const { serveUrl, composition, inputProps } = await prepare();
for (const { scene, at, name } of shots) {
  const frame = Math.round((scene.start + at) * FPS);
  const output = path.join(outDir, name);
  await renderStill({ serveUrl, composition, inputProps, frame, output, imageFormat: "png" });
  console.log(`${output}  (frame ${frame}, ${at} s into scene ${scene.id})`);
}
