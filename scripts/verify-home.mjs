/*
 * Checks the home page in a real browser (the installed Microsoft Edge).
 * Start `npm run dev` first, then:  node scripts/verify-home.mjs [origin]
 * Writes screenshots and results.json to design/homepage.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright-core";

const origin = process.argv[2] ?? "http://localhost:3000";
const out = "design/homepage";
const VIEWPORTS = [
  [360, 740],
  [390, 844],
  [768, 1024],
  [1280, 720],
  [1440, 900],
];
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: "msedge" });
const results = { viewports: {} };
const problems = [];

async function open(options, path = "/") {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (!["error", "warning"].includes(message.type())) return;
    const text = message.text();
    if (/Largest Contentful Paint/.test(text)) return; // Raised by scripted scrolling, not by load.
    problems.push(`${message.type()}: ${text.slice(0, 200)}`);
  });
  await page.goto(origin + path, { waitUntil: "networkidle" });
  await page.waitForSelector("[data-ready]", { state: "attached" });
  await page.addStyleTag({ content: "nextjs-portal { display: none !important }" });
  return { context, page };
}

/** Scrolls through the whole page slowly, so that every reveal and the thread run. */
async function scrollThrough(page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = await page.evaluate(() => Math.round(innerHeight * 0.45));
  for (let y = 0; y <= height; y += step) {
    await page.evaluate((top) => scrollTo(0, top), y);
    await page.waitForTimeout(140);
  }
  await page.waitForTimeout(2600); // The slowest drawing takes about two seconds.
}

const luminance = (hex) => {
  const channel = (i) => {
    const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(1) + 0.0722 * channel(2);
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return +((hi + 0.05) / (lo + 0.05)).toFixed(2);
};

/* ---- Each approved width: overflow, hero alignment, screenshots ---- */
for (const [width, height] of VIEWPORTS) {
  const { context, page } = await open({ viewport: { width, height } });
  await page.waitForTimeout(1300); // Past the delay before the introduction starts.
  await page.evaluate(() => window.heroStage.pause());

  const sweep = await page.evaluate(() => {
    const lab = window.heroStage;
    const frames = [];
    for (let i = 0; i <= 900; i++) {
      lab.seek(Math.min(i / 900, 0.999)); // Not 1: reaching the end marks the intro as seen.
      frames.push(lab.inspect());
    }
    const writing = frames.filter((f) => f.error !== null);
    return {
      writingSamples: writing.length,
      maxErrorPx: Math.max(...writing.map((f) => f.error)),
      duration: lab.duration(),
    };
  });

  for (const [name, progress] of [["start", 0], ["writing", 0.72]]) {
    await page.evaluate((p) => window.heroStage.seek(p), progress);
    await page.screenshot({ path: `${out}/hero-${width}-${name}.png` });
  }
  await page.getByRole("button", { name: "Skip intro" }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/hero-${width}-finished.png` });

  await scrollThrough(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  if (width === 1440 || width === 390 || width === 768) {
    // A full-page capture paints beyond the screen, where the browser skips the chapters (content-visibility):
    // show them for the picture only.
    const show = await page.addStyleTag({ content: "section[data-chapter]{content-visibility:visible!important}" });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${out}/fullpage-${width}.jpg`, fullPage: true, type: "jpeg", quality: 80 });
    await show.evaluate((node) => node.remove());
  }
  const clipped = await page.evaluate(() => {
    // Anything that sticks out of the viewport sideways, ignoring the skip link while hidden.
    const limit = document.documentElement.clientWidth;
    return [...document.querySelectorAll("main *")]
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return r.width > 0 && (r.right > limit + 0.5 || r.left < -0.5);
      })
      .map((e) => `${e.tagName}.${String(e.className?.baseVal ?? e.className).slice(0, 40)}`)
      .slice(0, 5);
  });

  results.viewports[width] = {
    heroDurationSeconds: +sweep.duration.toFixed(2),
    heroWritingSamples: sweep.writingSamples,
    heroMaxNibErrorPx: +sweep.maxErrorPx.toFixed(3),
    horizontalOverflowPx: overflow,
    elementsOutsideViewport: clipped,
    pageHeightPx: pageHeight,
  };
  console.log(width, results.viewports[width]);
  await context.close();
}

