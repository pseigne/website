// The homepage's movable tiles and themes: drag, resize, hide, undo, Doug, and what a reload keeps.
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";

const url = process.env.PORTFOLIO_URL || "http://127.0.0.1:5173";
const browser = await chromium.launch(
  process.env.PORTFOLIO_BROWSER ? {} : { channel: "chrome", headless: true },
);
const open = async (options, asking = false) => {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
    colorScheme: "light",
    ...options,
  });
  if (!asking)
    await context.addInitScript(() =>
      localStorage.setItem("portfolio-visitor-met", "1"),
    );
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(url);
  await page.locator(".tile").first().waitFor();
  return { context, page, errors };
};
const audit = async (page, name) => {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    violations.map((item) => ({
      id: item.id,
      nodes: item.nodes.map((node) => node.target),
    })),
    [],
    `${name} accessibility`,
  );
};

/** The More work tile was just taken off the page, so it is in the drawer. */
async function drawer(page) {
  const box = page.getByRole("region", { name: "More tiles" });
  const handle = box.locator(".drawer-handle");
  const isOpen = async (open) =>
    assert.equal(await handle.getAttribute("aria-expanded"), String(open));
  const missing = await box.locator(":scope > ul > li").count();
  await box.locator(":scope:not([data-away])").waitFor();
  assert.equal((await handle.innerText()).trim(), `${missing} more`);
  const last = () =>
    page.evaluate(() =>
      Math.max(
        ...[...document.querySelectorAll("main .cell")].map(
          (cell) => cell.getBoundingClientRect().bottom,
        ),
      ),
    );
  assert.ok((await last()) < 900 - 50, "The drawer covers no tile");

  await box
    .locator("li")
    .first()
    .click({ position: { x: 30, y: 20 } });
  await isOpen(true);
  assert.equal(await page.locator("dialog").count(), 0, "It only opens");
  await page.keyboard.press("Escape");
  await isOpen(false);
  await handle.click();
  await page.mouse.click(700, 20);
  await isOpen(false);
  await page.waitForTimeout(700);
  if (await page.locator("dialog").count()) {
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("dialog"));
  }

  await handle.click();
  await page.waitForTimeout(500);
  await box.locator('[data-tile="history"] h2').click({ force: true });
  await page.locator("dialog.w-dialog").waitFor();
  await page.waitForTimeout(600);
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("dialog"));
  await isOpen(true);

  await box.getByRole("button", { name: "Add Projects to the page" }).click();
  await page.locator("main [data-tile=projects]").waitFor();
  await isOpen(false);
  assert.equal(await box.locator(":scope > ul > li").count(), missing - 1);
  console.log("PASS drawer: opens, closes, shows a story, adds a tile");
}

async function arranging() {
  const { context, page, errors } = await open();
  const saved = () =>
    page.evaluate(() =>
      JSON.parse(localStorage.getItem("portfolio-look") ?? "null"),
    );
  const cell = (id) => page.locator(`main [data-tile=${id}]`);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const drag = async (from, to) => {
    await page.mouse.move(...from);
    await page.mouse.down();
    await page.mouse.move(from[0] + 12, from[1] + 8);
    await page.mouse.move(...to, { steps: 8 });
  };
  const middle = async (id) => {
    const box = await cell(id).boundingBox();
    return [box.x + box.width / 2, box.y + box.height / 2];
  };
  const noOverlap = async () => {
    const { board } = await saved();
    const taken = new Set();
    for (const [x, y, w, h] of Object.values(board))
      for (let row = y; row < y + h; row++)
        for (let column = x; column < x + w; column++) {
          assert.ok(!taken.has(`${column},${row}`), "Tiles do not overlap");
          taken.add(`${column},${row}`);
        }
  };

  const coder = await middle("coder");
  await drag(coder, await middle("songs"));
  await page.locator(".drop-slot").waitFor();
  await page.mouse.up();
  assert.deepEqual((await saved()).board.coder, [0, 0, 2, 2], "Tile moved");
  await noOverlap();
  assert.equal(await page.locator("dialog").count(), 0, "A drag opens nothing");

  await page.keyboard.press("Control+z");
  assert.equal(await saved(), null, "Undo returns to the usual page");
  await page.keyboard.press("Control+Shift+z");
  assert.deepEqual((await saved()).board.coder, [0, 0, 2, 2], "Redo");
  await page.reload();
  await cell("coder").waitFor();
  assert.ok((await cell("coder").boundingBox()).x < 20, "Reload keeps it");

  const box = await cell("resume").boundingBox();
  await drag(
    [box.x + box.width - 2, box.y + box.height / 2],
    [box.x + box.width + 200, box.y + box.height / 2],
  );
  await page.mouse.up();
  assert.deepEqual((await saved()).sized.resume, [2, 1], "Tile resized");
  await noOverlap();

  await drag(await middle("projects"), [720, 850]);
  await page.locator(".board-bin[data-over]").waitFor();
  await page.mouse.up();
  await page.waitForFunction(
    () => !document.querySelector("main [data-tile=projects]"),
  );
  await drawer(page);

  await drag(await middle("neon"), [300, 300]);
  await page.keyboard.press("Escape");
  await page.mouse.up();
  const before = await saved();
  await page.locator('[data-tile="neon"] h2').click({ force: true });
  await page.locator("dialog.w-dialog").waitFor();
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("dialog"));
  assert.deepEqual(await saved(), before, "Escape puts a dragged tile back");

  await button("Theme").click();
  await button("Reset").click();
  assert.equal(await saved(), null, "Reset");
  await page
    .getByRole("button", { name: /^Arrange Introduction/ })
    .press("ArrowLeft");
  assert.equal((await saved()).board.intro[0], 1, "Arrow keys move a tile");
  assert.deepEqual(errors, []);
  await context.close();
  console.log(
    "PASS drag, resize, hide, restore, undo, redo, reset, Escape, arrow keys, reload",
  );
}

