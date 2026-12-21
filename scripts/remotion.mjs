// Shared by the render scripts: bundle the project once and pick the composition.
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { selectComposition } from "@remotion/renderer";
import { DEFAULT_VO_SOURCE, VO_SOURCES } from "../src/vo/sources.ts";

export const root = path.resolve(import.meta.dirname, "..");
/** The host is shared: 6 browser tabs by default, CONCURRENCY up to 12 when the host is free. */
export const CONCURRENCY = Math.min(12, Number(process.env.CONCURRENCY ?? 6));

/** Props from the environment: VO_SOURCE picks the voiceover, SUBTITLES=off hides the subtitles. */
export const inputProps = () => {
  const voSource = process.env.VO_SOURCE ?? DEFAULT_VO_SOURCE;
  if (!VO_SOURCES.includes(voSource)) throw new Error(`VO_SOURCE must be one of ${VO_SOURCES.join(", ")}`);
  return { voSource, subtitles: process.env.SUBTITLES !== "off" };
};

export const prepare = async () => {
  const props = inputProps();
  const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
  const composition = await selectComposition({ serveUrl, id: "LegoinDemo", inputProps: props });
  return { serveUrl, composition, inputProps: props };
};
