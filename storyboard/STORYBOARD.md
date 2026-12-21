# Legoin demo video: storyboard

- **Length:** 1:55.5 (115.5 s), 16:9, 1920×1080 at 30 fps, Bahasa Indonesia voiceover. Retimed from 1:30 so the VO fits, first for the `id-ID-ArdiNeural` TTS voice (1:48.5), then for the recorded VO: a scene is at least 0.3 s of lead, the recorded speech at its natural pace (pauses capped at 0.4 s) and 0.8 s of tail, rounded up to the half second, and never shorter than before. Scenes 5, 6, 7, 8, 10 and 11 grew.
- **Status:** phase 2 draft for review. Scenes 8–10 show the live Kendaraan set from the 29-piece scan. Remotion comes later.
- **Contact sheet:** [PDF](contact-sheet.pdf) · [PNG](contact-sheet.png) · [Full-size frames](frames/). From the repo root, run `pnpm install --frozen-lockfile` then `pnpm sheet` with Chrome in the Playwright cache (`pnpm exec playwright install chromium` if needed). This reads the scene table and numbered frames offline, without calling the app or an image model.
- **Captures:** `captures/`, from the real app against a local legoin-api. How to make them again: [`capture/README.md`](capture/README.md).

## Narrative arc

Someone has a pile of loose bricks from many sets and no idea what to build. They open Legoin, log in, spread the bricks on a plain table and take one photo from above. Legoin's three-stage pipeline (YOLO11n finds every piece, MobileNetV3-Large names its part, K-Means in CIELAB reads its color) turns the photo into boxes on the bricks and an inventory, and flags the pieces it isn't sure of so the person can fix them. They pick a theme, and Claude builds three ideas from the scan's own photo and pieces, through tools that refuse any piece the scan didn't find; BrickLayer checks each build, and the ideas click in one by one as they finish. Each idea opens as a booklet page with a rendered 3D picture from LDraw, numbered steps, the parts it uses and what's missing, and a `.ldr` model to download. The scans and their ideas stay in the person's account. The video ends on the tagline and the team credit.

## Scenes

