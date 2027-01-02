// Every homepage tile at every size it is likely to be pulled to: its words stay
// inside it, readable and clear of each other, and a bigger tile says more.
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";

const url = process.env.PORTFOLIO_URL || "http://127.0.0.1:5173";
const browser = await chromium.launch(
  process.env.PORTFOLIO_BROWSER ? {} : { channel: "chrome", headless: true },
);
/** Where each tile starts, so what counts as bigger. */
const HOMES = {
  "2x2":
    "intro photo athletics coder neon redesign process songs study ballot tracker syllabus methods paces time history archive",
  "1x2": "education places projects contact",
  "2x1": "tools",
  "1x1": "resume socials",
};
const home = Object.fromEntries(
  Object.entries(HOMES).flatMap(([size, ids]) =>
    ids.split(" ").map((id) => [id, size.split("x").map(Number)]),
  ),
);
const ALL = Object.keys(home);
/** Pictures that fill the tile at every size, so a bigger one is a bigger picture. */
const PICTURES = [
  "projects",
  "tools",
  "places",
  "process",
  "redesign",
  "tracker",
];
/** These show their facts inside the design, once there is room for them. */
const PROJECTS =
  "songs study ballot tracker syllabus paces coder neon time history archive".split(
    " ",
  );
const SIZES = [
  [1, 1],
  [2, 1],
  [3, 1],
  [1, 2],
  [2, 2],
  [3, 2],
  [1, 3],
  [2, 3],
  [3, 3],
  [4, 2],
];

/** The homepage with some of its tiles, all at one size, and the introduction below. */
const show = async (page, ids, [w, h], theme = "classic") => {
  const across = Math.floor(6 / w);
  const board = Object.fromEntries(
    ids.map((id, i) => [
      id,
      [(i % across) * w, Math.floor(i / across) * h, w, h],
    ]),
  );
  board.intro ??= [0, 6, 2, 2];
  await page.goto(url);
  await page.evaluate(
    ([look]) => localStorage.setItem("portfolio-look", JSON.stringify(look)),
    [
      {
        theme,
        visitor: "all",
        sized: {},
        board,
        hidden: ALL.filter((id) => !board[id]),
      },
    ],
  );
  await page.reload();
  await page.locator("main .board.free").waitFor();
  await page.evaluate(() => document.fonts.ready);
};
const open = async (viewport, colorScheme = "light") => {
  const context = await browser.newContext({
    viewport,
    colorScheme,
    reducedMotion: "reduce",
  });
  await context.addInitScript(() =>
    localStorage.setItem("portfolio-visitor-met", "1"),
  );
  return context.newPage();
};

/** What is wrong with the words in one tile, and how many facts it adds. */
const read = (cell) => {
  const box = cell.querySelector(".cell-body").getBoundingClientRect();
  const problems = [];
  const words = [];
  const walk = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const node = walk.currentNode;
    const text = node.textContent.trim();
    const el = node.parentElement;
    if (!text || el.closest("[aria-hidden='true'], .tile-keys")) continue;
    if (
      !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    )
      continue;
    const style = getComputedStyle(el);
    const size = parseFloat(style.fontSize);
    // Words only for a screen reader, where a tool shows just its icon.
    if (size === 0 || style.clipPath === "inset(50%)") continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const rects = [...range.getClientRects()].filter((r) => r.width > 1);
    if (!rects.length) continue;
    if (size < 14) problems.push(`"${text}" is ${size}px`);
    for (const r of rects) {
      if (
        r.left < box.left - 1 ||
        r.right > box.right + 1 ||
        r.top < box.top - 2 ||
        r.bottom > box.bottom + 2
      )
        problems.push(`"${text}" is cut off`);
      for (const other of words)
        if (
          other.el !== el &&
          Math.min(r.right, other.r.right) - Math.max(r.left, other.r.left) >
            3 &&
          Math.min(r.bottom, other.r.bottom) - Math.max(r.top, other.r.top) > 7
        )
          problems.push(`"${text}" covers "${other.text}"`);
    }
    words.push(...rects.map((r) => ({ r, el, text })));
  }
  return {
    problems: [...new Set(problems)],
    facts: [...cell.querySelectorAll(".d-more dt, .p-more dt")].filter((dt) =>
      dt.checkVisibility(),
    ).length,
  };
};

