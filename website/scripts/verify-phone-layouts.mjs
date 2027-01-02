// Taps through every phone layout mockup. Needs the site running; pass its address.
import { chromium, devices } from "@playwright/test";

const url = process.argv[2] ?? "http://localhost:5173/";
const shots = process.argv[3];
const browser = await chromium.launch();
let bad = 0;
const check = (ok, words) => {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${words}`);
};
await Promise.all(
  ["today", "bento", "pages", "full", "stack", "shelves"].map(
    async (id, index) => {
      const dark = index % 2 === 1;
      const context = await browser.newContext({
        ...devices["iPhone 14"],
        deviceScaleFactor: 1,
        colorScheme: dark ? "dark" : "light",
      });
      const page = await context.newPage();
      page.setDefaultTimeout(6000);
      page.on("pageerror", (error) => check(false, `${id}: ${error.message}`));
      await page.goto(url);
      await page
        .getByRole("group", { name: "Phone layout mockups" })
        .getByRole("button", {
          name: id === "full" ? "Full screen" : new RegExp(`^${id}$`, "i"),
        })
        .tap();
      await page.waitForTimeout(900);
      const wide = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      check(wide <= 0, `${id}: nothing is wider than the screen`);
      // Doug's Data button brings the song project into view.
      await page
        .locator('[data-tile="intro"]')
        .getByRole("button", { name: "Data", exact: true })
        .tap();
      await page.waitForTimeout(1300);
      if (shots) await page.screenshot({ path: `${shots}/doug-${id}.png` });
      if (!["today", "bento"].includes(id)) {
        const box = await page.locator('[data-tile="songs"]').boundingBox();
        check(
          box.y > -20 && box.y < 500 && box.x > -5 && box.x < 60,
          `${id}: Data goes to the songs`,
        );
      }
      if (id === "stack") {
        await page.getByRole("button", { name: "Show Runner" }).tap();
        await page.waitForTimeout(600);
        check(
          await page.locator('[data-open] [data-tile="study"]').count(),
          "stack: a tap opens a card",
        );
        await page
          .locator('[data-tile="study"] .d-whole')
          .scrollIntoViewIfNeeded();
      }
      const tile = id === "stack" ? "study" : "songs";
      // The link lies over the headline, so tap the place, clear of the bar on top.
      const headline = page.locator(`[data-tile="${tile}"] h2`);
      await headline.evaluate((el) => {
        const { top } = el.getBoundingClientRect();
        if (top < 80 || top > 600) el.scrollIntoView({ block: "center" });
      });
      await page.waitForTimeout(300);
      const at = await headline.boundingBox();
      await page.touchscreen.tap(at.x + 40, at.y + 12);
      await page.waitForTimeout(900);
      check(
        await page.locator("dialog.w-dialog[open]").count(),
        `${id}: a project opens its window`,
      );
      const before = await page.evaluate(() => location.hash);
      await page.getByRole("button", { name: "Close", exact: true }).tap();
      await page.waitForTimeout(900);
      const box = await page.locator(`[data-tile="${tile}"]`).boundingBox();
      check(
        before !== "#/" &&
          !(await page.locator("dialog.w-dialog").count()) &&
          box.y > -300 &&
          box.y < 760,
        `${id}: closing it goes back to the same place`,
      );
      await context.close();
    },
  ),
);
await browser.close();
process.exit(bad ? 1 : 0);
