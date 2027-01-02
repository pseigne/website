// Dragging on the homepage: tiles move and resize from everywhere they should,
// and the parts you drag inside a tile never move or open it.
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";

const url = process.env.PORTFOLIO_URL || "http://127.0.0.1:5173";
const browser = await chromium.launch(
  process.env.PORTFOLIO_BROWSER ? {} : { channel: "chrome", headless: true },
);

// The designs with parts you can drag around.
const PAGES = { neon: "project", process: "notebook", redesign: "split" };

const open = async (visitor, options, look, picks, path = "") => {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ...options,
  });
  await context.addInitScript(
    ([look, picks]) => {
      localStorage.setItem("portfolio-visitor-met", "1");
      if (look && !localStorage.getItem("portfolio-look"))
        localStorage.setItem("portfolio-look", JSON.stringify(look));
      if (picks)
        localStorage.setItem("portfolio-project-picks", JSON.stringify(picks));
    },
    [look, picks],
  );
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(url + path);
  if (visitor)
    await page
      .getByRole("group", { name: "Show me" })
      .getByRole("button", { name: visitor })
      .click();
  await page.waitForTimeout(900);
  const tile = (id) => page.locator(`.cell[data-tile="${id}"]`);
  const value = (id, name = "--px") =>
    tile(id)
      .locator(".d-tile")
      .evaluate(
        (el, name) => parseFloat(getComputedStyle(el).getPropertyValue(name)),
        name,
      );
  const saved = () =>
    page.evaluate(() => localStorage.getItem("portfolio-look"));
  return { page, tile, value, saved, errors, context };
};

/** Every tile, pressed in four places and pulled away. */
const moves = async (visitor) => {
  const { page, tile, errors } = await open(visitor);
  const home = page.url();
  const ids = await page.$$eval(".board.free > .cell", (cells) =>
    cells.map((cell) => cell.dataset.tile),
  );
  for (const id of ids) {
    let moved = 0;
    for (const [fx, fy] of [
      [0.14, 0.16],
      [0.5, 0.5],
      [0.8, 0.8],
      [0.4, 0.85],
    ]) {
      const box = await tile(id).boundingBox();
      const x = box.x + box.width * fx;
      const y = box.y + box.height * fy;
      const inside = await page.evaluate(
        ([x, y]) =>
          !!document.elementFromPoint(x, y)?.closest("[data-drag], input"),
        [x, y],
      );
      const by = box.x > 700 ? -200 : 200;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + by, y + 20, { steps: 5 });
      await page.waitForTimeout(150);
      const now = await tile(id).boundingBox();
      const went = Math.abs(now.x - box.x) > 30;
      assert.equal(went, !inside, `${visitor}: ${id} at ${fx}, ${fy}`);
      moved += went;
      // Escape puts it back, and letting go afterwards opens nothing.
      await page.keyboard.press("Escape");
      await page.waitForTimeout(90);
      await page.mouse.up();
      await page.waitForTimeout(320);
      assert.equal(page.url(), home, `${visitor}: ${id} opened its page`);
      const back = await tile(id).boundingBox();
      assert(Math.abs(back.x - box.x) < 2, `${visitor}: ${id} goes back`);
    }
    assert(moved > 0, `${visitor}: ${id} can be moved`);
  }
  assert.deepEqual(errors, []);
};

