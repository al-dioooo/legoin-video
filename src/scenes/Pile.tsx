import { random } from "remotion";
import { type BrickKind, TopBrick } from "../components/Bricks";
import { clickIn } from "../motion";
import type { BrickColor } from "../tokens";

type PileBrick = {
  x: number;
  y: number;
  rotate: number;
  cols: number;
  rows: number;
  fill: BrickColor;
  kind: BrickKind;
};

const SHAPES: readonly [number, number, BrickKind][] = [
  [2, 4, "brick"],
  [2, 2, "brick"],
  [1, 2, "brick"],
  [1, 4, "brick"],
  [2, 3, "brick"],
  [2, 2, "slope"],
  [1, 2, "tile"],
  [2, 4, "brick"],
  [1, 1, "brick"],
];
const FILLS: readonly BrickColor[] = [
  "red",
  "blue",
  "yellow",
  "green",
  "white",
  "black",
  "lightGray",
  "orange",
  "brown",
  "darkGray",
];

/** About 25 loose bricks from many sets, heaped a little right of center. */
export const PILE: readonly PileBrick[] = Array.from({ length: 28 }, (_, i) => {
  const angle = random(`a${i}`) * Math.PI * 2;
  const reach = Math.sqrt(random(`r${i}`));
  const [cols, rows, kind] = SHAPES[i % SHAPES.length]!;
  return {
    x: 1130 + Math.cos(angle) * reach * 440,
    y: 590 + Math.sin(angle) * reach * 270,
    rotate: (random(`t${i}`) > 0.5 ? 90 : 0) + (random(`j${i}`) - 0.5) * 50,
    cols,
    rows,
    fill: FILLS[(i * 3 + Math.floor(random(`c${i}`) * 3)) % FILLS.length]!,
    kind,
  };
});

/**
 * The pile. Each brick clicks in `stagger` frames after the last, starting at `start`;
 * `wobble` (degrees) tilts the whole heap.
 */
export const Pile: React.FC<{ frame: number; start?: number; stagger?: number; wobble?: number; offsetX?: number }> = ({
  frame,
  start = -1000,
  stagger = 4,
  wobble = 0,
  offsetX = 0,
}) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      transform: `translateX(${offsetX}px) rotate(${wobble}deg)`,
      transformOrigin: "1130px 620px",
    }}
  >
    {PILE.map((b, i) => {
      const drop = clickIn(frame, start + i * stagger, { drop: 70, rotate: b.rotate });
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: b.x,
            top: b.y,
            transform: `translate(-50%, -50%) ${drop.transform}`,
            transformOrigin: "50% 50%",
            opacity: drop.opacity,
          }}
        >
          <TopBrick cols={b.cols} rows={b.rows} fill={b.fill} kind={b.kind} stud={48} />
        </div>
      );
    })}
  </div>
);
