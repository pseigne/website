// On a phone, a project's window works like a story: tap the right side to go on and the
// left side to go back. Set SHOTS to a folder to get a picture of every stop.
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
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
      const { stop, stops } = document.querySelector(".f-stage").dataset;
      return [+stop, +stops];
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
  // The conclusion's links can be pressed until it starts to leave.
  await page.waitForFunction(() => {
    const end = document.querySelector(".f-conclusion");
    return !end || getComputedStyle(end).pointerEvents === "none";
  });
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

  // A tap starts softly and lands softly, and a second one doesn't make it jump.
  {
    const { page, at, tap, close } = await open("/projects/coder-cards");
    await page.evaluate(() => {
      const stage = document.querySelector(".f-stage");
      const words = stage.querySelector(".f-words").lastElementChild;
      window.path = [];
      const look = (time) => {
        const y = new DOMMatrix(getComputedStyle(words).transform).f;
        window.path.push([time, -y / 130]);
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    await tap(0.9);
    await page.waitForTimeout(140);
    await tap(0.9);
    await page.waitForTimeout(1500);
    assert.equal((await at())[0], 2);
    const path = (await page.evaluate(() => window.path)).filter(
      ([, y], i, all) => i && y !== all[i - 1][1],
    );
    const steps = path.slice(1).map(([, y], i) => y - path[i][1]);
    assert.ok(path.length > 30, `It moves for a while: ${path.length} frames`);
    assert.ok(Math.min(...steps) > -0.001, "It never goes backwards");
    assert.ok(steps[0] < 0.05, `It starts softly: ${steps[0]}`);
    assert.ok(steps.at(-1) < 0.01, `It lands softly: ${steps.at(-1)}`);

    // A swipe follows the finger, and a short one goes back to where it was.
    const touch = await page.context().newCDPSession(page);
    const swipe = async (dx, dy, hold = 0) => {
      const send = (type, k) =>
        touch.send("Input.dispatchTouchEvent", {
          type,
          touchPoints:
            type === "touchEnd" ? [] : [{ x: 200 + dx * k, y: 450 + dy * k }],
        });
      await send("touchStart", 0);
      for (let i = 1; i <= 8; i++) {
        await send("touchMove", i / 8);
        await page.waitForTimeout(16);
      }
      await page.waitForTimeout(hold);
      await send("touchEnd");
      await page.waitForTimeout(900);
    };
    await swipe(-200, 0);
    assert.equal((await at())[0], 3, "Swiping left goes on");
    await swipe(-170, 40);
    assert.equal((await at())[0], 4, "In a bit of an arc, too");
    await swipe(200, 0);
    assert.equal((await at())[0], 3, "Swiping right goes back");
    await swipe(-50, 0, 200);
    assert.equal((await at())[0], 3, "A short one stays");
    await swipe(0, -240);
    assert.equal((await at())[0], 3, "Up does nothing");
    // The window is a sheet: a short pull down springs back.
    const sheetTop = () =>
      page.evaluate(
        () => document.querySelector(".w-dialog").getBoundingClientRect().top,
      );
    const rest = await sheetTop();
    assert.ok(rest > 10 && rest < 40, `The page shows above it: ${rest}`);
    await swipe(0, 90, 200);
    assert.equal(await sheetTop(), rest, "A short pull springs back");
    assert.equal((await at())[0], 3, "And stays at its place");
    const top = await page.evaluate(
      () => document.querySelector(".w-sheet").scrollTop,
    );
    assert.equal(top, 0, "Nothing scrolls on a phone");
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(700);
    assert.ok(
      await page.evaluate(
        () => document.querySelector(".w-sheet").scrollTop > 300,
      ),
      "On its side it scrolls, from the same place",
    );
    await close();
  }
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

  // Every kind of window goes away when it is pulled down, and leaves the page as it was.
  {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.addInitScript(() => {
      localStorage["portfolio-visitor-met"] = "1";
    });
    const touch = await context.newCDPSession(page);
    const pull = async (x, y, by, flick) => {
      const send = (type, at) =>
        touch.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: at === undefined ? [] : [{ x, y: at }],
        });
      await send("touchStart", y);
      for (let i = 1; i <= 8; i++) {
        await send("touchMove", y + (by * i) / 8);
        if (!flick) await page.waitForTimeout(20);
      }
      if (!flick) await page.waitForTimeout(150);
      await send("touchEnd");
    };
    for (const [path, name] of [
      ["/projects/coder-cards", "story"],
      ["/photo", "photo"],
      ["/about", "about"],
      ["/resume", "resume"],
    ])
      for (const flick of [true, false]) {
        await page.goto(`${url}/#/`);
        await page.locator('main [data-tile="photo"]').waitFor();
        await page.evaluate(() => scrollTo(0, 500));
        const was = await page.evaluate(() => scrollY);
        await page.evaluate((to) => {
          location.hash = to;
        }, `#${path}`);
        await page.locator("dialog").waitFor();
        // A heavy window takes a moment to start, and a slow frame makes a slow flick.
        await page.waitForTimeout(1500);
        const top = await page.evaluate(
          () => document.querySelector("dialog").getBoundingClientRect().top,
        );
        await pull(190, top + 60, flick ? 220 : 420, flick);
        await page
          .waitForFunction(() => !document.querySelector("dialog"), null, {
            timeout: 3000,
          })
          .catch(() => assert.fail(`${name}, ${flick}: it did not close`));
        assert.equal(await page.evaluate(() => scrollY), was, name);
      }
    await context.close();
  }

  // The photo tile opens the photo, and pressing it shows the other one.
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    const context = await browser.newContext({
      viewport,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    await page.addInitScript(() => {
      localStorage["portfolio-visitor-met"] = "1";
    });
    await page.goto(`${url}/#/`);
    await page.locator('main [data-tile="photo"] .photo-open').click();
    const title = page.locator("#photo-title");
    assert.equal(await title.textContent(), "Me and my coaches");
    const audit = await new AxeBuilder({ page })
      .include(".p-dialog")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    assert.deepEqual(
      audit.violations.map((v) => v.id),
      [],
    );
    assert.ok(
      await page
        .locator(".p-sheet")
        .evaluate(
          (el) =>
            el.scrollHeight <= el.clientHeight + 1 &&
            el.getBoundingClientRect().bottom <= innerHeight,
        ),
      "The photo and its words fit",
    );
    await page.locator(".p-photo").click();
    assert.equal(await title.textContent(), "Bucky joined us");
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("dialog"));
    assert.match(page.url(), /#\/$/);
    await context.close();
  }
  console.log("Stories: 13 windows go on, back and to the next one by tapping");
} finally {
  await browser.close();
}
