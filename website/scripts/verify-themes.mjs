// The theme tools at /#/tiles/themes, and every theme on every final tile.
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";

const url = process.env.PORTFOLIO_URL || "http://127.0.0.1:5173";
const browser = await chromium.launch(
  process.env.PORTFOLIO_BROWSER ? {} : { channel: "chrome", headless: true },
);
const THEMES = [
  "track",
  "vermont",
  "uva",
  "wisconsin",
  "mono",
  "tokyoNight",
  "vscode",
  "doug",
];
const open = async (theme, path, options) => {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
    colorScheme: "light",
    ...options,
  });
  await context.addInitScript((theme) => {
    localStorage.setItem("portfolio-visitor-met", "1");
    if (!localStorage.getItem("portfolio-look"))
      localStorage.setItem("portfolio-look", JSON.stringify({ theme }));
  }, theme);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${url}/#${path}`);
  await page.locator(".library").waitFor();
  return { context, page, errors };
};
const audit = async (page, name) => {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    violations.map((v) => [v.id, v.nodes.map((n) => n.html.slice(0, 140))]),
    [],
    `${name} accessibility`,
  );
};

/** Each theme passes its own check, and its words can be read on all 24 tiles. */
async function themes(ids) {
  for (const [id, colorScheme] of ids) {
    const { context, page, errors } = await open(id, "/tiles/themes", {
      colorScheme,
    });
    const check = await page.locator(".tl-check").innerText();
    assert.match(check, /no neighbors match/, `${id}: ${check}`);
    await audit(page, `${id} ${colorScheme} tools`);
    await page.goto(`${url}/#/tiles`);
    await page.locator(".wall").first().waitFor();
    for (const size of ["Homepage", "Small", "Narrow", "Large"]) {
      await page
        .locator(".size-switch")
        .getByText(size, { exact: true })
        .click();
      await audit(page, `${id} ${colorScheme} ${size}`);
    }
    assert.deepEqual(errors, [], id);
    await context.close();
  }
}

/** The page follows the device while it is open, in every theme, until a mode is picked. */
async function device() {
  const { context, page, errors } = await open("classic", "/tiles/themes");
  // Kept from when VS Code was two themes.
  await page.evaluate(() =>
    localStorage.setItem("portfolio-look", '{"theme":"vscodeDark"}'),
  );
  await page.reload();
  await page.locator(".library").waitFor();
  const canvas = () =>
    page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue("--canvas")
        .trim(),
    );
  const button = (name) => page.getByRole("button", { name, exact: true });
  assert.equal(
    await button("VS Code").getAttribute("aria-pressed"),
    "true",
    "A theme saved under its old name",
  );
  for (const id of ["classic", ...THEMES]) {
    await page.emulateMedia({ colorScheme: "light" });
    await page.evaluate((theme) => {
      localStorage.setItem("portfolio-look", JSON.stringify({ theme }));
    }, id);
    await page.reload();
    await page.locator(".library").waitFor();
    const light = await canvas();
    await page.emulateMedia({ colorScheme: "dark" });
    await page.waitForFunction(
      () => document.documentElement.dataset.theme === "dark",
    );
    const dark = await canvas();
    assert.notEqual(light, dark, `${id} follows the device`);
    await page.reload();
    await page.locator(".library").waitFor();
    assert.equal(await canvas(), dark, `${id} opens dark`);
    const bar = await page
      .locator('meta[name="theme-color"]')
      .getAttribute("content");
    assert.notEqual(bar, "#ffffff", "The browser's bar is dark too");
  }
  await button("Light page").click();
  await page.waitForFunction(
    () => document.documentElement.dataset.theme === "light",
  );
  await button("Auto, the same as your device").click();
  await page.waitForFunction(
    () => document.documentElement.dataset.theme === "dark",
  );
  // A color set in the dark leaves the light version alone.
  await button("Track").click();
  const tile = () =>
    page.getByRole("textbox", { name: "Tile hex" }).inputValue();
  await page.getByRole("textbox", { name: "Tile hex" }).fill("#123456");
  await button("Light page").click();
  assert.equal(await tile(), "#C8351D");
  await button("Dark page").click();
  assert.equal(await tile(), "#123456");
  assert.deepEqual(errors, []);
  await context.close();
}

