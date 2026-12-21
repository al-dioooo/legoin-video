// Settings for the Remotion CLI and Studio. The render scripts in scripts/ pass the same
// options to @remotion/renderer.
import { Config } from "@remotion/cli/config";

Config.setEntryPoint("src/index.ts");
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