/* ---- Content, links and semantics (desktop) ---- */
{
  const { context, page } = await open({ viewport: { width: 1280, height: 720 } });
  const facts = await page.evaluate(() => {
    const text = (e) => e.textContent.replace(/\s+/g, " ").trim();
    const links = [...document.querySelectorAll("a[href]")].map((a) => ({
      href: a.getAttribute("href"),
      text: text(a),
      blank: a.target === "_blank",
      safe: (a.rel || "").includes("noopener"),
    }));
    const images = [...document.querySelectorAll("img")].map((img) => ({
      src: img.getAttribute("src")?.slice(0, 60),
      alt: img.getAttribute("alt"),
      decorative: !!img.closest("[aria-hidden='true']"),
    }));
    return {
      h1: [...document.querySelectorAll("h1")].map(text),
      h2: [...document.querySelectorAll("h2")].map(text),
      h3Count: document.querySelectorAll("h3").length,
      landmarks: { main: document.querySelectorAll("main").length, nav: document.querySelectorAll("nav").length, sections: document.querySelectorAll("main section[aria-labelledby], main section[aria-label]").length },
      links,
      images,
      filmTitles: [...document.querySelectorAll("#films h3")].map(text),
      labTitles: [...document.querySelectorAll("#lab h3")].map(text),
      journeyEntries: document.querySelectorAll("#journey li").length,
    };
  });

  const internal = [...new Set(facts.links.map((l) => l.href).filter((h) => h.startsWith("/") && !h.startsWith("//")).map((h) => h.split("#")[0] || "/"))];
  const statuses = {};
  for (const href of internal) statuses[href] = (await fetch(origin + href)).status;
  const pdf = facts.links.find((l) => l.href.endsWith(".pdf"));
  const pdfResponse = pdf && (await fetch(origin + pdf.href, { method: "HEAD" }));
  const external = facts.links.filter((l) => l.href.startsWith("http"));
  const missingAlt = facts.images.filter((i) => !i.decorative && !(i.alt && i.alt.trim()));

  results.content = {
    h1: facts.h1,
    h2: facts.h2,
    h3Count: facts.h3Count,
    landmarks: facts.landmarks,
    filmTitles: facts.filmTitles,
    labTitles: facts.labTitles,
    journeyEntries: facts.journeyEntries,
    internalLinkStatuses: statuses,
    writingLinks: facts.links.filter((l) => l.href.startsWith("/writings/")).length,
    pdf: pdf ? { href: pdf.href, status: pdfResponse.status, bytes: Number(pdfResponse.headers.get("content-length")) } : null,
    externalLinks: external.length,
    externalLinksMissingNoopener: external.filter((l) => !l.safe || !l.blank).map((l) => l.href),
    imagesMissingAlt: missingAlt,
    contentImages: facts.images.length,
  };
  console.log(results.content);
  await context.close();
}

/* ---- Contrast of the text colours on the paper ---- */
results.contrast = {
  inkOnPaper: contrast("#1b2560", "#f6f2e9"),
  bodyOnPaper: contrast("#16161a", "#f6f2e9"),
  secondaryOnPaper: contrast("#6c675d", "#f6f2e9"),
  waxOnPaper: contrast("#782b36", "#f6f2e9"),
  waxOnNotebookPage: contrast("#782b36", "#fbf8f0"),
  inkOnNotebookPage: contrast("#1b2560", "#fbf8f0"),
  paperOnInkButton: contrast("#f6f2e9", "#1b2560"),
  note: "Gold is decorative only and is never used for text.",
};

