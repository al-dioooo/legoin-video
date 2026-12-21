import type { CSSProperties } from "react";
import { brick, type BrickColor, color } from "../tokens";

export type BrickKind = "brick" | "slope" | "tile";

/**
 * A brick seen from above in the app's line-art style: brick-colored body, 2.5 px ink
 * outline scaled up, ink-ringed studs and a hard ink shadow down and right.
 * `cols`×`rows` are studs; `stud` is the stud pitch in px.
 */
export const TopBrick: React.FC<{
  cols: number;
  rows: number;
  fill: BrickColor;
  kind?: BrickKind;
  stud?: number;
  style?: CSSProperties;
}> = ({ cols, rows, fill, kind = "brick", stud = 36, style }) => {
  const w = cols * stud;
  const h = rows * stud;
  const line = stud / 11;
  const shadow = stud / 6;
  const studRows = kind === "slope" ? 1 : rows;
  const dark = fill === "black" || fill === "brown" || fill === "darkGray" || fill === "blue";
  const studStroke = dark ? "rgb(255 255 255 / 0.55)" : color.ink;
  return (
    <svg
      width={w + shadow + line}
      height={h + shadow + line}
      viewBox={`${-line / 2} ${-line / 2} ${w + shadow + line} ${h + shadow + line}`}
      style={{ overflow: "visible", ...style }}
    >
      <rect x={shadow} y={shadow} width={w} height={h} rx={stud / 7} fill={color.ink} />
      <rect
        x={0}
        y={0}
        width={w}
        height={h}
        rx={stud / 7}
        fill={brick[fill]}
        stroke={color.ink}
        strokeWidth={line}
      />
      {kind === "slope"
        ? Array.from({ length: (rows - 1) * 3 }, (_, i) => (
            <line
              key={i}
              x1={stud * 0.15}
              x2={w - stud * 0.15}
              y1={stud + (i + 0.6) * (stud / 3)}
              y2={stud + (i + 0.6) * (stud / 3)}
              stroke={studStroke}
              strokeWidth={line * 0.6}
              strokeLinecap="round"
              opacity={0.6}
            />
          ))
        : null}
      {kind === "tile" ? (
        <rect
          x={stud * 0.18}
          y={stud * 0.18}
          width={w - stud * 0.36}
          height={h - stud * 0.36}
          rx={stud / 10}
          fill="none"
          stroke={studStroke}
          strokeWidth={line * 0.6}
          opacity={0.5}
        />
      ) : (
        Array.from({ length: cols * studRows }, (_, i) => (
          <circle
            key={i}
            cx={stud * ((i % cols) + 0.5)}
            cy={stud * (Math.floor(i / cols) + 0.5)}
            r={stud * 0.3}
            fill={brick[fill]}
            stroke={studStroke}
            strokeWidth={line * 0.75}
          />
        ))
      )}
    </svg>
  );
};
