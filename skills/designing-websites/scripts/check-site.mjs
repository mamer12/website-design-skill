#!/usr/bin/env node
// Looks at a running website the way visitors do, and reports what is broken.
// Usage, from the website's folder:
//   node <skill>/scripts/check-site.mjs http://localhost:3000 [--pages /,/ar] [--stops 6] [--wait 1500] [--ready "<selector>"] [--out .site-check]
// --ready: a CSS selector that matches once a loading screen is gone. Views where it never matches are photographed as they are.
// Needs Playwright in the project (npm i -D playwright) and Google Chrome, or: npx playwright install chromium
// Writes one contact sheet per page and view, plus report.json. Exits with 1 when something failed.
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

const [url, ...rest] = process.argv.slice(2);
if (!url || !/^https?:\/\//.test(url)) {
  console.error("Give the address of a running site, for example http://localhost:3000");
  process.exit(2);
}
const option = (name, fallback) => {
  const at = rest.indexOf(`--${name}`);
  return at < 0 ? fallback : rest[at + 1];
};
const pages = option("pages", "/").split(",");
const stops = Math.max(2, Number(option("stops", "6")));
const wait = Number(option("wait", "1500"));
const ready = option("ready", "");
const out = resolve(option("out", ".site-check"));

let playwright;
try {
  playwright = createRequire(join(process.cwd(), "package.json"))("playwright");
} catch {
  console.error("Playwright is not installed in this folder: npm i -D playwright");
  process.exit(2);
}

const PHONE = { width: 390, height: 844 };
const DESK = { width: 1440, height: 900 };
const GPU = ["--enable-gpu", "--ignore-gpu-blocklist", ...(process.platform === "linux" ? ["--use-angle=gl"] : [])];
/** `whole`: photographed all the way down. The others only have to show that the words survive. */
const VIEWS = [
  { name: "desktop", viewport: DESK, whole: true, pace: true },
  { name: "phone", viewport: PHONE, hasTouch: true, isMobile: true, whole: true },
  { name: "reduced-motion", viewport: DESK, reducedMotion: "reduce", whole: true },
  { name: "no-javascript", viewport: PHONE, javaScriptEnabled: false },
  { name: "no-webgl", viewport: DESK, flat: true },
];

const launch = async (args) => {
  try {
    return await playwright.chromium.launch({ channel: "chrome", args });
  } catch {
    return playwright.chromium.launch({ args });
  }
};

/** What can be read from the page itself. */
const inspect = () => {
  const shown = (element) => element.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true;
  const label = (element) => (element.textContent.trim() || element.getAttribute("aria-label") || element.outerHTML).slice(0, 50);
  const controls = [...document.querySelectorAll("a[href], button, input, select, textarea")].filter(shown);
  return {
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.content ?? "",
    lang: document.documentElement.lang,
    headlines: document.querySelectorAll("h1").length,
    words: document.body.innerText.split(/\s+/).filter(Boolean).length,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    noAlt: [...document.images].filter((image) => !image.hasAttribute("alt")).map((image) => image.currentSrc.slice(-60)),
    unnamed: controls.filter((element) => !element.matches("input, select, textarea") && !element.textContent.trim() && !element.getAttribute("aria-label") && !element.getAttribute("aria-labelledby") && !element.title && !element.querySelector("img[alt]:not([alt='']), svg title")).map(label),
    unlabelled: controls.filter((element) => element.matches("input:not([type=hidden]):not([type=submit]), select, textarea") && !element.labels?.length && !element.getAttribute("aria-label") && !element.getAttribute("aria-labelledby")).map((element) => element.name || element.type),
    small: controls.filter((element) => { const box = element.getBoundingClientRect(); return box.width > 1 && getComputedStyle(element).display !== "inline" && Math.min(box.width, box.height) < 24; }).map(label),
  };
};

/** Past the loading screen, if the site has one. */
async function settle(page, name, wrong) {
  if (ready && name !== "no-javascript") {
    await page.waitForSelector(ready, { state: "attached", timeout: 20000 }).catch(() => { if (name === "desktop" || name === "phone") wrong.push(`nothing matched --ready ${ready} within 20 seconds`); });
  }
  await page.waitForTimeout(wait);
}

/** Turns the wheel for four seconds and times every frame. */
async function paceOf(page) {
  await page.evaluate(() => {
    window.__frames = [];
    let last = performance.now();
    const step = (now) => { window.__frames.push(now - last); last = now; requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
  await page.mouse.move(DESK.width / 2, DESK.height / 2);
  for (const end = Date.now() + 4000; Date.now() < end;) {
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(60);
  }
  return page.evaluate(() => {
    const frames = window.__frames.slice(2).sort((a, b) => a - b);
    return { typical: Math.round(frames[Math.floor(frames.length / 2)]), longest: Math.round(frames.at(-1)), slow: frames.filter((frame) => frame > 100).length };
  });
}

async function photograph(page, view) {
  const shots = [];
  const tall = view.javaScriptEnabled === false ? 0 : await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const count = view.whole && tall > 0 ? stops : 1;
  for (let i = 0; i < count; i += 1) {
    if (i > 0) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), (tall * i) / (count - 1));
      await page.waitForTimeout(wait);
    }
    shots.push(await page.screenshot({ type: "jpeg", quality: 80 }));
  }
  return shots;
}

