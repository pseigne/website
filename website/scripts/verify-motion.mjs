// Motion: presses give and spring back, windows leave their tile and go back into it, the
// choice slides, and nothing is left behind. Without motion, all of it still works.
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";

const url = process.env.PORTFOLIO_URL || "http://127.0.0.1:5173";
const browser = await chromium.launch(
  process.env.PORTFOLIO_BROWSER ? {} : { channel: "chrome", headless: true },
);

const open = async (options) => {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ...options,
  });
  await context.addInitScript(() =>
    localStorage.setItem("portfolio-visitor-met", "1"),
  );
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(url);
  await page.waitForTimeout(1300);
  const tile = (id) =>
    page.locator(
      `main.board > .cell[data-tile="${id}"], main .board > .cell[data-tile="${id}"]`,
    );
  const scale = (locator) =>
    locator.evaluate((el) => +getComputedStyle(el).scale || 1);
  const visitor = (name) =>
    page
      .getByRole("group", { name: "Show me" })
      .getByRole("button", { name })
      .evaluate((el) => el.click());
  /** Nothing of a move is left once it is over. */
  const clean = async (what) => {
    await page.waitForTimeout(700);
    assert.equal(
      await page
        .locator(".tile-copy, .slide-thumb, .sliding, [data-away]")
        .count(),
      0,
      `${what}: nothing left behind`,
    );
  };
  return { context, page, tile, scale, visitor, clean, errors };
};

const mouse = async () => {
  const { page, tile, scale, visitor, clean, errors } = await open({});
  const coder = tile("coder").locator(".cell-body");
  const at = await coder.boundingBox();
  await page.mouse.move(at.x + 60, at.y + 90);
  await page.mouse.down();
  await page.waitForTimeout(200);
  const pressed = await scale(coder);
  assert(pressed < 0.985 && pressed > 0.95, `A pressed tile gives: ${pressed}`);
  // Keep the first frame of the window to see where it starts.
  await page.evaluate(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      const made = animate.apply(this, args);
      if (this.matches(".w-sheet") && !window.start) {
        const { x, y, width, height } = this.getBoundingClientRect();
        window.start = [x + width / 2, y + height / 2];
      }
      return made;
    };
  });
  await page.mouse.up();
  await page.locator(".w-dialog").waitFor();
  const [x, y] = await page.evaluate(() => window.start);
  assert(Math.abs(x - at.x - at.width / 2) < 12, "It starts on the tile");
  assert(Math.abs(y - at.y - at.height / 2) < 12, "It starts on the tile");
  await page.waitForTimeout(700);
  const sheet = await page.locator(".w-sheet").boundingBox();
  assert(sheet.width > 900, "And ends up whole");
  // Pressed twice, it closes once.
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await page.locator(".w-dialog").waitFor({ state: "detached" });
  assert(page.url().endsWith("/#/") || page.url().endsWith("/"));
  await clean("close");
  assert.equal(await scale(coder), 1);

  // Back in the browser while it is closing goes back only once.
  await coder.click({ position: { x: 60, y: 90 } });
  await page.waitForTimeout(700);
  await page.keyboard.press("Escape");
  await page.goBack();
  await page.waitForTimeout(600);
  assert(await coder.isVisible(), "Still on the page");
  await clean("back");

  // The choice slides, and every tile ends up in full.
  for (const name of ["Design", "Running", "Data", "Everything"]) {
    await visitor(name);
    await page.waitForTimeout(40);
    assert.equal(await page.locator(".slide-thumb").count(), 1);
    await page.waitForTimeout(150);
  }
  await clean("switching");
  await page.waitForTimeout(600);
  const off = await page.$$eval("main .cell", (cells) =>
    cells
      .filter((cell) => {
        const { opacity, transform } = getComputedStyle(cell);
        return opacity !== "1" || !/^(none|matrix\(1, 0, 0, 1)/.test(transform);
      })
      .map((cell) => cell.dataset.tile),
  );
  assert.deepEqual(off, [], "Every tile settles");
  assert.deepEqual(errors, []);
};

const phone = async () => {
  const { page, tile, visitor, clean, errors } = await open({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await visitor("Design");
  await page.waitForTimeout(60);
  const moving = await page.$$eval(
    ".cell",
    (cells) => cells.filter((cell) => cell.getAnimations().length).length,
  );
  assert(moving > 1, "Tiles move on a phone too");
  await clean("phone switch");
  const ids = await page.$$eval("main .cell", (cells) =>
    cells.map((cell) => cell.dataset.tile),
  );
  assert(ids.every(Boolean), "The tiles that left are gone");
  await tile("coder").tap({ position: { x: 60, y: 60 } });
  await page.locator(".w-dialog").waitFor();
  await page.waitForTimeout(700);
  await page.getByRole("button", { name: "Close", exact: true }).tap();
  await page.locator(".w-dialog").waitFor({ state: "detached" });
  await clean("phone close");
  assert.deepEqual(errors, []);
};

const none = async () => {
  const { page, tile, visitor, errors } = await open({
    reducedMotion: "reduce",
  });
  await tile("coder").click({ position: { x: 60, y: 90 } });
  await page.locator(".w-dialog").waitFor();
  assert.equal(
    await page.locator(".w-sheet").evaluate((el) => el.getAnimations().length),
    0,
  );
  await page.keyboard.press("Escape");
  await page.locator(".w-dialog").waitFor({ state: "detached" });
  await visitor("Design");
  await page.waitForTimeout(60);
  assert.equal(await page.locator(".slide-thumb").count(), 0);
  assert.deepEqual(errors, []);
};

try {
  const results = await Promise.allSettled([mouse(), phone(), none()]);
  const failed = results.filter((r) => r.status === "rejected");
  if (failed.length)
    throw new Error(failed.map((r) => r.reason.stack).join("\n\n"));
  console.log(
    "Motion: presses, windows out of and into their tiles, switching, phones, no motion",
  );
} finally {
  await browser.close();
}