| # | Time | Dur. | Type | Visual | Motion and transition | On-screen text | VO (Bahasa Indonesia) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 0:00–0:09 | 9 s | mograph | A messy pile of loose bricks in real brick colors, seen from above on paper, with a hand-drawn question mark sticker over it | Bricks drop in and click onto the baseplate one by one, then the pile wobbles; the question sticker slaps on with a squash | "Mau rakit apa?" | Kepingan LEGO dari banyak set, campur jadi satu. Mau merakit apa, ya? Bingung mulainya dari mana. |
| 2 | 0:09–0:17.5 | 8.5 s | hybrid | The home page hero (`01-home.png`) in a browser frame, after the Legoin logo assembles | Logo mark clicks in; the pile from scene 1 slides out left as the browser frame slides in; slow push-in on the hero | "Legoin" | Kenalin, Legoin. Cukup satu foto, Legoin mengenali kepinganmu, lalu memberi tiga ide rakitan. |
| 3 | 0:17.5–0:25.5 | 8 s | UI-real | Log-in form (`02-login.png`), then the photo step with its four photo tips (`03-scan-start.png`) | Cursor clicks **Masuk**; page fades; tip cards click in down the right | "1 · Foto" | Masuk dulu ke akunmu. Lalu sebar kepingan di meja polos, saling berjauhan, dan foto dari atas. |
| 4 | 0:25.5–0:34.5 | 9 s | UI-real | The chosen photo with **Pindai kepingan** (`04-scan-photo.png`), then the scanner over the photo with its three stages (`05-scan-progress.png`) | Button press sinks into its shadow; the photo morphs into the scanner; the yellow beam sweeps and lights the studs | "Memindai…" | Unggah fotonya, tekan Pindai kepingan. Legoin mencari kepingan, mengenali jenis part, lalu membaca warnanya. |
| 5 | 0:34.5–0:51 | 16.5 s | hybrid | Results (`06-results.png`): boxes on all 29 pieces and the inventory. A mograph strip below names the three stages; two metric stickers pop beside the photo | Boxes click in one by one while "29 kepingan" rolls up like an odometer; slow zoom on the photo; the stage strip assembles left to right | "YOLO11n → MobileNetV3 → K-Means" · "mAP@50 0,992" · "29 kepingan" | Di balik layar ada tiga tahap. YOLO11n menemukan tiap kepingan, MobileNetV3 mengenali jenis part-nya, dan K-Means membaca warnanya. Di foto ini, Legoin menemukan dua puluh sembilan kepingan. |
| 6 | 0:51–1:01.5 | 10.5 s | UI-real | A selected piece with its confidence and the correction form (`07-results-piece.png`), then the whole inventory (`08-results-inventory.png`) | The selected box lifts and tilts; the panel clicks in; pan down to the inventory tiles | "Perlu dicek" | Kepingan yang belum meyakinkan ditandai perlu dicek. Tinggal pilih, perbaiki jenis atau warnanya, dan inventorimu ikut diperbarui. |
| 7 | 1:01.5–1:12 | 10.5 s | UI-real | Theme picker, "Mau merakit apa?" (`09-ideas-theme.png`) | The step marker slides from 2 to 3; cursor picks **Kendaraan**, which turns yellow | "3 · Ide" | Mau merakit apa? Pilih temanya: kendaraan, hewan, bangunan, atau kejutan, satu ide dari tiap tema. |
| 8 | 1:12–1:25.5 | 13.5 s | hybrid | Three dashed placeholders with pulsing studs (`10-ideas-building.png`), then the first card (`11-ideas-first.png`), then all three (`12-ideas-ready.png`). A small mograph inset: photo + pieces → Claude → BrickLayer check | Placeholders pulse; each card replaces its placeholder with a click-in; the inset draws itself as an ink diagram | "Dirakit dari kepinganmu" · "Dicek BrickLayer" | Claude lalu merakit tiga ide, langsung dari foto dan kepinganmu sendiri. Kartunya muncul satu per satu, dan tiap rakitan dicek BrickLayer: tak ada yang melayang atau bertabrakan. |
| 9 | 1:25.5–1:36.5 | 11 s | UI-real | Truk Box Warna-warni: the rendered truck, steps and parts (`13-idea-detail.png`), then all 16 pieces accounted for (`14-idea-missing.png`); a phone version (`m03-phone-idea.png`) slides in beside it | Push in on the truck; tick off the six steps; slide the phone up from the bottom right | "Unduh model 3D (.ldr)" | Kita pilih truk ini. Ada gambar 3D dan enam langkah merakit. Enam belas kepingannya sudah lengkap. Modelnya juga bisa kamu unduh. |
| 10 | 1:36.5–1:44 | 7.5 s | UI-real | Scan history with the scans and their ideas (`15-history.png`) | Cards click in with a stagger; slow drift up | "Riwayat pindai" | Semua hasil pindai dan idemu tersimpan di akunmu, bisa dibuka dari perangkat mana pun. |
| 11 | 1:44–1:55.5 | 11.5 s | mograph | The Legoin logo and tagline on paper, a marquee tape band, and the team credit | Logo clicks in; tagline words drop in; tape scrolls; hold, then cut to black | "Rakit dari kepingan yang kamu punya." · "Kelompok 5 · Visual Komputer Cerdas · SV IPB University" | Legoin. Rakit dari kepingan yang kamu punya. Dibuat oleh Kelompok Lima, Visual Komputer Cerdas, Sekolah Vokasi IPB University. |

## VO script

Spoken at a relaxed pace, about 1.8 words a second. Numbers are written as they're read.

