// The real UI captures in public/captures/, copied unchanged from storyboard/captures/.
// Sizes and every rect below are CSS pixels of the captured page: desktop captures are
// 1920 wide at 2×, phone captures 390 wide at 3×.

export type Rect = { x: number; y: number; w: number; h: number };

export const captures = {
  home: { file: "captures/01-home.png", width: 1920, height: 1080 },
  login: { file: "captures/02-login.png", width: 1920, height: 1080 },
  scanStart: { file: "captures/03-scan-start.png", width: 1920, height: 1080 },
  scanPhoto: { file: "captures/04-scan-photo.png", width: 1920, height: 1080 },
  scanProgress: { file: "captures/05-scan-progress.png", width: 1920, height: 1080 },
  results: { file: "captures/06-results-full.png", width: 1920, height: 2446 },
  ideasTheme: { file: "captures/09-ideas-theme.png", width: 1920, height: 1080 },
  ideasBuilding: { file: "captures/10-ideas-building.png", width: 1920, height: 1080 },
  ideasFirst: { file: "captures/11-ideas-first.png", width: 1920, height: 1080 },
  ideasReady: { file: "captures/12-ideas-ready.png", width: 1920, height: 1080 },
  ideaDetail: { file: "captures/13-idea-detail-full.png", width: 1920, height: 1826 },
  history: { file: "captures/15-history.png", width: 1920, height: 1080 },
  phoneIdea: { file: "captures/m03-phone-idea.png", width: 390, height: 844 },
} as const;

export type CaptureName = keyof typeof captures;

/**
 * Where the scan photo sits in each capture, found by matching the original photo
 * against the capture. 05 shows it cropped by the scanner card.
 */
export const photoIn = {
  scanPhoto: { x: 525, y: 346, w: 485.95, h: 647.93 },
  scanProgress: { x: 420, y: -106, w: 695.75, h: 927.67 },
  results: { x: 442.5, y: 325, w: 626.95, h: 835.93 },
} as const satisfies Partial<Record<CaptureName, Rect>>;

/** UI elements the scenes point at, measured on the captures. */
export const ui = {
  login: {
    masuk: { x: 760, y: 546, w: 400, h: 54 },
  },
  scanStart: {
    tips: [
      { x: 1140, y: 265, w: 382, h: 141 },
      { x: 1140, y: 424, w: 382, h: 141 },
      { x: 1140, y: 582, w: 382, h: 141 },
      { x: 1140, y: 742, w: 382, h: 181 },
    ],
  },
  scanPhoto: {
    /** The button face; its 4 px hard shadow sits below and right. */
    pindai: { x: 418, y: 1020, w: 174, h: 46 },
  },
  scanProgress: {
    stages: [
      { x: 420, y: 892, w: 260, h: 44 },
      { x: 420, y: 934, w: 260, h: 44 },
      { x: 420, y: 976, w: 260, h: 44 },
    ],
  },
  results: {
    nav: { x: 626, y: 26, w: 300, h: 50 },
    badge: { x: 398, y: 204, w: 194, h: 32 },
    panel: { x: 1116, y: 244, w: 406, h: 335 },
    fixForm: { x: 1130, y: 385, w: 380, h: 180 },
    firstTile: { x: 1166, y: 678, w: 178, h: 56 },
    /** The selected piece, Brick 1×2 black at 0,78: its box and the label above it. */
    selected: { x: 976, y: 500, w: 110, h: 94 },
  },
  ideaDetail: {
    render: { x: 1068, y: 220, w: 455, h: 307 },
    download: { x: 1068, y: 540, w: 182, h: 40 },
    /** Centers of the six steps' tick circles. */
    ticks: [582, 690, 798, 894, 990, 1086].map((y) => ({ x: 1010, y })),
    missing: { x: 1068, y: 880, w: 457, h: 210 },
    counts: { x: 1090, y: 945, w: 412, h: 83 },
  },
  ideasTheme: {
    kepingan: { x: 722, y: 28, w: 116, h: 46 },
    ide: { x: 844, y: 28, w: 78, h: 46 },
    cards: [
      { x: 396, y: 220, w: 326, h: 126 },
      { x: 742, y: 220, w: 326, h: 126 },
      { x: 396, y: 364, w: 326, h: 126 },
      { x: 742, y: 364, w: 326, h: 126 },
    ],
  },
  ideas: {
    building: [
      { x: 396, y: 312, w: 361, h: 254 },
      { x: 779, y: 312, w: 360, h: 254 },
      { x: 1161, y: 312, w: 361, h: 254 },
    ],
    first: { x: 396, y: 312, w: 361, h: 478 },
    ready: [
      { x: 396, y: 312, w: 361, h: 534 },
      { x: 779, y: 312, w: 360, h: 534 },
      { x: 1161, y: 312, w: 361, h: 534 },
    ],
  },
  history: {
    cards: [
      { x: 396, y: 382, w: 498, h: 272 },
      { x: 920, y: 382, w: 498, h: 272 },
      { x: 396, y: 679, w: 498, h: 272 },
    ],
  },
} as const;
