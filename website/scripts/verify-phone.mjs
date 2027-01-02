// The homepage on a phone: shelves that swipe, windows that open and close in place, and no
// hover of any kind on a touch screen, while a mouse still has it.
import { chromium, devices } from "@playwright/test";
import assert from "node:assert/strict";

const url = process.env.PORTFOLIO_URL || "http://127.0.0.1:5173";
const browser = await chromium.launch(
  process.env.PORTFOLIO_BROWSER ? {} : { channel: "chrome", headless: true },
);

const phone = async (device, colorScheme) => {
  const context = await browser.newContext({
    ...devices[device],
    deviceScaleFactor: 1,
    colorScheme,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(url);
  await page.locator(".ph-row").first().waitFor();
  await page.waitForTimeout(1200);
  assert.equal(await page.locator("dialog[open]").count(), 0, "Doug asks");
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    "Nothing is wider than the screen",
  );

  const cdp = await context.newCDPSession(page);
  const swipe = async (from, by) => {
    const send = (type, ...points) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: points.map(([x, y]) => ({ x, y })),
      });
    await send("touchStart", from);
    for (let i = 1; i <= 8; i++) {
      await send("touchMove", [
        from[0] + (by[0] * i) / 8,
        from[1] + (by[1] * i) / 8,
      ]);
      await page.waitForTimeout(16);
    }
    await send("touchEnd");
    await page.waitForTimeout(700);
  };
  const tile = (id) => page.locator(`.board > .cell[data-tile="${id}"]`);
  const row = (id) =>
    page.locator(`#shelf-${id} .ph-row`).evaluate((el) => el.scrollLeft);
  const center = async (id) => {
    const { x, y, width, height } = await tile(id).boundingBox();
    return [x + width / 2, y + height / 2];
  };

  // Doug's buttons go to their shelf.
  for (const [name, id] of [
    ["Running", "runner"],
    ["Data", "data"],
  ]) {
    await page.evaluate(() => scrollTo(0, 0));
    await tile("intro").getByRole("button", { name, exact: true }).tap();
    await page.waitForTimeout(1000);
    const { y } = await page.locator(`#shelf-${id}`).boundingBox();
    assert(Math.abs(y - 70) < 30, `${name} goes to its shelf: ${y}`);
  }

  // A page that opens for one visitor has their shelf first.
  const first = () => page.locator(".ph-shelf").first().getAttribute("id");
  assert.equal(await first(), "shelf-design", "Shelves stay put under Doug");
  await page.reload();
  await page.locator(".ph-row").first().waitFor();
  await page.waitForTimeout(1200);
  assert.equal(await first(), "shelf-data", "The visitor's shelf is first");
  await page.evaluate(() => scrollTo(0, 250));
  await page.waitForTimeout(300);

  // A swipe over a chart moves the row, and the chart stays as it is.
  const plain = (id) =>
    tile(id).evaluate((el) => el.querySelector(".tile").outerHTML);
  const songs = await plain("songs");
  await swipe(await center("songs"), [-220, 0]);
  const moved = await row("data");
  assert(moved > 200, `The shelf swipes: ${moved}`);
  assert.equal(await plain("songs"), songs, "Swiping does not read the chart");
  // Up and down over a tile scrolls the page.
  const top = await page.evaluate(() => scrollY);
  await swipe(await center("study"), [0, -150]);
  assert((await page.evaluate(() => scrollY)) > top + 60, "The page scrolls");

  // A tap opens the window, and closing it goes back to the same place.
  const before = [await page.evaluate(() => scrollY), await row("data")];
  await page.touchscreen.tap(...(await center("study")));
  await page.locator(".w-dialog").waitFor();
  await page.waitForTimeout(700);
  await page.getByRole("button", { name: "Close", exact: true }).tap();
  await page.locator(".w-dialog").waitFor({ state: "detached" });
  await page.waitForTimeout(500);
  const after = [await page.evaluate(() => scrollY), await row("data")];
  for (const i of [0, 1])
    assert(Math.abs(before[i] - after[i]) < 3, `${before} became ${after}`);

  // No hover: nothing lights up by itself, and no hover style can apply.
  const lit = await page.$$eval("[data-live], [data-follow]", (els) =>
    els.map((el) => el.outerHTML.slice(0, 200)),
  );
  assert.deepEqual(lit, [], "Nothing lights up by itself");
  assert.equal(await page.locator("html.mouse").count(), 0);
  const loose = await page.evaluate(() => {
    const found = [];
    const walk = (rules) => {
      for (const rule of rules) {
        if (
          rule.selectorText
            ?.replaceAll(":where(.mouse *):hover", "")
            .includes(":hover")
        )
          found.push(rule.selectorText);
        if (rule.cssRules) walk(rule.cssRules);
      }
    };
    for (const sheet of document.styleSheets) walk(sheet.cssRules);
    return found;
  });
  assert.deepEqual(loose, [], "Every hover style waits for a mouse");
  // The buttons still do their work.
  const ballot = tile("ballot").getByRole("button", { name: "Both" });
  await ballot.scrollIntoViewIfNeeded();
  await ballot.tap();
  assert.equal(await ballot.getAttribute("aria-pressed"), "true");
  assert.deepEqual(errors, []);
  await context.close();
};

const mouse = async () => {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  await page.addInitScript(() =>
    localStorage.setItem("portfolio-visitor-met", "1"),
  );
  await page.goto(url);
  await page.waitForTimeout(1200);
  const songs = page.locator('.board > .cell[data-tile="songs"]');
  await songs.hover();
  assert.equal(await page.locator("html.mouse").count(), 1);
  assert.equal(await songs.getAttribute("data-live"), "");
  const wide = (name) =>
    page
      .locator(`[data-tile="education"] [data-school="${name}"]`)
      .evaluate((el) => el.getBoundingClientRect().height);
  const was = await wide("uw");
  await page.locator('[data-tile="education"] [data-school="uw"]').hover();
  await page.waitForTimeout(600);
  assert((await wide("uw")) > was + 5, "Hover styles work with a mouse");
  await page.close();
};

try {
  const results = await Promise.allSettled([
    phone("iPhone 14", "light"),
    phone("iPhone SE", "dark"),
    mouse(),
  ]);
  const failed = results.filter((r) => r.status === "rejected");
  if (failed.length)
    throw new Error(failed.map((r) => r.reason.stack).join("\n\n"));
  console.log(
    "Phone: shelves, swipes, windows, no hover on touch, hover with a mouse",
  );
} finally {
  await browser.close();
}