| # | Time | Line | Words |
| --- | --- | --- | --- |
| 1 | 0:00 | Kepingan LEGO dari banyak set, campur jadi satu. Mau merakit apa, ya? Bingung mulainya dari mana. | 16 |
| 2 | 0:09 | Kenalin, Legoin. Cukup satu foto, Legoin mengenali kepinganmu, lalu memberi tiga ide rakitan. | 13 |
| 3 | 0:17.5 | Masuk dulu ke akunmu. Lalu sebar kepingan di meja polos, saling berjauhan, dan foto dari atas. | 16 |
| 4 | 0:25.5 | Unggah fotonya, tekan Pindai kepingan. Legoin mencari kepingan, mengenali jenis part, lalu membaca warnanya. | 14 |
| 5 | 0:34.5 | Di balik layar ada tiga tahap. YOLO11n menemukan tiap kepingan, MobileNetV3 mengenali jenis part-nya, dan K-Means membaca warnanya. Di foto ini, Legoin menemukan dua puluh sembilan kepingan. | 27 |
| 6 | 0:51 | Kepingan yang belum meyakinkan ditandai perlu dicek. Tinggal pilih, perbaiki jenis atau warnanya, dan inventorimu ikut diperbarui. | 17 |
| 7 | 1:01.5 | Mau merakit apa? Pilih temanya: kendaraan, hewan, bangunan, atau kejutan, satu ide dari tiap tema. | 15 |
| 8 | 1:12 | Claude lalu merakit tiga ide, langsung dari foto dan kepinganmu sendiri. Kartunya muncul satu per satu, dan tiap rakitan dicek BrickLayer: tak ada yang melayang atau bertabrakan. | 27 |
| 9 | 1:25.5 | Kita pilih truk ini. Ada gambar 3D dan enam langkah merakit. Enam belas kepingannya sudah lengkap. Modelnya juga bisa kamu unduh. | 21 |
| 10 | 1:36.5 | Semua hasil pindai dan idemu tersimpan di akunmu, bisa dibuka dari perangkat mana pun. | 14 |
| 11 | 1:44 | Legoin. Rakit dari kepingan yang kamu punya. Dibuat oleh Kelompok Lima, Visual Komputer Cerdas, Sekolah Vokasi IPB University. | 18 |
| | | **Total** | **198** |

Pronunciation: "YOLO11n" as *yolo sebelas en*, "MobileNetV3" as *mobile-net vi tiga*, "K-Means" as *kei-mins*, "3D" as *tri-di*.

### Where the facts come from

- Three stages, YOLO11n, MobileNetV3-Large and K-Means in CIELAB; 13 parts and 10 colors: legoin-api README, legoin-ml README.
- mAP@50 0.992 (count MAE 0.055): legoin-ml README, release v0.1.0's detector test results, unchanged in v0.2.0.
- 29 pieces: the scan of `photos_29_IMG_20201127_001359.jpg`, a real photo from the detector's test split, whose label file has 29 boxes.
- Pieces under 0.6 confidence flagged "perlu dicek": legoin-api README.
- Claude builds three ideas from the scan's photo and pieces, the tools refuse pieces the scan didn't find, BrickLayer checks for collisions, floating pieces and one connected assembly, and cards arrive one by one: ADR-0013, legoin-api README.
- Rendered pictures from the LDraw.org Parts Library and the `.ldr` download: legoin-api README, legoin-web DESIGN.md.
- Scans and ideas follow the account across devices: ADR-0011 and the log-in page copy.
- Team and course: PRD, the app footer.

## Music and SFX

- **Music:** a light, playful track at about 100–110 BPM (plucked synth or marimba, soft kick, hand claps), royalty-free. It starts sparse in scene 1, the full beat drops on the logo in scene 2, it thins under the pipeline explanation in scene 5 so the VO reads clearly, lifts again when the ideas arrive in scene 8, and resolves on the final logo with a short tail.
- **Ducking:** music at about −18 LUFS under the VO, up to about −14 in gaps.