/* ---- The introduction: plays once per session, skippable, not replayed on navigation ---- */
{
  const { context, page } = await open({ viewport: { width: 1280, height: 720 } });
  await page.waitForTimeout(1400);
  const playing = await page.evaluate(() => window.heroStage.inspect().ink);
  await page.waitForTimeout(2500);
  const later = await page.evaluate(() => window.heroStage.inspect().ink);
  const skipVisible = await page.getByRole("button", { name: "Skip intro" }).isVisible();
  await page.getByRole("button", { name: "Skip intro" }).click();
  await page.waitForTimeout(400);
  const afterSkip = await page.evaluate(() => window.heroStage.inspect());
  const replayShown = await page.getByRole("button", { name: "Replay intro" }).isVisible();
  // Navigate away and back with the site's own links (no full reload).
  await page.getByRole("link", { name: "About", exact: true }).first().click();
  await page.waitForURL("**/about");
  await page.getByRole("link", { name: "Home", exact: true }).first().click();
  await page.waitForURL(origin + "/");
  await page.waitForSelector("[data-ready]", { state: "attached" });
  await page.waitForTimeout(1500);
  const afterReturn = await page.evaluate(() => window.heroStage.inspect());
  results.introduction = {
    wroteInkWhilePlaying: later > playing && playing >= 0,
    skipVisibleWhilePlaying: skipVisible,
    inkAfterSkip: Math.round(afterSkip.ink),
    replayButtonAfterSkip: replayShown,
    inkWhenReturningByNavigation: Math.round(afterReturn.ink),
    skipHiddenOnReturn: !(await page.getByRole("button", { name: "Skip intro" }).isVisible().catch(() => false)),
    replaysOnReturn: afterReturn.ink < 1000,
  };
  // A new session plays it again.
  const fresh = await context.browser().newContext({ viewport: { width: 1280, height: 720 } });
  const second = await fresh.newPage();
  await second.goto(origin + "/", { waitUntil: "networkidle" });
  await second.waitForSelector("[data-ready]", { state: "attached" });
  results.introduction.newSessionOffersSkip = await second.getByRole("button", { name: "Skip intro" }).isVisible();
  await fresh.close();
  console.log(results.introduction);
  await context.close();
}

/* ---- Keyboard: where Tab goes first, and whether focus is visible ---- */
{
  const { context, page } = await open({ viewport: { width: 1280, height: 720 } });
  const order = [];
  for (let i = 0; i < 16; i++) {
    await page.keyboard.press("Tab");
    order.push(
      await page.evaluate(() => {
        const e = document.activeElement;
        const style = getComputedStyle(e);
        return {
          label: (e.getAttribute("aria-label") || e.textContent || e.tagName).replace(/\s+/g, " ").trim().slice(0, 34),
          outline: style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2,
        };
      }),
    );
  }
  results.keyboard = { firstSixteenStops: order.map((o) => o.label), everyStopShowsFocus: order.every((o) => o.outline) };
  console.log(results.keyboard);
  await context.close();
}

/* ---- Thread and strip: the same scroll position gives the same picture, either direction ---- */
{
  const { context, page } = await open({ viewport: { width: 1280, height: 720 } });
  await page.getByRole("button", { name: "Skip intro" }).click();
  const state = () =>
    page.evaluate(() => {
      const path = document.querySelector('svg[class*="-z-10"] path');
      return { offset: +parseFloat(path.style.strokeDashoffset).toFixed(2), length: +parseFloat(path.style.strokeDasharray).toFixed(1) };
    });
  const goto = async (y) => {
    const now = await page.evaluate(() => scrollY);
    const step = y > now ? 120 : -120;
    for (let at = now; step > 0 ? at < y : at > y; at += step) {
      await page.evaluate((t) => scrollTo(0, t), at);
      await page.waitForTimeout(16);
    }
    await page.evaluate((t) => scrollTo(0, t), y);
    await page.waitForTimeout(350);
  };
  const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const marks = [0.15, 0.4, 0.65, 0.9].map((f) => Math.round(f * total));
  const down = [];
  for (const y of marks) {
    await goto(y);
    down.push(await state());
  }
  await goto(total);
  const bottom = await state();
  const up = [];
  for (const y of [...marks].reverse()) {
    await goto(y);
    up.push(await state());
  }
  await goto(0);
  const top = await state();
  results.thread = {
    pathLengthPx: down[0].length,
    drawnAtTop: +(1 - top.offset / top.length).toFixed(3),
    drawnAtBottom: +(1 - bottom.offset / bottom.length).toFixed(3),
    offsetsGoingDown: down.map((s) => s.offset),
    offsetsGoingUp: up.reverse().map((s) => s.offset),
    sameBothWays: down.every((s, i) => Math.abs(s.offset - up[i].offset) < 20), // Within 0.2% of the line: it is rebuilt once, when the page settles.
  };
  console.log(results.thread);
  await context.close();
}

