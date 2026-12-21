import { createContext, type CSSProperties, type ReactNode, useContext } from "react";
import { Img, staticFile } from "remotion";
import { type CaptureName, captures, type Rect } from "../captures";
import { color, hardShadow, outline, radius, shadowOffset } from "../tokens";

type Chrome = "browser" | "card" | "phone" | "none";

const ShotContext = createContext<{ scale: number; capture: CaptureName }>({ scale: 1, capture: "home" });

/** Screen pixels per capture CSS pixel inside the current Shot. */
export const useShotScale = () => useContext(ShotContext).scale;

const BAR = 40;

/**
 * A real capture shown through a viewport. `view` is the visible part of the page in the
 * capture's CSS pixels; animate it to pan and zoom. Children are placed in the same
 * capture coordinates, on top of the page: rings, cursors and pieces.
 * `holes` cut rects out of the page (showing the empty baseplate) so a Piece of the
 * same capture can click into them. Views rest with their edges in the page's gutters;
 * `fadeEdges` (px) softens the edges for camera moves that must pass across text.
 */
export const Shot: React.FC<{
  capture: CaptureName;
  view: Rect;
  width: number;
  chrome?: Chrome;
  holes?: readonly Rect[];
  pageOpacity?: number;
  fadeEdges?: number;
  style?: CSSProperties;
  children?: ReactNode;
}> = ({ capture, view, width, chrome = "browser", holes, pageOpacity = 1, fadeEdges = 0, style, children }) => {
  const cap = captures[capture];
  const scale = width / view.w;
  const height = view.h * scale;
  const inner = chrome === "phone" ? 46 : chrome === "none" ? 0 : radius.card - outline.card;
  const viewport = (
    <div
      style={{
        position: "relative",
        width,
        height,
        overflow: "hidden",
        borderRadius: chrome === "browser" ? `0 0 ${inner}px ${inner}px` : inner,
        backgroundColor: color.paper,
      }}
    >
      <div style={{ position: "absolute", inset: 0, ...(fadeEdges > 0 ? edgeFade(fadeEdges) : {}) }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: cap.width,
          height: cap.height,
          transformOrigin: "0 0",
          transform: `scale(${scale}) translate(${-view.x}px, ${-view.y}px)`,
        }}
      >
        <ShotContext.Provider value={{ scale, capture }}>
          {holes?.length ? <PageStuds rects={holes} /> : null}
          <Img
            src={staticFile(cap.file)}
            style={{
              position: "absolute",
              width: cap.width,
              height: cap.height,
              opacity: pageOpacity,
              clipPath: holes?.length ? cutOut(cap.width, cap.height, holes) : undefined,
            }}
          />
          {children}
        </ShotContext.Provider>
      </div>
      </div>
    </div>
  );

  if (chrome === "none") return <div style={{ position: "absolute", ...style }}>{viewport}</div>;
  if (chrome === "phone") {
    return (
      <div
        style={{
          position: "absolute",
          padding: 14,
          borderRadius: 60,
          backgroundColor: color.ink,
          border: `${outline.card}px solid ${color.ink}`,
          boxShadow: hardShadow(shadowOffset.raised),
          ...style,
        }}
      >
        {viewport}
      </div>
    );
  }
  return (
    <div
      style={{
        position: "absolute",
        backgroundColor: color.card,
        border: `${outline.card}px solid ${color.ink}`,
        borderRadius: radius.card,
        boxShadow: hardShadow(shadowOffset.raised),
        ...style,
      }}
    >
      {chrome === "browser" ? <BrowserBar width={width} /> : null}
      {viewport}
    </div>
  );
};

const BrowserBar: React.FC<{ width: number }> = ({ width }) => (
  <div
    style={{
      height: BAR,
      width,
      display: "flex",
      alignItems: "center",
      gap: 9,
      padding: "0 16px",
      borderBottom: `${outline.badge}px solid ${color.ink}`,
      boxSizing: "border-box",
    }}
  >
    {[color.ink, color.highlight, color.card].map((fill) => (
      <div
        key={fill}
        style={{
          width: 13,
          height: 13,
          borderRadius: 7,
          backgroundColor: fill,
          border: `2px solid ${color.ink}`,
        }}
      />
    ))}
    <div
      style={{
        flex: 1,
        height: 14,
        marginLeft: 14,
        borderRadius: 7,
        backgroundColor: color.paper,
        border: `2px solid ${color.ink}`,
      }}
    />
  </div>
);

/** Fades the content to the paper behind it over `px` at all four edges. */
const edgeFade = (px: number): CSSProperties => {
  const ramp = (side: string) => `linear-gradient(to ${side}, transparent, black ${px}px, black calc(100% - ${px}px), transparent)`;
  const mask = `${ramp("right")}, ${ramp("bottom")}`;
  return { maskImage: mask, WebkitMaskImage: mask, maskComposite: "intersect", WebkitMaskComposite: "source-in" };
};