| Scene | SFX |
| --- | --- |
| 1 | Bricks clattering onto a table; one plastic click per brick as it lands; a cartoon "boing" as the question sticker slaps on |
| 2 | A crisp click as the logo snaps together; soft whoosh as the browser frame slides in |
| 3 | UI tap on **Masuk**; three soft clicks as the tip cards land |
| 4 | Button press "thock"; a rising scanner sweep with a light shimmer as the studs light up |
| 5 | Rapid small clicks as the boxes appear; an odometer tick-roll on "29 kepingan"; a pop for each metric sticker |
| 6 | A lift "whip" as the piece is picked; a gentle click as the panel lands |
| 7 | A radio "tick" as **Kendaraan** is chosen; a slide whoosh for the step marker |
| 8 | A low pulsing hum under the placeholders; a bright chime-and-click as each card lands |
| 9 | Page-turn rustle; a soft tick per step |
| 10 | Light stacking clicks for the history cards |
| 11 | A final firm brick snap on the logo; music sting; silence on black |

## Frame prompts (phase 2)

The **1920×1080 PNGs** combine generated illustrations with original screenshot crops. `generate_image` received `aspect_ratio: 16:9` and `image_size: 1536x1024`. The returned art was 3:2. For the wide cut, the paper was extended on scenes 2–3 and cropped vertically elsewhere. The UI was composited directly from the PNGs, not regenerated. The logo follows legoin-web's `LogoMark`. Titles, tags, frames, arrows and rings were added separately.

### Generation record

The exact `subject` for each scene is the following four lines, in order. Omit line 1 for mograph. Use the literal Markdown source of each quoted brief below, without its leading `> `. The Image numbers also specify the ordered `input` array, relative to `captures/`. All inputs were under 35 MiB and sent at original size.

1. The scene's `Image 1: …` line below.
2. `Legoin, ballers-addict print design. Landscape 16:9 safe composition centered vertically, with spare background above and below for the crop from 1536×1024 to 1536×864. Warm #fbf8f1 paper with a delicate grid of tiny #05131d ink stud rings at 9% opacity, flat gouache fills, crisp 3px #05131d outlines, solid offset ink shadows down-right, no blur. Use #f2cd37 yellow and #c91a09 red. No gradients, no branding stamped on studs. Text must be sharp, legible, correctly spelled.`
3. `Final composition brief: ` followed by the scene's quoted brief.
4. `Your layer only (takes precedence over the brief): ` followed by the shared capture instruction below (UI-real and hybrid only), then the scene's **Layer** text. Separate the sentences with a single space.

Shared capture instruction: `These are locked foreground captures, for palette and subject reference only. Render just the illustrated backing layer for this composition. Leave the middle free for exact screenshots. NO screenshot, photo, UI, frame, browser, lettering, tags or words in your layer; those will be overlaid in post from the original PNGs. Restrict decoration to outer 18% side margins.`

Scenes 8 and 9 each used the second illustration generated with the live captures, to leave room for the diagram and enlarge the truck. The other scenes used one successful generation call each. Two initial CLI launches (1 and 2) failed without returning art. Scene 11 returned three variants in one call; the third kept the corner shadows clear of the credit band.

**For every frame that uses a capture:** use the named PNG(s) from `storyboard/captures/` as input images. Keep the real UI pixels and text exactly as they are: don't redraw, retype, translate, restyle or "clean up" anything inside the captured UI. Edits go around and on top of it: framing, crops, callouts, rings and overlays.

**Legoin style**, for mograph frames and overlays, from legoin-web `DESIGN.md` and the tokens it points to (`src/app/tokens.css`, the only file with literal colors):