async function tools() {
  const { context, page, errors } = await open("track", "/tiles/themes");
  const button = (name) => page.getByRole("button", { name, exact: true });
  const bg = (tile) =>
    page
      .locator(`.tl-stage [data-tile=${tile}] .tile`)
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundColor);
  const hex = (name) => page.getByRole("textbox", { name });

  await hex("Tile hex").fill("#123456");
  assert.equal(await bg("intro"), "rgb(18, 52, 86)", "A color reaches tiles");
  await hex("Text hex").fill("#223355");
  await page.getByText(/Text on color 3 is hard to read/).waitFor();
  await button("Text: go back to automatic").click();
  await page.getByText(/no neighbors match/).waitFor();

  // Pressing a tile picks its color and opens nothing.
  await page
    .locator(".tl-stage [data-tile=coder] .d-whole")
    .click({ position: { x: 30, y: 60 } });
  assert(page.url().endsWith("/tiles/themes"));
  assert.equal(await hex("Tile hex").inputValue(), "#A9D8F5");

  await button("Every tile").click();
  await page
    .getByRole("group", { name: "Color of Coder Cards" })
    .getByRole("button", { name: "Color 3" })
    .click();
  assert.equal(await bg("coder"), "rgb(18, 52, 86)", "A tile changes color");
  await page
    .getByText(/Coder Cards look the same/)
    .first()
    .waitFor();
  await button("Undo").click();
  assert.equal(await bg("coder"), "rgb(169, 216, 245)", "Undo");

  await page.getByRole("slider", { name: "Hue" }).fill("60");
  assert.notEqual(await bg("coder"), "rgb(169, 216, 245)", "The sliders work");
  await button("Shuffle which tile wears what").click();
  await page.getByText(/Every color can be read/).waitFor();

  // The homepage follows, and a reload keeps it.
  const changed = await bg("coder");
  await page.goto(`${url}/#/`);
  await page.reload();
  const coder = page.locator("[data-tile=coder] .tile").first();
  await coder.waitFor();
  assert.equal(
    await coder.evaluate((el) => getComputedStyle(el).backgroundColor),
    changed,
    "The homepage shows the changes",
  );
  await page.goto(`${url}/#/tiles/themes`);
  await button("Reset").click();
  assert.equal(await bg("coder"), "rgb(169, 216, 245)", "Reset");

  await button("Start my own").click();
  await hex("Tile hex").fill("#004400");
  await button("Track").click();
  assert.equal(await bg("intro"), "rgb(200, 53, 29)", "A draft is its own");
  await button("My draft").click();
  assert.equal(await bg("intro"), "rgb(0, 68, 0)");

  await button("Every theme").click();
  assert.equal(await page.locator(".tl-all > figure").count(), 10);
  await audit(page, "Every theme");
  await button("Classic").first().click();
  await page.getByText(/In Classic every tile keeps/).waitFor();
  assert.deepEqual(errors, []);
  await context.close();
}

async function phone() {
  const { context, page, errors } = await open("doug", "/tiles/themes", {
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await page.locator(".tl-wall figure").first().waitFor();
  const boxes = await page
    .locator(".tl-wall > figure[data-w='2']")
    .evaluateAll((tiles) =>
      tiles.map((el) => {
        const { top, bottom } = el.getBoundingClientRect();
        return [top, bottom];
      }),
    );
  assert(
    boxes.every(([top], i) => !i || top >= boxes[i - 1][1] - 1),
    "Tiles don't overlap on a phone",
  );
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    "No sideways scrolling",
  );
  await audit(page, "Phone");
  assert.deepEqual(errors, []);
  await context.close();
}

try {
  const results = await Promise.allSettled([
    ...[0, 1, 2, 3].map((part) =>
      themes(
        THEMES.flatMap((id) => [
          [id, "light"],
          [id, "dark"],
        ]).filter((_, i) => i % 4 === part),
      ),
    ),
    device(),
    tools(),
    phone(),
  ]);
  const failed = results.filter((r) => r.status === "rejected");
  if (failed.length)
    throw new Error(failed.map((r) => r.reason.stack).join("\n\n"));
  console.log(
    "Themes: 8 themes on 24 tiles in light and dark, the device, the tools, undo, drafts, a phone",
  );
} finally {
  await browser.close();
}
