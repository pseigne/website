// All projects: the list beside a window, how it moves between windows, and its old addresses.
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
const url = process.env.PORTFOLIO_URL || "http://127.0.0.1:5173";
const browser = await chromium.launch(
  process.env.PORTFOLIO_BROWSER ? {} : { channel: "chrome" },
);
const COUNT = 13;

async function check([width, height, colorScheme]) {
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme,
    reducedMotion: "reduce",
  });
  await context.addInitScript(() => {
    localStorage["portfolio-visitor-met"] = "1";
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const small = width < 900;
  const list = page.locator(".w-list");
  const title = (name) =>
    page.locator("#window-title", { hasText: name }).waitFor();
  const opener = page.getByRole("button", {
    name: "All projects",
    exact: true,
  });
  const scene = () =>
    page.evaluate(() => {
      const sheet = document.querySelector(".w-sheet");
      return sheet.scrollTop / sheet.clientHeight;
    });

  // The old address opens the first window with the list.
  await page.goto(`${url}/#/links`);
  await title("Coder Cards");
  await list.waitFor();
  assert.equal(await list.getByRole("listitem").count(), COUNT);
  const audit = await new AxeBuilder({ page })
    .include(".w-list")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    audit.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    [],
  );

  // Picking one replaces the window. On a small screen the list gets out of the way.
  await list.getByRole("link", { name: "Website Archive" }).click();
  await title("Website Archive");
  assert.match(page.url(), /#\/archive$/);
  assert.equal(await list.count(), small ? 0 : 1);
  if (small) {
    await opener.click();
    assert.equal(
      await page.evaluate(() => document.activeElement.textContent),
      "Website Archive",
    );
    await page.keyboard.press("Escape");
    assert.equal(
      await page.locator("dialog").count(),
      1,
      "Only the list closes",
    );
  } else {
    assert.equal(
      await list.locator("[aria-current]").textContent(),
      "Website Archive",
    );
    // Hiding the list keeps the film where it was.
    await page.evaluate(() => {
      const sheet = document.querySelector(".w-sheet");
      sheet.scrollTop = sheet.clientHeight * 3.6;
    });
    const before = await scene();
    await list.getByRole("button", { name: "Hide all projects" }).click();
    assert.ok(Math.abs((await scene()) - before) < 0.01, "Same place");
  }
  assert.equal(await list.count(), 0);
  assert.ok(await opener.evaluate((e) => e === document.activeElement));
  await page.getByRole("link", { name: /^Next project/ }).click();
  await title("TikTok");
  assert.equal(await list.count(), 0, "It stays hidden");
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );

  // From a tile, a window opens by itself, and closing goes back to the homepage.
  await page.goto(`${url}/#/`);
  await page.waitForFunction(() => !document.querySelector("dialog"));
  await page.locator('a[href="#/projects/coder-cards"]').first().focus();
  await page.keyboard.press("Enter");
  await title("Coder Cards");
  assert.equal(await list.count(), 0);
  await opener.click();
  await list.getByRole("link", { name: "Neon.ai Website" }).click();
  await title("Neon.ai Website");
  await page.getByRole("button", { name: "Close" }).click();
  await page.waitForFunction(() => !document.querySelector("dialog"));
  assert.match(page.url(), /#\/$/);

  for (const [old, now] of [
    ["/links/time-progress/app", "/projects/time-progress"],
    ["/links/portfolio-archive", "/archive"],
    ["/projects", "/projects/coder-cards"],
  ]) {
    await page.goto(`${url}/#${old}`);
    await page.waitForURL(`**/#${now}`);
  }
  assert.deepEqual(errors, []);
  await context.close();
  console.log(`PASS all projects ${width}x${height} ${colorScheme}`);
}
try {
  await Promise.all(
    [
      [375, 667, "dark"],
      [768, 1024, "light"],
      [974, 1120, "light"],
      [1440, 900, "dark"],
    ].map(check),
  );
} finally {
  await browser.close();
}