- Ballers-addict style in LEGO colors: warm paper background **#fbf8f1**, 2.5 px ink outlines in LEGO Black **#05131d**, hard comic shadows of solid ink offset down and right with no blur (3, 4, 5 or 8 px), die-cut stickers a couple of degrees off-axis, marquee tape bands, and a light film grain on marketing surfaces only, never on photos.
- **LEGO Red #c91a09** only for the one main action; **LEGO Yellow #f2cd37** for highlights and stickers, always with ink text on it, never as text.
- A baseplate of faint stud rings, ink at 9% opacity, 24 px apart.
- Type: **Dela Gothic One** for display (one weight, never bold), **DM Sans** for body, **JetBrains Mono** for counts, part ids and small uppercase labels with wide tracking.
- Real bricks use the brick colors: red #c91a09, blue #0055bf, yellow #f2cd37, green #237841, black #05131d, white #ffffff, light gray #a0a5a9, dark gray #6c6e68, orange #fe8a18, brown #582a12.
- The Legoin logo is a yellow 2×2 brick in ink line art inside a scanner frame, with the wordmark in Dela Gothic One. No LEGO logo, and never red and yellow together in the logo.

### Scene 1: mograph

[01-pertanyaan.png](frames/01-pertanyaan.png) · `gpt-image-2-codex` · 1536×1024 · medium · no inputs

**Layer:** Draw the brick pile and the large central yellow question-mark sticker only. Group the bricks into a dynamic heap slightly right of center, top left quiet for headline. Leave 15% clear padding above and below the heap. No letters, headline or type panel: headline will be set separately in Dela Gothic One. Only punctuation is the central question mark.

> 16:9 flat illustration, top-down view. Warm paper background #fbf8f1 with a faint grid of stud rings in ink #05131d at low opacity. In the center, a messy pile of about 25 loose LEGO-style bricks of different sizes (2×4, 2×2, 1×2, 1×4, slopes, plates) in red #c91a09, blue #0055bf, yellow #f2cd37, green #237841, black #05131d, white, light gray #a0a5a9, orange #fe8a18 and brown #582a12, each drawn with a 2.5 px ink outline and a hard ink shadow offset down-right with no blur. Over the pile, a die-cut yellow #f2cd37 sticker tilted −3°, ink outline and hard shadow, with a big ink question mark. Top left, a sticker headline in Dela Gothic One, ink on yellow: "Mau rakit apa?". Light film grain over the paper only. Comic, playful, clean, no gradients, no LEGO logo.

### Scene 2: hybrid

[02-legoin.png](frames/02-legoin.png) · `gpt-image-2-codex` · 1536×1024 · medium

`Image 1: 01-home.png`

**Layer:** A little avalanche of big bright isometric loose yellow, blue, red and green toy bricks spilling in along the extreme LEFT edge, as if swept out of frame. Keep the remaining 80% blank stud paper.

> Input: `01-home.png`. Place the capture, unchanged, inside a minimal light browser window with an ink #05131d 2.5 px outline, rounded 22 px corners and a hard 8 px ink shadow, scaled to about 80% of the frame width and centered slightly right. Behind it, paper #fbf8f1 with faint stud rings. On the left edge, the brick pile from scene 1 sliding out of frame, cut off. Above the window's top-left corner, the Legoin logo (a yellow #f2cd37 2×2 brick in ink line art inside a scanner frame, wordmark "Legoin" in Dela Gothic One) on a white sticker tilted −2°. Keep every pixel and word of the captured page unchanged.

### Scene 3: UI-real

[03-foto.png](frames/03-foto.png) · `gpt-image-2-codex` · 1536×1024 · low

`Image 1: 02-login.png; Image 2: 03-scan-start.png`

**Layer:** At the extreme bottom left, draw a little isometric yellow pocket camera sticker with one big black lens and red shutter button. Top right, graphic ink flash rays beside a yellow four-point glint.

> Inputs: `02-login.png` and `03-scan-start.png`. Split the frame: on the left 45%, `02-login.png` cropped to the log-in card, framed with an ink #05131d 2.5 px outline and a hard 5 px ink shadow, tilted −1°; on the right 55%, `03-scan-start.png` in a browser frame, overlapping the first by a little. Draw a yellow #f2cd37 highlight ring (3 px ink outline around it) on the **Masuk** button in the log-in card, and a small ink arrow from it to the second capture. Top left, a JetBrains Mono uppercase label on a yellow sticker: "1 · FOTO". Paper #fbf8f1 background with stud rings. Keep the UI pixels and text unchanged.