const parts = async () => {
  const { page, tile, value, saved, errors } = await open(
    "Design",
    {},
    null,
    PAGES,
  );
  const box = await tile("neon").boundingBox();
  const at = (fx, fy) => [box.x + box.width * fx, box.y + box.height * fy];
  const before = await saved();

  // The pages go everywhere, and never leave the tile empty.
  await page.mouse.move(...at(0.6, 0.8));
  await page.mouse.down();
  await page.mouse.move(at(0.6)[0] - 900, box.y - 900, { steps: 5 });
  await page.mouse.up();
  assert.equal(await value("neon"), 1);
  assert.equal(await value("neon", "--py"), 1);
  const wall = () => tile("neon").locator(".d-pan > div").boundingBox();
  assert((await wall()).y + (await wall()).height > box.y + box.height * 0.95);
  assert.equal(await saved(), before);

  // Arrow keys, pressed quickly, each count.
  const grip = tile("redesign").locator(".d-grip");
  await grip.focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowLeft");
  await page.waitForTimeout(500);
  assert(Math.abs((await value("redesign")) - 0.2) < 0.01);
  assert.equal(await grip.getAttribute("aria-valuenow"), "20");

  // A lost release doesn't leave the line stuck to the mouse.
  const knob = await tile("process").locator(".d-grip > span").boundingBox();
  await page.mouse.move(knob.x + 20, knob.y + 20);
  await page.keyboard.down("Control");
  await page.mouse.down();
  await page.keyboard.up("Control");
  await page.mouse.move(knob.x - 100, knob.y + 20, { steps: 3 });
  assert(Math.abs((await value("process")) - 0.84) < 0.01);
  await page.mouse.up();

  // The corner still resizes the tile, and the headline moves it.
  await page.mouse.move(box.x + box.width - 5, box.y + box.height - 5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 20, box.y + box.height - 5, {
    steps: 5,
  });
  await page.mouse.up();
  await page.waitForTimeout(500);
  const small = await tile("neon").boundingBox();
  assert(small.width < box.width * 0.6, "The corner resizes the brand guide");
  assert.equal(await value("neon"), 1, "Resizing doesn't move the pages");
  assert.deepEqual(errors, []);
};

const holds = async () => {
  const { page, tile, saved, errors } = await open("Running");
  const plus = tile("paces").getByRole("button", { name: "One second slower" });
  const goal = async () => {
    const [m, s] = (await tile("paces").locator("output").innerText()).split(
      ":",
    );
    return m * 60 + +s;
  };
  const before = await saved();
  const { x, y } = await plus.boundingBox();
  await page.mouse.move(x + 20, y + 20);
  await page.mouse.down();
  await page.waitForTimeout(900);
  const held = await goal();
  assert(held > 241);
  await page.mouse.move(x + 30, y + 30, { steps: 4 });
  // Read and release in the page together, so no step fits in between.
  await page.mouse.up();
  const after = await goal();
  await page.waitForTimeout(400);
  assert.equal(await goal(), after, "It stops when you let go");
  await plus.click();
  assert.equal(await goal(), after + 1);
  await plus.press("Enter");
  assert.equal(await goal(), after + 2);
  await plus.click({ button: "right", delay: 500 });
  assert.equal(await goal(), after + 2, "Only the main button counts");
  // Sliding off ends the hold, and the keyboard works right after.
  await page.mouse.move(x + 20, y + 20);
  await page.mouse.down();
  await page.waitForTimeout(700);
  await page.mouse.move(x + 20, y + 200, { steps: 4 });
  await page.mouse.up();
  const left = await goal();
  await plus.press("Enter");
  assert.equal(await goal(), left + 1);
  assert.equal(await saved(), before, "Holding does not move the tile");
  assert.deepEqual(errors, []);
};