async function themes() {
  const { context, page, errors } = await open();
  const theme = page.getByRole("button", { name: "Theme", exact: true });
  const canvas = () =>
    page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await theme.click();
  const names = await page.getByRole("radio").allTextContents();
  assert.ok(!names.includes("Doug"), "Doug is a surprise");
  assert.equal(names.length, 8);
  await audit(page, "Theme panel");
  await page.getByRole("radio", { name: "Vermont" }).click();
  await page.keyboard.press("Escape");
  const vermont = await canvas();
  await page.goto(`${url}/#/links`);
  await page.locator("dialog .w-list").waitFor();
  assert.equal(await canvas(), vermont, "The theme covers every window");
  await audit(page, "Themed project list");
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("dialog"));

  const doug = page.getByRole("button", { name: "Doug the Duck" });
  await doug.click();
  assert.notEqual(await canvas(), vermont, "Doug turns the page yellow");
  await doug.click();
  assert.equal(await canvas(), vermont, "Doug turns it back");
  await page.reload();
  assert.equal(await canvas(), vermont, "Reload keeps the theme");
  await theme.click();
  await page.getByRole("radio", { name: "Doug" }).waitFor();
  assert.deepEqual(errors, []);
  await context.close();
  console.log("PASS theme panel, Doug, themed pages, reload");
}

async function contrast(ids, modes) {
  for (const id of ids)
    for (const mode of modes) {
      const { context, page } = await open();
      await page.evaluate(
        ([theme, mode]) => {
          localStorage.setItem("portfolio-look", JSON.stringify({ theme }));
          localStorage.setItem("portfolio-theme", mode);
        },
        [id, mode],
      );
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(400);
      await audit(page, `${id} ${mode}`);
      await context.close();
    }
}

async function phone() {
  const { context, page, errors } = await open({
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
  });
  assert.equal(await page.locator("main .board.free").count(), 0);
  await page.getByRole("button", { name: "Theme", exact: true }).tap();
  await page.getByRole("radio", { name: "UVA" }).tap();
  const panel = await page.locator(".theme-panel").boundingBox();
  assert.ok(panel.x >= 0 && panel.x + panel.width <= 375, "Panel fits");
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  assert.deepEqual(errors, []);
  await context.close();
  console.log("PASS phone: fixed tiles, theme panel fits");
}

async function visitors() {
  const { context, page, errors } = await open({}, true);
  const at = () => new URL(page.url()).pathname;
  const shows = async (tile, count) => {
    await page.locator(`main [data-tile="${tile}"]`).waitFor();
    await page.waitForFunction(
      (count) => document.querySelectorAll("main .cell").length === count,
      count,
    );
  };
  await shows("athletics", 14);
  assert.equal(await page.locator("dialog").count(), 0, "It asks nothing");
  await page.getByText("Drag any tile to move it.").waitFor();
  for (const [name, path, tile, count] of [
    ["Design", "/design", "process", 13],
    ["Running", "/running", "paces", 12],
    ["Data", "/data", "methods", 13],
    ["Everything", "/", "athletics", 14],
  ]) {
    await page
      .locator(".visitor-chips")
      .getByRole("button", { name, exact: true })
      .click();
    await shows(tile, count);
    assert.equal(at(), path, `${name} has its own address`);
    await page.waitForTimeout(400);
    await audit(page, `${name} tiles`);
  }
  // A link opens its own version, whatever this browser showed last.
  for (const [path, tile, count] of [
    ["/data", "methods", 13],
    ["/running", "paces", 12],
    ["/design", "process", 13],
    ["/", "athletics", 14],
  ]) {
    await page.goto(url + path);
    await shows(tile, count);
    assert.equal(at(), path);
  }
  // Opening and closing a window, and a reload, stay on the same version.
  await page.goto(`${url}/data`);
  await shows("methods", 13);
  await page.locator('a[href="#/resume"]').first().click();
  await page.locator("dialog").waitFor();
  await page.reload();
  await page.locator("dialog").waitFor();
  await page.keyboard.press("Escape");
  await page.locator("dialog").waitFor({ state: "detached" });
  assert.equal(at(), "/data");
  await shows("methods", 13);
  assert.deepEqual(errors, []);
  await context.close();
  console.log("PASS a link for each version, and no opening question");
}

try {
  await Promise.all([arranging(), themes(), phone(), visitors()]);
  await Promise.all([
    contrast(["track", "vermont", "uva"], ["light", "dark"]),
    contrast(["wisconsin", "mono", "doug"], ["light", "dark"]),
    contrast(["classic", "tokyoNight", "vscode"], ["light", "dark"]),
  ]);
  console.log("PASS every theme: accessibility");
} finally {
  await browser.close();
}