### Scene 4: UI-real

[04-pindai.png](frames/04-pindai.png) · `gpt-image-2-codex` · 1536×1024 · medium

`Image 1: 04-scan-photo.png; Image 2: 05-scan-progress.png`

**Layer:** Draw a broad curving trail of tiny yellow halftone dots like the wake of a scanner sweep from bottom left to upper right. At right edge, an iconic scanner with a yellow toy brick inside four bold viewfinder corners and three short motion strokes.

> Inputs: `04-scan-photo.png` and `05-scan-progress.png`. Main image: `05-scan-progress.png`, zoom-cropped to the scanning card (the photo with lit yellow studs, the heading "Memindai kepinganmu", the three stages and the timer), filling about 75% of the frame in a browser frame with an ink outline and hard shadow. Inset at the bottom left, about 25% wide: `04-scan-photo.png` cropped to the photo and the red **Pindai kepingan** button, with a yellow #f2cd37 ring around the button and an ink arrow to the main image. Add a thin yellow motion streak across the photo to suggest the sweeping beam, outside the UI text. Keep the UI pixels and text unchanged.

### Scene 5: hybrid

[05-deteksi.png](frames/05-deteksi.png) · `gpt-image-2-codex` · 1536×1024 · low

`Image 1: 06-results.png; Image 2: 06-results-full.png`

**Layer:** Left and right edges only: a few scattered small overhead red, blue and yellow block bricks inside loose black tracking corners with dashed ink paths.

> Input: `06-results.png` (`06-results-full.png` if more height is needed). Zoom-crop to the photo with its detection boxes, the "Kepinganmu" sticker, "29 kepingan" and the start of the inventory, filling the upper 75% of the frame in a browser frame with an ink outline and a hard 5 px shadow. Below it, a mograph strip on paper #fbf8f1: three white cards with ink outlines and hard shadows, joined by ink arrows, labelled in Dela Gothic One "YOLO11n", "MobileNetV3", "K-Means", each with a one-word DM Sans caption below: "temukan", "kenali", "warna". Beside the photo, two die-cut stickers tilted ±2°: yellow #f2cd37 "mAP@50 0,992" and white "29 kepingan", both in JetBrains Mono with ink text. Keep the UI pixels and text unchanged.

### Scene 6: UI-real

[06-inventori.png](frames/06-inventori.png) · `gpt-image-2-codex` · 1536×1024 · medium

`Image 1: 07-results-piece.png; Image 2: 08-results-inventory.png`

**Layer:** On the far left, a dark blue studded toy brick under a big yellow-handled magnifying glass, as a single die-cut comic sticker. A few tiny ink sparks. Right empty.

> Inputs: `07-results-piece.png` and `08-results-inventory.png`. Main image: `07-results-piece.png` zoom-cropped to the right half (the "Kepingan terpilih" panel with "Brick 1×2", "Keyakinan 78%", and the "Perbaiki kepingan ini" form), large, in an ink-outlined frame with a hard shadow. Add a yellow #f2cd37 highlight ring around the "Perbaiki kepingan ini" form and a small yellow sticker "Perlu dicek" pointing at the "23 kepingan perlu dicek" badge. Smaller, overlapping at the bottom left: `08-results-inventory.png` cropped to the inventory grid. Paper #fbf8f1 background with stud rings. Keep the UI pixels and text unchanged.

### Scene 7: UI-real

[07-tema.png](frames/07-tema.png) · `gpt-image-2-codex` · 1536×1024 · medium

`Image 1: 09-ideas-theme.png`

**Layer:** At the far left margin, draw one plucky tiny red toy racing car built from rectangular bricks, black wheels, yellow headlight, zooming up-right with ink speed trails. Right edge: two tiny checkered racing flags.