/* ---- Resize: the thread is rebuilt for the new width ---- */
{
  const { context, page } = await open({ viewport: { width: 1280, height: 720 } });
  await page.getByRole("button", { name: "Skip intro" }).click();
  const read = () =>
    page.evaluate(() => {
      const path = document.querySelector('svg[class*="-z-10"] path');
      return { d: path.getAttribute("d").slice(0, 60), length: +parseFloat(path.style.strokeDasharray).toFixed(0), overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
  const before = await read();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(700);
  const narrow = await read();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(700);
  const wide = await read();
  results.resize = { at1280: before.length, at390: narrow.length, at1440: wide.length, rebuilt: new Set([before.length, narrow.length, wide.length]).size === 3, overflow: [before.overflow, narrow.overflow, wide.overflow] };
  console.log(results.resize);
  await context.close();
}

/* ---- Reduced motion: finished writing, complete thread, nothing hidden or moving ---- */
{
  const { context, page } = await open({ viewport: { width: 1280, height: 720 }, reducedMotion: "reduce" });
  await page.waitForTimeout(1500);
  const hero = await page.evaluate(() => window.heroStage.inspect());
  const skip = await page.getByRole("button", { name: "Skip intro" }).count();
  const replay = await page.getByRole("button", { name: "Replay intro" }).count();
  await page.evaluate(() => scrollTo(0, 3000));
  await page.waitForTimeout(500);
  const probe = await page.evaluate(() => {
    const path = document.querySelector('svg[class*="-z-10"] path');
    const hidden = [...document.querySelectorAll("main h2, main h3, main li, main figure")].filter((e) => getComputedStyle(e).opacity !== "1");
    const clipped = [...document.querySelectorAll("[data-frame]")].filter((e) => getComputedStyle(e).clipPath !== "none");
    return {
      threadComplete: parseFloat(path.style.strokeDashoffset) === 0,
      threadVisible: path.style.visibility !== "hidden",
      elementsNotFullyOpaque: hidden.length,
      framesStillClipped: clipped.length,
      cssAnimations: document.getAnimations().filter((a) => a.effect?.target?.closest?.("main")).length,
    };
  });
  results.reducedMotion = { heroShowsFinishedWriting: hero.ink > 1000, noSkipButton: skip === 0, noReplayButton: replay === 0, ...probe };
  await page.screenshot({ path: `${out}/reduced-motion.png` });
  console.log(results.reducedMotion);
  await context.close();
}

/* ---- Without JavaScript: all the content is there ---- */
{
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();
  await page.goto(origin + "/", { waitUntil: "load" });
  const probe = await page.evaluate(() => {
    // textContent, not innerText: chapters that are not on screen are skipped by the browser and innerText leaves them out.
    const text = document.body.textContent;
    const must = ["Hi, I'm Ajitesh", "A storyteller", "THE CREATIVE PERSONALITY", "A storyteller in frames and words.", "The Storyteller", "From Ink to Frames", "The Man Who Believed", "Chai Ki Tapri", "Stories in Words", "Rockstar", "Ek Shayar", "My Creative Process", "Observe", "Create", "The Creative Lab", "Dracula in 27", "The Journey", "Let’s create something together.", "ac.ajiteshchanna@gmail.com"];
    const faded = [...document.querySelectorAll("main h2, main h3, main figure, main li")].filter((e) => getComputedStyle(e).opacity !== "1" || getComputedStyle(e).visibility === "hidden");
    return { missing: must.filter((t) => !text.toLowerCase().includes(t.toLowerCase())), hiddenElements: faded.length, links: document.querySelectorAll("main a[href]").length };
  });
  probe.skipOrReplayButtons = await page.getByRole("button", { name: /intro/i }).count();
  probe.heroWordsVisible = await page.evaluate(() => {
    const p = [...document.querySelectorAll(".hero-fallback p")].find((e) => e.offsetParent !== null);
    return !!p && p.getBoundingClientRect().width > 100;
  });
  results.withoutJavaScript = probe;
  await page.screenshot({ path: `${out}/no-javascript-top.png` });
  console.log(probe);
  await context.close();
}

results.consoleProblems = problems;
await browser.close();
writeFileSync(`${out}/results.json`, JSON.stringify(results, null, 2));
console.log("problems:", problems);
