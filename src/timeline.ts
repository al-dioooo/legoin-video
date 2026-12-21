// The demo's timing, mirrored from storyboard/STORYBOARD.md. `pnpm check:timeline`
// compares this table with the storyboard's scene and VO tables.
// Plain data with no imports, so Node scripts can import it directly.

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const DURATION_IN_SECONDS = 115.5;
export const DURATION_IN_FRAMES = DURATION_IN_SECONDS * FPS;

export type SceneType = "mograph" | "hybrid" | "UI-real";

export type Scene = {
  /** Scene number, 1–11. Clip files use it zero-padded: `01.mp3`. */
  readonly id: number;
  readonly slug: string;
  /** Start and length in seconds, on half-second steps, as in the storyboard. */
  readonly start: number;
  readonly duration: number;
  readonly type: SceneType;
  /** Text the scene puts on screen, in the storyboard's order. */
  readonly onScreen: readonly string[];
  /** The VO line exactly as written in the storyboard. */
  readonly vo: string;
  /**
   * Seconds into the scene where the VO's first word lands: 0.5 s, or less where the
   * scene's 0.8 s tail needs it, never under 0.3 s.
   */
  readonly voOffset: number;
  /**
   * Where the burned-in subtitles sit: the bottom band inside the title-safe area, `lift`
   * px higher where the scene needs it, or the top band. Each scene's layout keeps its
   * demonstrated UI and stickers clear of that band.
   */
  readonly subtitles: SubtitlePlacement;
};

export type SubtitlePlacement = { readonly band: "bottom" | "top"; readonly lift?: number };

export const scenes = [
  {
    id: 1,
    slug: "pertanyaan",
    start: 0,
    duration: 9,
    type: "mograph",
    onScreen: ["Mau rakit apa?"],
    vo: "Kepingan LEGO dari banyak set, campur jadi satu. Mau merakit apa, ya? Bingung mulainya dari mana.",
    voOffset: 0.4,
    subtitles: { band: "bottom" },
  },
  {
    id: 2,
    slug: "legoin",
    start: 9,
    duration: 8.5,
    type: "hybrid",
    onScreen: ["Legoin"],
    vo: "Kenalin, Legoin. Cukup satu foto, Legoin mengenali kepinganmu, lalu memberi tiga ide rakitan.",
    voOffset: 0.5,
    subtitles: { band: "bottom" },
  },
  {
    id: 3,
    slug: "foto",
    start: 17.5,
    duration: 8,
    type: "UI-real",
    onScreen: ["1 · Foto"],
    vo: "Masuk dulu ke akunmu. Lalu sebar kepingan di meja polos, saling berjauhan, dan foto dari atas.",
    voOffset: 0.5,
    subtitles: { band: "bottom" },
  },
  {
    id: 4,
    slug: "pindai",
    start: 25.5,
    duration: 9,
    type: "UI-real",
    onScreen: ["Memindai…"],
    vo: "Unggah fotonya, tekan Pindai kepingan. Legoin mencari kepingan, mengenali jenis part, lalu membaca warnanya.",
    voOffset: 0.3,
    subtitles: { band: "bottom" },
  },
  {
    id: 5,
    slug: "deteksi",
    start: 34.5,
    duration: 16.5,
    type: "hybrid",
    onScreen: ["YOLO11n → MobileNetV3 → K-Means", "mAP@50 0,992", "29 kepingan"],
    vo: "Di balik layar ada tiga tahap. YOLO11n menemukan tiap kepingan, MobileNetV3 mengenali jenis part-nya, dan K-Means membaca warnanya. Di foto ini, Legoin menemukan dua puluh sembilan kepingan.",
    voOffset: 0.5,
    subtitles: { band: "bottom" },
  },
  {
    id: 6,
    slug: "inventori",
    start: 51,
    duration: 10.5,
    type: "UI-real",
    onScreen: ["Perlu dicek"],
    vo: "Kepingan yang belum meyakinkan ditandai perlu dicek. Tinggal pilih, perbaiki jenis atau warnanya, dan inventorimu ikut diperbarui.",
    voOffset: 0.3,
    subtitles: { band: "bottom" },
  },
  {
    id: 7,
    slug: "tema",
    start: 61.5,
    duration: 10.5,
    type: "UI-real",
    onScreen: ["3 · Ide"],
    vo: "Mau merakit apa? Pilih temanya: kendaraan, hewan, bangunan, atau kejutan, satu ide dari tiap tema.",
    voOffset: 0.5,
    subtitles: { band: "bottom" },
  },
  {
    id: 8,
    slug: "ide",
    start: 72,
    duration: 13.5,
    type: "hybrid",
    onScreen: ["Dirakit dari kepinganmu", "Dicek BrickLayer"],
    vo: "Claude lalu merakit tiga ide, langsung dari foto dan kepinganmu sendiri. Kartunya muncul satu per satu, dan tiap rakitan dicek BrickLayer: tak ada yang melayang atau bertabrakan.",
    voOffset: 0.5,
    subtitles: { band: "bottom" },
  },
  {
    id: 9,
    slug: "truk",
    start: 85.5,
    duration: 11,
    type: "UI-real",
    onScreen: ["Unduh model 3D (.ldr)"],
    vo: "Kita pilih truk ini. Ada gambar 3D dan enam langkah merakit. Enam belas kepingannya sudah lengkap. Modelnya juga bisa kamu unduh.",
    voOffset: 0.5,
    subtitles: { band: "bottom" },
  },
  {
    id: 10,
    slug: "riwayat",
    start: 96.5,
    duration: 7.5,
    type: "UI-real",
    onScreen: ["Riwayat pindai"],
    vo: "Semua hasil pindai dan idemu tersimpan di akunmu, bisa dibuka dari perangkat mana pun.",
    voOffset: 0.5,
    subtitles: { band: "bottom" },
  },
  {
    id: 11,
    slug: "penutup",
    start: 104,
    duration: 11.5,
    type: "mograph",
    onScreen: [
      "Rakit dari kepingan yang kamu punya.",
      "Kelompok 5 · Visual Komputer Cerdas · SV IPB University",
    ],
    vo: "Legoin. Rakit dari kepingan yang kamu punya. Dibuat oleh Kelompok Lima, Visual Komputer Cerdas, Sekolah Vokasi IPB University.",
    voOffset: 0.5,
    subtitles: { band: "bottom" },
  },
] as const satisfies readonly Scene[];

export type SceneId = (typeof scenes)[number]["id"];

/** Zero-padded scene number used in clip and still file names. */
export const clipName = (id: number) => String(id).padStart(2, "0");

export const sceneFrom = (scene: Scene) => scene.start * FPS;
export const sceneFrames = (scene: Scene) => scene.duration * FPS;

export const getScene = (id: SceneId): Scene => {
  const scene = scenes.find((s) => s.id === id);
  if (!scene) throw new Error(`No scene ${id}`);
  return scene;
};