> Input: `09-ideas-theme.png`. Zoom-crop to the "Mau merakit apa?" heading, the four theme cards and the **Lihat ide** button, scaled to fill about 80% of the frame in a browser frame with an ink outline and a hard 5 px shadow. Draw a yellow #f2cd37 ring with an ink outline around the **Kendaraan** card and an ink hand-drawn cursor arrow on it. Top right, a JetBrains Mono label on a yellow sticker: "3 · IDE". Keep the UI pixels and text unchanged.

### Scene 8: hybrid

[08-ide.png](frames/08-ide.png) · `gpt-image-2-codex` · 1536×1024 · low

`Image 1: 10-ideas-building.png; Image 2: 11-ideas-first.png; Image 3: 12-ideas-ready.png`

**Layer:** At top right a die-cut isometric illustration of two colorful toy bricks about to snap together, alignment marks and ink action lines between them. Place both bricks within x=1320–1480 and y=160–420, clear of the later diagram. Left and bottom clear.

> Inputs: `10-ideas-building.png`, `11-ideas-first.png`, `12-ideas-ready.png`. Main image: `12-ideas-ready.png` zoom-cropped to the three idea cards with their rendered builds, filling the upper 70% of the frame in a browser frame. Along the bottom, two small crops side by side as a "before" filmstrip: the three dashed placeholders from `10-ideas-building.png`, then the first card with two placeholders from `11-ideas-first.png`, joined by ink arrows to the main image. Top right, a small mograph diagram on paper #fbf8f1: a photo icon plus a brick icon, an arrow to a white card "Claude", an arrow to a yellow #f2cd37 sticker "Dicek BrickLayer", all ink-outlined with hard shadows. Keep the UI pixels and text unchanged.

### Scene 9: UI-real

[09-truk.png](frames/09-truk.png) · `gpt-image-2-codex` · 1536×1024 · low

The desktop view joins the overlapping detail and missing-parts screenshots at the same scroll position so all six steps fit.

`Image 1: 13-idea-detail.png; Image 2: 14-idea-missing.png; Image 3: m03-phone-idea.png`

**Layer:** On the far left a die-cut toy delivery truck built of blue, red and yellow bricks, two black block wheels, with three ink speed lines behind it. Draw a lively three-quarter view angled upwards. Make it fill the left margin between x=35 and x=220, centered vertically, clear of all edges. Keep the right edge empty.

> Inputs: `13-idea-detail.png`, `14-idea-missing.png`, `m03-phone-idea.png`. Left 65%: `13-idea-detail.png` in a browser frame with an ink outline and hard shadow, zoom-cropped to the title, steps and the rendered build. Draw a yellow #f2cd37 ring around the **Unduh model 3D (.ldr)** button. Right 35%: `m03-phone-idea.png` in a simple black phone frame (rounded, thin bezel, ink outline, hard shadow), overlapping the browser by a stud or two. Small inset at the bottom left: `14-idea-missing.png` cropped to the "Yang masih kurang" card. Paper #fbf8f1 background with stud rings. Keep the UI pixels and text unchanged.

### Scene 10: UI-real

[10-riwayat.png](frames/10-riwayat.png) · `gpt-image-2-codex` · 1536×1024 · medium

`Image 1: 15-history.png`

**Layer:** At extreme right a small chunky yellow open file folder with a pair of illustrated instant photos of red and blue bricks peeking out, ink motion lines. A single dotted looping trail near left margin.

> Input: `15-history.png`. Zoom-crop to the "Riwayat pindai" sticker heading, "3 hasil pindai" and the scan cards, filling about 80% of the frame in a browser frame with an ink outline and a hard 5 px shadow, tilted 1°. Add a yellow #f2cd37 highlight ring around the first scan card and a small white sticker "Tersimpan di akunmu" in DM Sans. Paper #fbf8f1 background with stud rings. Keep the UI pixels and text unchanged.

