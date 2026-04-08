import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const BASE_URL = process.env.AUDIT_URL ?? "http://127.0.0.1:3000";
const OUT_DIR = path.join(process.cwd(), "reports", "headless-audit");
const SCREENSHOT_DIR = path.join(OUT_DIR, "screenshots");

mkdirSync(SCREENSHOT_DIR, { recursive: true });

function clean(input) {
  return (input ?? "").replace(/\s+/g, " ").trim();
}

function slug(input) {
  return clean(input)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

function evaluateState() {
  const section = document.querySelector("main section");
  const headerCounter = document.querySelector("header p.min-w-24")?.textContent ?? "";
  const slideMatch = headerCounter.match(/Slide\s+(\d+)\/(\d+)/i);
  const slideNumber = slideMatch ? Number(slideMatch[1]) : null;
  const totalSlides = slideMatch ? Number(slideMatch[2]) : null;

  if (!section) {
    return {
      key: "NO_SECTION",
      slideNumber,
      totalSlides,
      title: "",
      stateSnippet: "",
      outOfBounds: [{ tag: "section", className: "", text: "No se encontró section", dx: 0, dy: 0 }],
      frameRect: { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 },
    };
  }

  const frameRect = section.getBoundingClientRect();
  const title = (section.querySelector("h2")?.textContent ?? "").trim();
  const stateSnippet = (section.innerText ?? "").replace(/\s+/g, " ").trim().slice(0, 260);

  const outOfBounds = [];
  const candidates = Array.from(section.querySelectorAll("h1,h2,h3,h4,p,li,table,svg,canvas,img,button,blockquote"));
  for (const node of candidates) {
    const el = node;
    const style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) < 0.01) continue;
    if (el.className && String(el.className).includes("absolute")) continue;
    if (el.clientWidth < 2 || el.clientHeight < 2) continue;

    const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
    if (!text && !["img", "svg", "canvas", "table"].includes(el.tagName.toLowerCase())) continue;

    const r = el.getBoundingClientRect();
    const dx = Math.max(0, frameRect.left - r.left, r.right - frameRect.right);
    const dy = Math.max(0, frameRect.top - r.top, r.bottom - frameRect.bottom);
    if (dx > 2 || dy > 2) {
      outOfBounds.push({
        tag: el.tagName.toLowerCase(),
        className: String(el.className || "").slice(0, 90),
        text: text.slice(0, 90),
        dx: Math.round(dx),
        dy: Math.round(dy),
      });
    }
  }

  const key = `${slideNumber ?? "?"}|${title}|${stateSnippet.slice(0, 120)}`;
  return {
    key,
    slideNumber,
    totalSlides,
    title,
    stateSnippet,
    textLength: stateSnippet.length,
    outOfBounds,
    frameRect: {
      left: Math.round(frameRect.left),
      top: Math.round(frameRect.top),
      right: Math.round(frameRect.right),
      bottom: Math.round(frameRect.bottom),
      width: Math.round(frameRect.width),
      height: Math.round(frameRect.height),
    },
  };
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });

await context.addInitScript(() => {
  const persisted = {
    state: {
      dashboardOpen: false,
      visitedDeckIds: [],
      comparator: {
        task: "Docencia",
        priority: "Precisión",
        context: "Hospital",
      },
    },
    version: 0,
  };
  window.localStorage.setItem("presentation-live-state-v1", JSON.stringify(persisted));
});

const page = await context.newPage();
await page.goto(BASE_URL, { waitUntil: "domcontentloaded", timeout: 120000 });
await page.waitForTimeout(2600);

const seen = new Set();
const states = [];
const issues = [];
let safety = 0;

for (let i = 0; i < 300; i += 1) {
  await page.waitForTimeout(650);
  let data = await page.evaluate(evaluateState);
  if ((data.textLength ?? 0) < 60) {
    await page.waitForTimeout(500);
    data = await page.evaluate(evaluateState);
  }

  const safeSlide = String(data.slideNumber ?? "x").padStart(2, "0");
  const keyHash = slug(`${data.title}-${data.stateSnippet.slice(0, 72)}`) || `state-${i}`;

  if (!seen.has(data.key)) {
    safety = 0;
    const file = path.join(SCREENSHOT_DIR, `${String(states.length + 1).padStart(3, "0")}-slide-${safeSlide}-${keyHash}.png`);
    await page.screenshot({ path: file, fullPage: false });

    states.push({
      index: states.length + 1,
      slideNumber: data.slideNumber,
      totalSlides: data.totalSlides,
      title: data.title,
      key: data.key,
      screenshot: file,
      outOfBoundsCount: data.outOfBounds.length,
      frameRect: data.frameRect,
    });

    if (data.outOfBounds.length > 0) {
      issues.push({
        slideNumber: data.slideNumber,
        title: data.title,
        key: data.key,
        frameRect: data.frameRect,
        outOfBounds: data.outOfBounds.slice(0, 20),
        screenshot: file,
      });
    }

    seen.add(data.key);
  } else {
    safety += 1;
    if (safety > 6) break;
  }

  const moved = await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll("header button"));
    const nextButton = buttons.find((button) => button.querySelector("svg.lucide-chevron-right"));
    if (!nextButton || nextButton.disabled) return false;
    nextButton.click();
    return true;
  });

  if (!moved) break;
}

const report = {
  url: BASE_URL,
  generatedAt: new Date().toISOString(),
  viewport: { width: 1920, height: 1080 },
  totalStates: states.length,
  totalIssueStates: issues.length,
  states,
  issues,
};

const reportPath = path.join(OUT_DIR, "report.json");
writeFileSync(reportPath, JSON.stringify(report, null, 2), "utf8");

console.log(`REPORT_PATH=${reportPath}`);
console.log(`TOTAL_STATES=${states.length}`);
console.log(`ISSUE_STATES=${issues.length}`);

await context.close();
await browser.close();
