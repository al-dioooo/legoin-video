// Captures the real Legoin UI for the storyboard, from legoin-web running
// against a local legoin-api. See storyboard/capture/README.md.
//
// Two modes:
// - CAPTURE_LIVE=1: logs in, uploads LEGOIN_PHOTO, scans it, asks for ideas
//   and captures every state on the way. Asking for ideas starts a set of
//   Claude builds on the API, which costs real Anthropic spend.
// - SCAN_ID=scn_...: reuses a scan that already keeps its ideas, and captures
//   the screens that don't need a new scan or new ideas. No spend.
// - Both: resumes a live run after its scan, asking that scan for ideas.

import { readFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { chromium } from "playwright";

const HOME = homedir();
const WEB = process.env.LEGOIN_WEB_URL ?? "http://localhost:3137";
const API = process.env.LEGOIN_API_URL ?? "http://localhost:8137/v1";
const LANG = process.env.LEGOIN_LANG ?? "id";
const THEME = process.env.LEGOIN_THEME ?? "vehicles";
const PHOTO =
  process.env.LEGOIN_PHOTO ??
  join(
    HOME,
    "dev/legoin/ml-datasets/lego_yolo/images/test/photos_29_IMG_20201127_001359.jpg",
  );
const CREDENTIALS =
  process.env.LEGOIN_DEMO_ENV ?? join(HOME, "credentials/legoin/demo-video.env");
const LIVE = process.env.CAPTURE_LIVE === "1";
const SCAN_ID = process.env.SCAN_ID;
const OUT = resolve(import.meta.dirname, "../captures");
// How long to wait for a set of ideas, built three at once (ADR-0013).
const IDEAS_TIMEOUT_MS = 6 * 60_000;

if (!LIVE && !SCAN_ID) {
  console.error("Set CAPTURE_LIVE=1 for a new scan, or SCAN_ID to reuse one.");
  process.exit(2);
}
if (/yorhagarden|vercel\.app/.test(WEB + API)) {
  console.error("Captures run against a local stack only.");
  process.exit(2);
}

/** KEY=value lines; the values are never printed. */
function readEnvFile(path) {
  const values = {};
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const match = line.match(/^([A-Z_]+)=(.*)$/);
    if (match) values[match[1]] = match[2];
  }
  return values;
}

/** The newest Chromium in Playwright's cache, so no browser is downloaded. */
function chromiumPath() {
  const cache = join(HOME, ".cache/ms-playwright");
  const dirs = readdirSync(cache)
    .filter((name) => /^chromium-\d+$/.test(name))
    .sort((a, b) => Number(b.split("-")[1]) - Number(a.split("-")[1]));
  for (const dir of dirs) {
    const path = join(cache, dir, "chrome-linux64/chrome");
    if (existsSync(path)) return path;
  }
  throw new Error(`No Chromium in ${cache}`);
}

const { LEGOIN_DEMO_EMAIL: email, LEGOIN_DEMO_PASSWORD: password } =
  readEnvFile(CREDENTIALS);
if (!email || !password) throw new Error(`No demo account in ${CREDENTIALS}`);

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: chromiumPath() });

const desktop = await browser.newContext({
  viewport: { width: 1920, height: 1080 },
  deviceScaleFactor: 2,
  locale: "id-ID",
  timezoneId: "Asia/Jakarta",
});
// A phone, for the device-frame captures.
const phone = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  locale: "id-ID",
  timezoneId: "Asia/Jakarta",
});

const url = (path) => `${WEB}/${LANG}${path}`;
const settle = (page, ms = 1200) => page.waitForTimeout(ms);

async function shot(page, slug, { fullPage = false } = {}) {
  // No hover, pointer glow or text cursor in the captures: the pointer leaves
  // the baseplate, as when a mouse moves off the window.
  await page.mouse.move(0, 0);
  await page.evaluate(() => {
    for (const glow of document.querySelectorAll(".stud-glow")) {
      glow.parentElement?.dispatchEvent(new PointerEvent("pointerleave"));
    }
    document.activeElement?.blur?.();
  });
  await page.waitForTimeout(400);
  const path = join(OUT, `${slug}.png`);
  await page.screenshot({ path, fullPage, animations: "allow" });
  console.log(`captured ${slug}.png`);
}

