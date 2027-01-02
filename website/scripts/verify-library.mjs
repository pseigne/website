// The tile library: every tile's designs are legible in every look, and picks reach the homepage.
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";

/** 21 tiles as they were, 84 designs from the first round, 32 from the second, 18 from the third, 11 project cards and 42 full bleed ones. */
const DESIGNS = 208;
const url = process.env.PORTFOLIO_URL || "http://127.0.0.1:5173";
const browser = await chromium.launch(
  process.env.PORTFOLIO_BROWSER ? {} : { channel: "chrome", headless: true },
);

const check = async (name, options, theme) => {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
    colorScheme: "light",
    ...options,
  });
  await context.addInitScript(() =>
    localStorage.setItem("portfolio-visitor-met", "1"),
  );
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${url}/#/tiles/ideas`);
  await page.locator(".library-row").first().waitFor();
  if (theme) {
    await page.locator(".library-bar .theme-button").click();
    await page.getByRole("radio", { name: theme }).click();
    await page.keyboard.press("Escape");
  }
  assert.equal(await page.locator(".library-row").count(), 24);
  assert.equal(
    await page.locator(".library-row figure[data-picked]").count(),
    24,
  );
  assert.equal(await page.locator(".library-row > figure").count(), 24);
  for (const button of await page
    .getByRole("button", { name: /earlier ideas$/ })
    .all())
    await button.evaluate((el) => el.click());
  await page
    .locator(".library-row > figure")
    .nth(DESIGNS - 1)
    .waitFor();
  assert.equal(await page.locator(".library-row > figure").count(), DESIGNS);
  const small = await page
    .locator(".d-tile")
    .evaluateAll((tiles) =>
      tiles.flatMap((tile) =>
        [...tile.querySelectorAll(":not(svg *)")]
          .filter(
            (el) =>
              [...el.childNodes].some(
                (n) => n.nodeType === 3 && n.textContent.trim(),
              ) && parseFloat(getComputedStyle(el).fontSize) < 14,
          )
          .map((el) => `${tile.className}: ${el.textContent}`),
      ),
    );
  assert.deepEqual(small, [], `${name}: text under 14px`);
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    `${name}: page scrolls sideways`,
  );
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    violations.map(
      (v) =>
        `${v.id}: ${v.nodes.map((n) => `${n.target} ${n.any[0]?.data?.contrastRatio ?? ""}`).join("; ")}`,
    ),
    [],
    name,
  );
  assert.deepEqual(errors, []);
  return { context, page };
};