const sizes = async (viewport) => {
  const page = await open(viewport);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const wrong = [];
  for (const [w, h] of SIZES) {
    const ids = ALL.filter((id) => id !== "intro" || (w > 1 && h > 1));
    const at = Math.floor(6 / w) * Math.floor(6 / h);
    for (let i = 0; i < ids.length; i += at) {
      const some = ids.slice(i, i + at);
      await show(page, some, [w, h]);
      for (const id of some) {
        const { problems, facts } = await page
          .locator(`.cell[data-tile="${id}"]`)
          .evaluate(read);
        const name = `${viewport.width}x${viewport.height} ${id} ${w}x${h}`;
        wrong.push(...problems.map((problem) => `${name}: ${problem}`));
        const room = PROJECTS.includes(id)
          ? (w > 2 && h > 1) || (w === 2 && h > 2 && viewport.height > 625)
          : w > home[id][0] || h > home[id][1];
        const either = PROJECTS.includes(id) && h === 3;
        if (!PICTURES.includes(id) && !either && room !== facts > 0)
          wrong.push(`${name}: ${facts} facts`);
      }
    }
  }
  assert.deepEqual(wrong, []);
  assert.deepEqual(errors, []);
};

/** The new versions, at every size their page can show, at rest and pointed at. */
const versions = async (viewport) => {
  const page = await open(viewport);
  await page.goto(`${url}/#/tiles/versions`);
  await page.locator(".versions figure").first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator(".versions > figure").count(), 9);
  const sizes =
    viewport.width < 700
      ? [""]
      : ["Homepage", "Small", "Short", "Narrow", "Regular", "Large", "Wide"];
  const wrong = [];
  for (const size of sizes) {
    if (size)
      await page.getByRole("button", { name: size, exact: true }).click();
    for (const figure of await page.locator(".versions > figure").all()) {
      const name = `${viewport.width} ${size} ${await figure.getAttribute("id")}`;
      const cell = figure.locator(".cell");
      for (const over of [false, true]) {
        if (over) {
          await cell.scrollIntoViewIfNeeded();
          const box = await cell.boundingBox();
          await page.mouse.move(
            box.x + box.width * 0.4,
            box.y + box.height * 0.6,
          );
          await page.waitForTimeout(40);
        }
        const { problems } = await cell.evaluate(read);
        wrong.push(...problems.map((p) => `${name} ${over}: ${p}`));
      }
      await page.mouse.move(0, 0);
    }
  }
  assert.deepEqual(wrong, []);
};

const looks = async (theme, colorScheme) => {
  const page = await open({ width: 1440, height: 900 }, colorScheme);
  for (let i = 0; i < ALL.length; i += 6) {
    await show(page, ALL.slice(i, i + 6), [3, 2], theme);
    const { violations } = await new AxeBuilder({ page })
      .include("main .board.free")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    assert.deepEqual(
      violations.map((v) => [v.id, v.nodes.map((n) => n.html.slice(0, 160))]),
      [],
      `${theme} ${colorScheme}`,
    );
  }
};

try {
  const results = await Promise.allSettled([
    sizes({ width: 1440, height: 900 }),
    sizes({ width: 1100, height: 800 }),
    sizes({ width: 1366, height: 625 }),
    sizes({ width: 1920, height: 1080 }),
    versions({ width: 1440, height: 900 }),
    versions({ width: 1100, height: 800 }),
    versions({ width: 390, height: 844 }),
    looks("classic", "light"),
    looks("classic", "dark"),
    looks("vermont", "light"),
    looks("tokyoNight", "dark"),
  ]);
  const failed = results.filter((r) => r.status === "rejected");
  if (failed.length)
    throw new Error(failed.map((r) => r.reason.stack).join("\n\n"));
  console.log(
    "Sizes: 24 tiles at 10 sizes on 4 screens fit their words and say more when bigger",
  );
} finally {
  await browser.close();
}
