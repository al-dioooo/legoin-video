import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { popOff } from "../motion";
import { duration } from "../tokens";

/**
 * A scene's layer above the shared baseplate. Unless `exit` is off, everything pops off
 * in the scene's last frames, so the next scene clicks in on an empty plate.
 */
export const SceneShell: React.FC<{ children: ReactNode; exit?: boolean }> = ({ children, exit = true }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const out = exit ? popOff(frame, durationInFrames - duration.exit - 1) : { transform: "none", opacity: 1 };
  return <AbsoluteFill style={{ ...out, transformOrigin: "50% 55%" }}>{children}</AbsoluteFill>;
};