try {
  const results = await Promise.allSettled([
    check("light"),
    check("dark", { colorScheme: "dark" }),
    check("phone", {
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    }),
    check("Tokyo Night", {}, "Tokyo Night"),
    ...[
      "Track",
      "Vermont",
      "UVA",
      "Wisconsin",
      "Mono",
      "Code Dark",
      "Code Light",
    ].map((t) => check(t, {}, t)),
  ]);
  const failed = results.filter((r) => r.status === "rejected");
  if (failed.length)
    throw new Error(failed.map((r) => r.reason.message).join("\n"));

  const { page } = results[0].value;

  // The final tiles respond to a mouse, a press and the keyboard.
  // A fresh page, so the browser doesn't restore an old scroll position.
  await page.goto("about:blank");
  await page.goto(`${url}/#/tiles/ideas`);
  await page.locator(".library-row").first().waitFor();
  const tile = (id) => page.locator(`#tile-${id} figure[data-picked] .cell`);
  const point = async (id, x, y) => {
    await tile(id).evaluate((el) => el.scrollIntoView({ block: "center" }));
    const box = await tile(id).boundingBox();
    await page.mouse.move(box.x + box.width * x - 3, box.y + box.height * y);
    await page.mouse.move(box.x + box.width * x, box.y + box.height * y);
  };
  await point("songs", 0.03, 0.8);
  await tile("songs").getByText("2004, 4:10").waitFor();
  await point("songs", 0.97, 0.8);
  await tile("songs").getByText("2024, 3:21").waitFor();
  assert.equal(await page.locator("[data-live]").count(), 1);
  // Pointing at one of the four types of county leaves only its counties lit.
  for (const [name, other] of [
    ["Both", "give"],
    ["Only donate", "vote"],
    ["Only vote", "neither"],
    ["Neither", "both"],
  ]) {
    await tile("ballot").getByRole("button", { name }).hover();
    await tile("ballot")
      .locator(`.b-counties[data-group="${other}"][data-dim]`)
      .waitFor();
    assert.equal(
      await tile("ballot").locator(".b-counties[data-dim]").count(),
      3,
    );
  }
  // A press keeps them lit, for a finger that can't point.
  await tile("ballot").getByRole("button", { name: "Both" }).click();
  await page.mouse.move(2, 2);
  assert.equal(
    await tile("ballot").locator(".b-counties[data-dim]").count(),
    3,
  );
  await tile("neon").getByRole("button", { name: "Red" }).click();
  await page.mouse.move(2, 2);
  await tile("neon").locator('.b-art[data-at="2"]').waitFor();
  await tile("tools")
    .getByRole("button", { name: "Java", exact: true })
    .click();
  await page.mouse.move(2, 2);
  await tile("tools").locator("li[data-on]").getByText("Java").waitFor();
  assert(page.url().endsWith("/tiles/ideas"), "The buttons stay on the page");
  // The tracker shows the cutoff of the event you pick.
  const mark = tile("tracker").locator("output");
  assert.equal(await mark.innerText(), "3:53.90");
  await tile("tracker").getByRole("button", { name: "Women" }).click();
  assert.equal(await mark.innerText(), "4:28.30");
  await tile("tracker").getByRole("button", { name: "5000m" }).click();
  assert.equal(await mark.innerText(), "15:14.76");
  // The fans are one link each: their cards can't be pressed.
  for (const id of ["projects", "archive"])
    assert.equal(await tile(id).locator("a, button").count(), 1);
  // Moving across Coder Cards flips through all of them.
  await point("coder", 0.02, 0.6);
  for (const card of [1, 9, 17]) {
    await point("coder", (card - 0.5) / 17, 0.6);
    await tile("coder")
      .locator(
        `img[data-on][src$="/coder-cards/${String(card).padStart(2, "0")}.webp"]`,
      )
      .waitFor();
  }
  await page.goto(`${url}/#/tiles/ideas`);
  await page
    .getByRole("region", { name: "Song length study" })
    .getByRole("button", { name: /earlier ideas$/ })
    .click();
  await page
    .getByRole("button", { name: "Use Cut short for Song length study" })
    .click();
  await page.locator(".library-bar").getByText("1 change").waitFor();
  await page
    .locator(".library-bar")
    .getByRole("link", { name: "Homepage" })
    .click();
  await page.reload();
  await page.locator('.cell[data-tile="songs"] .d-cut').waitFor();

  // Dragging a slider sets the time and leaves the tile where it is.
  await page.goto(`${url}/#/tiles/ideas`);
  await page
    .getByRole("region", { name: "Split calculator" })
    .getByRole("button", { name: /earlier ideas$/ })
    .click();
  await page
    .getByRole("button", { name: "Use Goal first for Split calculator" })
    .click();
  await page
    .locator(".library-bar")
    .getByRole("link", { name: "Homepage" })
    .click();
  await page.locator(".library-bar").waitFor({ state: "detached" });
  await page
    .getByRole("group", { name: "Show me" })
    .getByRole("button", { name: "Running" })
    .click();
  const board = () =>
    page.evaluate(() => localStorage.getItem("portfolio-look"));
  const before = await board();
  const slider = page.getByRole("slider", { name: "Mile time" });
  const { x, y, width, height } = await slider.boundingBox();
  await page.mouse.move(x + width * 0.1, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width * 0.6, y + height / 2, { steps: 5 });
  await page.mouse.up();
  assert.notEqual(await slider.inputValue(), "260");
  assert.equal(await board(), before, "The slider does not move its tile");

  // Dragging a line or the pages in a tile leaves the tile where it is.
  await page
    .getByRole("group", { name: "Show me" })
    .getByRole("button", { name: "Design" })
    .click();
  const still = await board();
  const px = (id) =>
    page
      .locator(`.cell[data-tile="${id}"] .d-tile`)
      .evaluate((el) =>
        parseFloat(getComputedStyle(el).getPropertyValue("--px")),
      );
  const drag = async (id, part, dx) => {
    const handle = page.locator(`.cell[data-tile="${id}"] ${part}`);
    await handle.waitFor();
    const box = await handle.boundingBox();
    const cell = await page.locator(`.cell[data-tile="${id}"]`).boundingBox();
    const x = part === ".d-pan" ? cell.x + cell.width / 2 : box.x + 21;
    const y = part === ".d-pan" ? cell.y + cell.height * 0.8 : box.y + 21;
    const was = await px(id);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y, { steps: 5 });
    await page.mouse.up();
    return (await px(id)) - was;
  };
  assert((await drag("redesign", ".d-grip > span", 80)) > 0.1);
  assert.equal(await board(), still, "Dragging inside a tile does not move it");
  assert(!page.url().includes("projects"), "Dragging does not open the page");
  await page.locator('.cell[data-tile="redesign"] .d-grip').press("ArrowLeft");
  await page.locator('.cell[data-tile="neon"] .d-whole').click({
    position: { x: 200, y: 40 },
  });
  await page.waitForURL(/projects\/neon-ai/);

  await page.goto(`${url}/#/tiles/ideas`);
  await page.getByRole("button", { name: "Undo changes" }).click();
  await page.locator(".library-bar").getByText("No changes yet").waitFor();
  // The time tile starts on the year and switches to the month and the day.
  await page.goto(`${url}/#/tiles`);
  const time = page.locator("#tile-time");
  const headline = async (pattern) =>
    assert.match(await time.locator("h2").innerText(), pattern);
  await headline(/^\d{4} is [\d.]+% Done$/);
  await time.getByRole("button", { name: "Month" }).click();
  await headline(/^[A-Z][a-z]+ is [\d.]+% Done$/);
  await time.getByRole("button", { name: "Day" }).click();
  await headline(/^Today is [\d.]+% Done$/);
  assert(page.url().endsWith("/tiles"), "The toggles do not open the page");

  // The page with every final tile: the name, the tools and the plus share one line.
  const topLine = async (width) => {
    const wall = await browser.newPage({ viewport: { width, height: 900 } });
    await wall.addInitScript(() =>
      localStorage.setItem("portfolio-visitor-met", "1"),
    );
    await wall.goto(`${url}/#/tiles`);
    await wall.locator("#tile-archive").waitFor();
    await wall.evaluate(() => document.fonts.ready);
    assert.equal(await wall.locator(".wall > figure").count(), 24);
    const sizes =
      width < 700 ? [""] : ["Regular", "Large", "Wide", "Short", "Narrow"];
    for (const size of sizes) {
      if (size) await wall.getByRole("button", { name: size }).click();
      const off = await wall.evaluate(() => {
        const middle = (el) => {
          const box = el.getBoundingClientRect();
          return box.top + box.height / 2;
        };
        return [...document.querySelectorAll(".d-project")].flatMap((tile) => {
          const plus = tile.querySelector(".detail-indicator");
          const name = tile.querySelector(".p-name");
          const row = tile.querySelector(".p-top").getBoundingClientRect();
          return [name, ...tile.querySelectorAll(".p-tools > li")]
            .filter((el) => el.getClientRects().length)
            .filter(
              (el) =>
                Math.abs(middle(el) - middle(plus)) > 1 ||
                el.getBoundingClientRect().right > row.right + 1,
            )
            .map((el) => `${tile.className}: ${el.textContent}`);
        });
      });
      assert.deepEqual(off, [], `${width} ${size}: out of line`);
    }
    await wall.close();
  };
  // On a phone, every new version works with its buttons alone.
  const taps = async () => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const phone = await context.newPage();
    await phone.goto(`${url}/#/tiles/versions`);
    for (const [design, button, shows] of [
      ["neon-blocks", "Font", 'button[data-on][aria-label="Font"]'],
      ["neon-row", "Line", 'button[data-on][aria-label="Line"]'],
      ["neon-pages", "Site", '.b-art[data-at="3"]'],
      ["redesign-words", "After", ".b-words[data-after]"],
      ["redesign-moves", "After", ".b-moves[data-after]"],
      ["redesign-deck", "June", '[data-at="0"]'],
      ["process-steps", "Launch", '[aria-pressed="true"]:text("Launch")'],
      ["places-cville", "Zoom out", "g[data-out]"],
    ]) {
      const figure = phone.locator(`#${design}`);
      await figure.locator(".cell").getByRole("button", { name: button }).tap();
      await figure.locator(shows).waitFor({ state: "attached" });
    }
    assert(phone.url().endsWith("/tiles/versions"), "Buttons open no page");
    await context.close();
  };
  await Promise.all([taps(), ...[1440, 1366, 1024, 390, 360].map(topLine)]);
  console.log(
    "Tile library: 24 tiles, 208 designs, 11 looks, picks reach the homepage, tiles respond",
  );
} finally {
  await browser.close();
}