/** Waits until every image on the page has loaded. */
async function imagesLoaded(page) {
  await page.waitForFunction(() =>
    [...document.images].every((image) => image.complete),
  );
}

async function logIn(page, { capture }) {
  await page.goto(url("/login"));
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Kata sandi").fill(password);
  if (capture) await shot(page, "02-login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.waitForURL((u) => !u.pathname.endsWith("/login"));
}

async function capturePhone(scanId, ideaHref) {
  const page = await phone.newPage();
  await logIn(page, { capture: false });
  await page.goto(url(`/scan/${scanId}`));
  await page.getByRole("heading", { name: "Kepinganmu" }).waitFor();
  await imagesLoaded(page);
  await settle(page, 2500);
  await shot(page, "m01-phone-results");
  await page.goto(url(`/scan/${scanId}/ideas?theme=${THEME}`));
  await page.getByRole("link", { name: /Lihat langkah/ }).first().waitFor();
  await imagesLoaded(page);
  await settle(page, 2000);
  await shot(page, "m02-phone-ideas");
  await page.goto(`${WEB}${ideaHref}`);
  await page.getByRole("heading", { level: 1 }).waitFor();
  await imagesLoaded(page);
  await settle(page, 2000);
  await shot(page, "m03-phone-idea");
  await page.close();
}

const page = await desktop.newPage();

// 01: the home page, before logging in.
await page.goto(url(""));
await imagesLoaded(page);
await settle(page, 2000);
await shot(page, "01-home");

// 02: logging in.
await logIn(page, { capture: LIVE });

let scanId = SCAN_ID;

/** The scan through the API, with the page's session. */
async function readScan(id) {
  const token = await page.evaluate(
    () => JSON.parse(localStorage.getItem("legoin.session.v1")).token,
  );
  const answer = await fetch(`${API}/scans/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!answer.ok) throw new Error(`GET /scans/${id}: ${answer.status}`);
  return answer.json();
}

// Opening ideas for a theme the scan doesn't keep asks for a new set, which
// costs. Reusing a scan never does that.
if (!LIVE) {
  const { ideas } = await readScan(scanId);
  if (ideas?.theme !== THEME || ideas?.locale !== LANG || ideas.building) {
    console.error(`${scanId} keeps no finished ${THEME} ideas in ${LANG}.`);
    process.exit(2);
  }
}

// CAPTURE_LIVE=1 with SCAN_ID resumes a live run after its scan.
if (LIVE && !SCAN_ID) {
  // 03-04: the photo step, then the chosen photo.
  await page.goto(url("/scan"));
  await page.getByRole("button", { name: "Pilih foto" }).waitFor();
  await settle(page, 1500);
  await shot(page, "03-scan-start");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Pilih foto" }).click();
  await (await chooser).setFiles(PHOTO);
  await page.getByRole("button", { name: "Pindai kepingan" }).waitFor();
  await imagesLoaded(page);
  await settle(page, 1200);
  await shot(page, "04-scan-photo");

  // 05: the scanner. A local scan takes about half a second, so the upload's
  // answer is held for a few seconds to catch the real progress screen.
  await page.route("**/v1/scan-jobs", async (route) => {
    await new Promise((done) => setTimeout(done, 4000));
    await route.continue();
  });
  await page.getByRole("button", { name: "Pindai kepingan" }).click();
  const scanning = page.getByRole("heading", { name: "Memindai kepinganmu" });
  await scanning.waitFor();
  // The stages and the photo above them, in view together.
  await scanning.evaluate((heading) =>
    window.scrollBy(0, heading.getBoundingClientRect().bottom + 200 - window.innerHeight),
  );
  await settle(page, 1500);
  await shot(page, "05-scan-progress");
  await page.waitForURL(/\/scan\/scn_[^/]+$/, { timeout: 60_000 });
  await page.unroute("**/v1/scan-jobs");
  scanId = page.url().split("/").pop();
  console.log(`scan ${scanId}`);
}

// 06-08: the pieces found.
await page.goto(url(`/scan/${scanId}`));
await page.getByRole("heading", { name: "Kepinganmu" }).waitFor();
await imagesLoaded(page);
await settle(page, 3000);
await shot(page, "06-results");

// Select the piece the detector is surest of. Boxes follow the scan's order.
const scan = await readScan(scanId);
const confidences = scan.detections.map((detection) => detection.confidence);
const surest = confidences.indexOf(Math.max(...confidences));
await page
  .locator('section[aria-labelledby="results-title"] button.detection-box')
  .nth(surest)
  .click();
await settle(page, 1200);
await shot(page, "07-results-piece");
// The whole inventory, scrolled past the photo, which stays in view.
await page.locator("#inventory-title").evaluate((heading) =>
  window.scrollBy(0, heading.getBoundingClientRect().top - 120),
);
await settle(page, 1500);
await shot(page, "08-results-inventory");
await page.evaluate(() => window.scrollTo(0, 0));
await shot(page, "06-results-full", { fullPage: true });

// 09: the theme picker.
await page.goto(url(`/scan/${scanId}/ideas`));
await page.getByRole("heading", { name: "Mau merakit apa?" }).waitFor();
await settle(page, 1500);
await shot(page, "09-ideas-theme");

if (LIVE) {
  // 10-12: the set being built from the scan, then done.
  // The radio is drawn by its label, which takes the click.
  await page.locator("label", { has: page.getByRole("radio", { name: /Kendaraan/ }) }).click();
  await page.getByRole("button", { name: "Lihat ide" }).click();
  const building = page.getByText("Sedang dirakit dari kepinganmu…");
  await building.first().waitFor({ timeout: 30_000 });
  await settle(page, 2500);
  await shot(page, "10-ideas-building");
  const seeSteps = page.getByRole("link", { name: /Lihat langkah/ });
  await seeSteps.first().waitFor({ timeout: IDEAS_TIMEOUT_MS });
  if ((await building.count()) > 0) {
    await imagesLoaded(page);
    await settle(page, 1500);
    await shot(page, "11-ideas-first");
  }
  await building.first().waitFor({ state: "detached", timeout: IDEAS_TIMEOUT_MS });
  const { ideas } = await readScan(scanId);
  console.log(
    `ideas: ${ideas.items.map((idea) => `${idea.id} ${idea.buildId ?? "text"}`).join(", ")}`,
  );
}

// 12: the set, as the scan keeps it.
await page.goto(url(`/scan/${scanId}/ideas?theme=${THEME}`));
const seeSteps = page.getByRole("link", { name: /Lihat langkah/ });
await seeSteps.first().waitFor({ timeout: 30_000 });
await imagesLoaded(page);
await settle(page, 2500);
await shot(page, "12-ideas-ready");

// 13-14: one idea in full, with its rendered build.
const ideaHref = await seeSteps.first().getAttribute("href");
await page.goto(`${WEB}${ideaHref}`);
await page.getByRole("heading", { level: 1 }).waitFor();
await imagesLoaded(page);
await settle(page, 2500);
await shot(page, "13-idea-detail");
// What's still missing, and the steps beside it.
await page
  .locator("#missing-title")
  .evaluate((heading) => window.scrollBy(0, heading.getBoundingClientRect().top - 240));
await settle(page, 1500);
await shot(page, "14-idea-missing");
await page.evaluate(() => window.scrollTo(0, 0));
await shot(page, "13-idea-detail-full", { fullPage: true });

// 15: the scans the account keeps.
await page.goto(url("/history"));
await page.getByRole("heading", { name: "Riwayat pindai" }).waitFor();
await imagesLoaded(page);
await settle(page, 2500);
await shot(page, "15-history");

await capturePhone(scanId, ideaHref);

await browser.close();
console.log(`done: scan ${scanId}`);