const touch = async () => {
  const { page, tile, value, context, errors } = await open(
    "Design",
    {
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    },
    null,
    PAGES,
  );
  const cdp = await context.newCDPSession(page);
  const send = (type, ...points) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: points.map(([x, y], id) => ({ x, y, id })),
    });
  const swipe = async (id, part, by) => {
    await tile(id).evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await page.waitForTimeout(400);
    const box = await tile(id).locator(part).boundingBox();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await send("touchStart", [x, y]);
    for (let i = 1; i <= 6; i++) await send("touchMove", [x + (by * i) / 6, y]);
    return [x + by, y];
  };
  const end = await swipe("process", ".d-grip > span", -150);
  // The last move shows a frame later.
  await page.waitForTimeout(100);
  const one = await value("process");
  assert(one < 0.6);
  // A second finger changes nothing.
  await send("touchStart", end, [200, end[1] - 60]);
  await send("touchMove", end, [260, end[1] - 60]);
  assert.equal(await value("process"), one);
  await send("touchEnd");
  await swipe("neon", ".d-pan", -120);
  await send("touchEnd");
  assert((await value("neon")) > 0.5);

  await page
    .getByRole("group", { name: "Show me" })
    .getByRole("button", { name: "Data" })
    .evaluate((el) => el.click());
  // Scrolling past Coder Cards leaves it alone. Swiping sideways flips it.
  await tile("coder").evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await page.waitForTimeout(400);
  const card = await tile("coder").boundingBox();
  const from = [card.x + card.width * 0.8, card.y + card.height / 2];
  await send("touchStart", from);
  for (let i = 1; i <= 5; i++)
    await send("touchMove", [from[0] + 1, from[1] - i * 12]);
  await send("touchEnd");
  assert.equal(await tile("coder").locator("img").count(), 1);
  await swipe("coder", ".d-whole", 120);
  await tile("coder").locator("img[data-on]:not(:first-child)").waitFor();
  await send("touchEnd");
  await swipe("songs", "[data-scrub]", 120);
  await tile("songs")
    .getByText(/^20\d\d, \d:\d\d$/)
    .waitFor();
  await send("touchEnd");
  assert.deepEqual(errors, []);
};

/** Changing visitor moves every tile to its new place, with none on another. */
const switches = async () => {
  const { page, errors } = await open(null);
  for (const visitor of ["Design", "Data", "Running", "Everything", "Data"]) {
    await page
      .getByRole("group", { name: "Show me" })
      .getByRole("button", { name: visitor })
      .click();
    await page.waitForTimeout(1000);
    const boxes = await page.$$eval(".board.free > .cell", (cells) =>
      cells.map((cell) => {
        const { left, right, top, bottom } = cell.getBoundingClientRect();
        return { id: cell.dataset.tile, left, right, top, bottom };
      }),
    );
    for (const a of boxes)
      for (const b of boxes)
        assert(
          a === b ||
            a.right < b.left + 2 ||
            b.right < a.left + 2 ||
            a.bottom < b.top + 2 ||
            b.bottom < a.top + 2,
          `${visitor}: ${a.id} covers ${b.id}`,
        );
  }
  assert.deepEqual(errors, []);
};

/** A look saved when "Design rules" was a tile gets the brand guide there. */
const oldLook = async () => {
  const { tile, errors } = await open(
    null,
    {},
    {
      visitor: "design",
      hidden:
        "photo neon athletics places projects songs study ballot methods paces".split(
          " ",
        ),
      board: {
        process: [0, 0, 2, 2],
        coder: [2, 0, 2, 2],
        redesign: [4, 0, 2, 2],
        system: [0, 2, 2, 2],
        intro: [2, 2, 2, 2],
        tracker: [4, 2, 2, 2],
        syllabus: [0, 4, 2, 2],
        tools: [2, 4, 2, 1],
        resume: [2, 5, 1, 1],
        socials: [3, 5, 1, 1],
        education: [4, 4, 1, 2],
        contact: [5, 4, 1, 2],
      },
    },
    null,
    "/design",
  );
  const { x } = await tile("neon").boundingBox();
  assert(x < 40);
  assert.deepEqual(errors, []);
};

try {
  const results = await Promise.allSettled([
    ...["Design", "Data", "Running", "Everything"].map(moves),
    parts(),
    holds(),
    touch(),
    oldLook(),
    switches(),
  ]);
  const failed = results.filter((r) => r.status === "rejected");
  if (failed.length)
    throw new Error(failed.map((r) => r.reason.stack).join("\n\n"));
  console.log(
    "Dragging: every tile moves, its parts drag on their own, holds, touch, old looks",
  );
} finally {
  await browser.close();
}
