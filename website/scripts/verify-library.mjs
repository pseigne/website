// The tile library: every tile has its current design and four others, all legible, and picks reach the homepage.
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";

const url = process.env.PORTFOLIO_URL || "http://127.0.0.1:5173";
const browser = await chromium.launch({ channel: "chrome", headless: true });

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
  await page.goto(`${url}/#/tiles`);
  await page.locator(".library-row").first().waitFor();
  if (theme) {
    await page.locator(".library-bar .theme-button").click();
    await page.getByRole("radio", { name: theme }).click();
    await page.keyboard.press("Escape");
  }
  assert.equal(await page.locator(".library-row").count(), 22);
  assert.equal(
    await page.locator(".library-row figure[data-picked]").count(),
    22,
  );
  assert.equal(await page.locator(".library-row > figure").count(), 110);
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
    // The faint letters in "Easy to read" are its example of bad contrast.
    .exclude(".d-contrast > div[aria-hidden]")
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
  await page
    .getByRole("button", { name: "Use Cut short for Song length study" })
    .click();
  await page.locator(".library-bar").getByText("1 new design").waitFor();
  await page
    .locator(".library-bar")
    .getByRole("link", { name: "Homepage" })
    .click();
  await page.reload();
  await page.locator('.cell[data-tile="songs"] .d-cut').waitFor();
  await page.goto(`${url}/#/tiles`);
  await page.getByRole("button", { name: "Clear" }).click();
  await page.locator(".library-bar").getByText("All current").waitFor();
  console.log(
    "Tile library: 22 tiles, 110 designs, 11 looks, picks reach the homepage",
  );
} finally {
  await browser.close();
}
