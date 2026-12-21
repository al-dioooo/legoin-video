import { AbsoluteFill } from "remotion";
import { color, stud } from "../tokens";

/**
 * The paper baseplate under every scene: warm paper with faint ink stud rings.
 * `grain` adds the film grain of the app's marketing surfaces; never use it over photos.
 */
export const Baseplate: React.FC<{ grain?: boolean; offsetY?: number }> = ({
  grain = false,
  offsetY = 0,
}) => (
  <AbsoluteFill style={{ backgroundColor: color.paper }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern
          id="studs"
          width={stud.size}
          height={stud.size}
          patternUnits="userSpaceOnUse"
          patternTransform={`translate(0 ${offsetY % stud.size})`}
        >
          <circle
            cx={stud.size / 2}
            cy={stud.size / 2}
            r={stud.ringRadius}
            fill="none"
            stroke={color.studRing}
            strokeWidth={stud.ringWidth}
          />
        </pattern>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={3} stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0" />
        </filter>
      </defs>
      <rect width="100%" height="100%" fill="url(#studs)" />
      {grain ? <rect width="100%" height="100%" filter="url(#grain)" opacity={0.07} /> : null}
    </svg>
  </AbsoluteFill>
);