/** An evenodd clip path: the whole page minus the holes. */
const cutOut = (width: number, height: number, holes: readonly Rect[]) =>
  `path(evenodd, "M0 0H${width}V${height}H0Z${holes.map((r) => `M${r.x} ${r.y}h${r.w}v${r.h}h${-r.w}Z`).join("")}")`;

/**
 * The page's own baseplate inside holes: paper with ink stud rings every 24 px, on the
 * same grid as legoin-web's `.baseplate` in these captures.
 */
const PageStuds: React.FC<{ rects: readonly Rect[] }> = ({ rects }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
    <defs>
      <pattern id="page-studs" width={24} height={24} patternUnits="userSpaceOnUse" x={-12} y={0}>
        <rect width={24} height={24} fill={color.paper} />
        <circle cx={12} cy={12} r={7.2} fill="none" stroke={color.studRing} strokeWidth={1.6} />
      </pattern>
    </defs>
    {rects.map((r) => (
      <rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={r.w} height={r.h} fill="url(#page-studs)" />
    ))}
  </svg>
);

/**
 * A rect of a capture as its own piece, at its place in the page, so it can click in,
 * lift or press. Defaults to the Shot's own capture. `transformOrigin` defaults to the
 * piece's bottom center, where a dropped piece lands.
 */
export const Piece: React.FC<{
  rect: Rect;
  capture?: CaptureName;
  style?: CSSProperties;
  children?: ReactNode;
}> = ({ rect, capture, style, children }) => {
  const shot = useContext(ShotContext);
  const cap = captures[capture ?? shot.capture];
  return (
    <div
      style={{
        position: "absolute",
        left: rect.x,
        top: rect.y,
        width: rect.w,
        height: rect.h,
        overflow: "hidden",
        transformOrigin: "50% 100%",
        ...style,
      }}
    >
      <Img
        src={staticFile(cap.file)}
        style={{ position: "absolute", left: -rect.x, top: -rect.y, width: cap.width, height: cap.height }}
      />
      {children}
    </div>
  );
};

/**
 * A filled button pressed into its hard shadow: the face moves `depth` px down and
 * right while the spot it left shows the card behind it. `pressed` runs 0→1→0.
 */
export const PressedButton: React.FC<{ face: Rect; pressed: number; depth?: number; behind?: string }> = ({
  face,
  pressed,
  depth = 4,
  behind = color.card,
}) =>
  pressed > 0 ? (
    <>
      <div style={{ position: "absolute", left: face.x, top: face.y, width: face.w, height: face.h, backgroundColor: behind }} />
      <Piece rect={face} style={{ transform: `translate(${pressed * depth}px, ${pressed * depth}px)` }} />
    </>
  ) : null;

/**
 * A yellow highlight ring with an ink edge around a UI element. `progress` 0→1 draws it
 * in: it shrinks onto the element as it fades up. Line widths stay constant on screen.
 */
export const Ring: React.FC<{ rect: Rect; progress: number; pad?: number; round?: number }> = ({
  rect,
  progress,
  pad = 8,
  round = 16,
}) => {
  const scale = useShotScale();
  const line = 6 / scale;
  const edge = 2.5 / scale;
  const grow = (1 - progress) * 14;
  return (
    <div
      style={{
        position: "absolute",
        left: rect.x - pad - grow,
        top: rect.y - pad - grow,
        width: rect.w + 2 * (pad + grow),
        height: rect.h + 2 * (pad + grow),
        borderRadius: round + pad,
        border: `${line}px solid ${color.highlight}`,
        boxShadow: `0 0 0 ${edge}px ${color.ink}, inset 0 0 0 ${edge}px ${color.ink}`,
        opacity: progress,
        boxSizing: "border-box",
        pointerEvents: "none",
      }}
    />
  );
};

/**
 * The pointer: an ink-outlined white arrow with a hard shadow, tip at (x, y) in capture
 * coordinates. `press` 0→1 squeezes it on a click and shows a yellow ripple.
 */
export const Cursor: React.FC<{ x: number; y: number; press?: number; ripple?: number }> = ({
  x,
  y,
  press = 0,
  ripple = 0,
}) => {
  const scale = useShotScale();
  const size = 1 / scale;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${size})`, transformOrigin: "0 0" }}>
      {ripple > 0 && ripple < 1 ? (
        <div
          style={{
            position: "absolute",
            left: -40 * ripple,
            top: -40 * ripple,
            width: 80 * ripple,
            height: 80 * ripple,
            borderRadius: "50%",
            border: `5px solid ${color.highlight}`,
            boxShadow: `0 0 0 2px ${color.ink}`,
            opacity: 1 - ripple,
          }}
        />
      ) : null}
      <svg
        width={44}
        height={54}
        viewBox="0 0 44 54"
        style={{ transform: `scale(${1 - press * 0.14})`, transformOrigin: "0 0", overflow: "visible" }}
      >
        <path d="M5 5 L5 45 L15 35 L22 50 L30 46 L23 31 L37 31 Z" fill={color.ink} transform="translate(4 4)" />
        <path
          d="M5 5 L5 45 L15 35 L22 50 L30 46 L23 31 L37 31 Z"
          fill={color.card}
          stroke={color.ink}
          strokeWidth={3.2}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