### Scene 11: mograph

[11-penutup.png](frames/11-penutup.png) · `gpt-image-2-codex` · 1536×1024 · medium · no inputs

**Layer:** Draw the printed background and corner brick arrangements ONLY. Four lively diagonal groups of two or three neatly drawn loose isometric toy bricks in red #c91a09, blue #0055bf, yellow #f2cd37 and green #237841, short ink motion lines. Leave all bricks and hard shadows fully visible, between 15% and 82% height. Entire center must stay clean cream stud paper. No letters or marks or bands: type, tape and logo to be composited separately.

> 16:9 end card. Warm paper background #fbf8f1 with faint ink stud rings and light film grain. Center: the Legoin logo, a yellow #f2cd37 2×2 brick in ink #05131d line art inside a scanner frame, with the wordmark "Legoin" in Dela Gothic One, large. Below it, the tagline in Dela Gothic One, ink: "Rakit dari kepingan yang kamu punya.", with the word "kepingan" on a yellow sticker tilted −2° with an ink outline and hard shadow. Across the bottom, an ink #05131d marquee tape band with white JetBrains Mono uppercase text: "KELOMPOK 5 · VISUAL KOMPUTER CERDAS · SV IPB UNIVERSITY". A few loose bricks in brick colors scattered at the corners, ink-outlined with hard shadows. No LEGO logo; no red together with yellow in the logo.

## Captures

Desktop captures are 3840×2160 (1920×1080 at 2×); phone captures are 1170×2532 (390×844 at 3×). The phone layout reads well at video size, so scenes 5, 8 and 9 can cut to a phone frame (`m01`–`m03`) where a closer look helps.

| File | What it shows |
| --- | --- |
| `01-home.png` | Home hero: "Rakit dari kepingan yang kamu punya.", the sample scan card and the facts (13 parts, 10 colors, 3 ideas) |
| `02-login.png` | The log-in form, filled in with the demo account |
| `03-scan-start.png` | Step 1, the photo step: drop zone, **Ambil foto** / **Pilih foto**, the privacy note and the four photo tips |
| `04-scan-photo.png` | The chosen photo of 29 bricks with **Pindai kepingan** |
| `05-scan-progress.png` | The scanner over the photo, lit studs, "Mencari kepingan" running |
| `06-results.png` | Step 2: boxes on all 29 pieces, "23 kepingan perlu dicek", the selected-piece panel and the inventory |
| `06-results-full.png` | The whole results page, for pans |
| `07-results-piece.png` | The piece the detector is surest of selected: Brick 1×2, black, 78%, with the correction form |
| `08-results-inventory.png` | The full inventory beside the photo, the selected piece's tile in yellow |
| `09-ideas-theme.png` | Step 3: "Mau merakit apa?" with the four themes |
| `10-ideas-building.png` | Three placeholders, "Sedang dirakit dari kepinganmu…" |
| `11-ideas-first.png` | The first idea in, two still building |
| `12-ideas-ready.png` | All three ideas with their rendered builds |
| `13-idea-detail.png` | One idea as a booklet page: title, difficulty, steps, rendered build, `.ldr` download, parts used |
| `13-idea-detail-full.png` | The whole idea page, for pans |
| `14-idea-missing.png` | "Yang masih kurang": 16 needed, 16 owned, 0 missing |
| `15-history.png` | "Riwayat pindai" with three scans and their ideas' titles |
| `m01-phone-results.png` | Phone: results with boxes and labels |
| `m02-phone-ideas.png` | Phone: the ideas list |
| `m03-phone-idea.png` | Phone: an idea with its rendered build |

### Live builds in scenes 8–10

Claude built all three vehicles from the same 29-piece scan. The truck arrived first. All three cards say “Cukup dengan kepinganmu”. The six steps and 16 pieces in scene 9 come from the truck's [full detail page](captures/13-idea-detail-full.png).
