import { Composition } from "remotion";
import { Demo } from "./Demo";
import { defaultProps } from "./props";
import { DURATION_IN_FRAMES, FPS, HEIGHT, WIDTH } from "./timeline";

export const Root: React.FC = () => (
  <Composition
    id="LegoinDemo"
    component={Demo}
    durationInFrames={DURATION_IN_FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
    defaultProps={defaultProps}
  />
);
