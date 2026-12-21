import { interpolate } from "remotion";
import { color } from "../tokens";

const STUDS = [
  [12.5, 12.5],
  [19.5, 12.5],
  [12.5, 19.5],
  [19.5, 19.5],
] as const;

/**
 * legoin-web's LogoMark: a yellow 2×2 brick seen from above, inside a viewfinder.
 * `assemble` runs 0→1 as it builds: the frame corners draw, the brick drops in,
 * then the studs pop on one after another. Ink and yellow only, never red.
 */
export const LogoMark: React.FC<{ size: number; assemble?: number }> = ({ size, assemble = 1 }) => {
  const corners = interpolate(assemble, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const brick = interpolate(assemble, [0.3, 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} fill="none" style={{ overflow: "visible" }}>
      <path
        d="M3 10V5a2 2 0 0 1 2-2h5M22 3h5a2 2 0 0 1 2 2v5M29 22v5a2 2 0 0 1-2 2h-5M10 29H5a2 2 0 0 1-2-2v-5"
        stroke={color.logoInk}
        strokeWidth={2.5}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - corners}
      />
      <g
        opacity={brick > 0 ? 1 : 0}
        transform={`translate(0 ${(1 - brick) * -6})`}
      >
        <rect
          x={8}
          y={8}
          width={16}
          height={16}
          rx={2.5}
          fill={color.logoBrick}
          stroke={color.logoInk}
          strokeWidth={1.75}
        />
        {STUDS.map(([cx, cy], i) => {
          const pop = interpolate(assemble, [0.6 + i * 0.08, 0.72 + i * 0.08], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <circle
              key={`${cx}-${cy}`}
              cx={cx}
              cy={cy}
              r={2.4 * pop}
              fill={color.logoBrick}
              stroke={color.logoInk}
              strokeWidth={1.5}
            />
          );
        })}
      </g>
    </svg>
  );
};