async function look(browser, path, view) {
  const { name, viewport, whole, pace, flat, ...context } = view;
  const page = await browser.newPage({ viewport, ...context });
  const wrong = [];
  let bytes = 0;
  page.on("pageerror", (error) => wrong.push(`error: ${String(error).slice(0, 200)}`));
  page.on("console", (message) => { if (message.type() === "error") wrong.push(`console: ${message.text().slice(0, 200)}`); });
  page.on("requestfailed", (request) => { if (context.javaScriptEnabled === false && request.resourceType() === "script") return; if (request.failure()?.errorText !== "net::ERR_ABORTED") wrong.push(`failed: ${request.url().slice(0, 150)}`); });
  page.on("response", (response) => { if (response.status() >= 400) wrong.push(`${response.status()}: ${response.url().slice(0, 150)}`); });
  page.on("requestfinished", async (request) => { bytes += (await request.sizes().catch(() => null))?.responseBodySize ?? 0; });
  await page.goto(new URL(path, url).href, { waitUntil: "load", timeout: 30000 });
  await settle(page, name, wrong);
  const found = await page.evaluate(inspect);
  const firstLoad = Math.round(bytes / 1024);
  const shots = await photograph(page, view);
  if (shots.length > 2 && shots.every((shot) => shot.equals(shots[0]))) wrong.push("every picture is the same: is a loading screen still shut, or scrolling blocked? See --ready");
  // the headline has to survive a blur: one line and one button should still stand out
  if (name === "desktop") {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(wait);
    await page.addStyleTag({ content: "html { filter: blur(10px) !important; }" });
    shots.push(await page.screenshot({ type: "jpeg", quality: 70 }));
    await page.reload({ waitUntil: "load" });
    await settle(page, name, wrong);
  }
  const speed = pace ? await paceOf(page) : undefined;
  await page.close();
  return { path, view: name, viewport, found, firstLoad, speed, wrong: [...new Set(wrong)], shots };
}

function judge({ view, found, wrong, speed }, whole) {
  const fail = [...wrong];
  const warn = [];
  if (found.overflow > 1) fail.push(`the page scrolls sideways by ${found.overflow} px`);
  if (found.words < whole * 0.5) fail.push(`only ${found.words} of ${whole} words can be read in this view`);
  if (view === "desktop") {
    if (found.headlines !== 1) fail.push(`${found.headlines} h1 headlines instead of 1`);
    if (!found.lang) fail.push("html has no lang");
    if (!found.title || !found.description) fail.push("the title or description is missing");
    if (found.noAlt.length) fail.push(`pictures without alt: ${found.noAlt.join(", ")}`);
    if (found.unnamed.length) fail.push(`controls without a name: ${found.unnamed.join(" | ")}`);
    if (found.unlabelled.length) fail.push(`fields without a label: ${found.unlabelled.join(", ")}`);
    if (speed.slow > 0) warn.push(`${speed.slow} pauses over 100 ms while scrolling, the longest ${speed.longest} ms`);
  }
  if (view === "phone" && found.small.length) warn.push(`controls under 24 px: ${found.small.slice(0, 8).join(" | ")}`);
  return { fail, warn };
}

async function sheet(browser, { path, view, viewport, shots }) {
  const wide = viewport.width > 600 ? 620 : 260;
  const page = await browser.newPage({ viewport: { width: Math.min(shots.length, viewport.width > 600 ? 3 : 7) * (wide + 8) + 8, height: 400 } });
  await page.setContent(`<body style="margin:8px;display:flex;flex-wrap:wrap;gap:8px;background:#888">${shots.map((shot) => `<img style="width:${wide}px" src="data:image/jpeg;base64,${shot.toString("base64")}">`).join("")}`);
  const file = join(out, `${path.replace(/\W+/g, "-").replace(/^-|-$/g, "") || "home"}-${view}.jpg`);
  await page.screenshot({ path: file, fullPage: true, type: "jpeg", quality: 80 });
  await page.close();
  return file;
}

await mkdir(out, { recursive: true });
const [real, flat] = await Promise.all([launch(GPU), launch(["--disable-3d-apis", "--disable-gpu"])]);
let failed = false;
const report = [];
try {
  for (const path of pages) {
    // the desktop first and alone, so that the other views do not spoil its speed
    const [desk, ...others] = VIEWS;
    const first = await look(real, path, desk);
    const looks = [first, ...await Promise.all(others.map((view) => look(view.flat ? flat : real, path, view)))];
    for (const one of looks) {
      const verdict = judge(one, first.found.words);
      const file = await sheet(real, one);
      failed ||= verdict.fail.length > 0;
      console.log(`${verdict.fail.length ? "FAIL" : "ok  "} ${path} ${one.view}  ${one.firstLoad} KB${one.speed ? `, frame ${one.speed.typical} ms, longest ${one.speed.longest} ms` : ""}  ${file}`);
      verdict.fail.forEach((line) => console.log(`       ${line}`));
      verdict.warn.forEach((line) => console.log(`       note: ${line}`));
      const { shots, ...plain } = one;
      report.push({ ...plain, ...verdict, sheet: file });
    }
  }
} finally {
  await Promise.all([real.close(), flat.close()]);
}
await writeFile(join(out, "report.json"), JSON.stringify(report, null, 2));
console.log("\nThis finds faults, not taste. Open every sheet and look at it before saying the site is finished.");
process.exit(failed ? 1 : 0);
