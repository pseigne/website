// On a phone, a project's window works like a story: tap the right side to go on and the
// left side to go back. Set SHOTS to a folder to get a picture of every stop.
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";

const url = process.env.PORTFOLIO_URL || "http://127.0.0.1:5173";
const shots = process.env.SHOTS;
const browser = await chromium.launch(
  process.env.PORTFOLIO_BROWSER ? {} : { channel: "chrome", headless: true },
);
const open = async (path, viewport = { width: 390, height: 844 }) => {
  const context = await browser.newContext({
    viewport,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${url}/#${path}`);
  await page.locator(".f-stage").waitFor();
  await page.waitForTimeout(1400);
  const at = () =>
    page.evaluate(() => {
      const sheet = document.querySelector(".w-sheet");
      const stops = [...document.querySelectorAll(".f-snap")];
      const near = (el) => Math.abs(el.offsetTop - sheet.scrollTop) < 3;
      return [stops.findIndex(near), stops.length];
    });
  const tap = (x, y = 0.62) =>
    page.touchscreen.tap(viewport.width * x, viewport.height * y);
  return { page, at, tap, errors, close: () => context.close() };
};

const walk = async (path, name, next) => {
  const { page, at, tap, errors, close } = await open(path);
  const from = page.url();
  const [first, count] = await at();
  assert.equal(first, 0, `${name}: starts at the summary`);
  await tap(0.1);
  assert.deepEqual(await at(), [0, count], `${name}: nothing before it`);
  for (let i = 0; i < count; i++) {
    assert.deepEqual(await at(), [i, count], `${name}: stop ${i}`);
    if (shots) {
      await page.waitForTimeout(1900);
      await page.screenshot({
        path: `${shots}/${name}-${String(i).padStart(2, "0")}.png`,
      });
    }
    if (i < count - 1) await tap(0.9);
  }
  assert.equal(page.url(), from, `${name}: taps stay in the window`);
  await tap(0.1, 0.09);
  assert.equal((await at())[0], count - 2, `${name}: goes back`);
  await tap(0.9);
  const shown = await page.locator(".w-sheet").getAttribute("data-window");
  // The end of one goes on to the next project, from beside anything you can press.
  await tap(0.97, 0.03);
  await page.waitForURL(`**/#${next}`);
  // The address changes first, and the window a moment later.
  await page.waitForFunction(
    (was) => document.querySelector(".w-sheet")?.dataset.window !== was,
    shown,
  );
  await page.waitForTimeout(150);
  assert.equal((await at())[0], 0, `${name}: the next one starts at its start`);
  assert.deepEqual(errors, []);
  await close();
};

try {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`${url}/#/links`);
  const links = page.locator(".w-list li a");
  await links.first().waitFor();
  const paths = await links.evaluateAll((all) =>
    all.map((a) => a.getAttribute("href").slice(1)),
  );
  await context.close();
  assert.equal(paths.length, 13);
  const failed = [];
  const queue = paths.map((path, i) => [path, paths[(i + 1) % paths.length]]);
  await Promise.all(
    [1, 2, 3, 4].map(async () => {
      for (let job; (job = queue.shift());)
        await walk(job[0], job[0].split("/").pop(), job[1]).catch((error) =>
          failed.push(error.message),
        );
    }),
  );
  assert.deepEqual(failed, []);
  console.log("Stories: 13 windows go on, back and to the next one by tapping");
} finally {
  await browser.close();
}
