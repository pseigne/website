// What is wrong with a theme's colors: words that are hard to read, and neighbors that run together.
import { TILES, type Rect, type TileId } from "../board/tiles";
import { LAYOUTS, VISITORS, type VisitorId } from "../board/visitors";
import {
  colorsOf,
  resolveTheme,
  SLOT_IDS,
  type PageMode,
  type Slot,
  type ThemeId,
} from "./cardTheme";
import { slotOf } from "./look";
import { contrast } from "./readable";
import { deltaE } from "./shellFill";

/** These show a screenshot or several colors, so the color they wear is not what touches their neighbor. */
const MIXED: TileId[] = [
  "tools",
  "socials",
  "education",
  "process",
  "redesign",
];
/** Under this, two tiles next to each other look like one color. */
const SAME = 0.06;

/** True where two tiles share an edge. */
function touching([x, y, w, h]: Rect, [X, Y, W, H]: Rect) {
  const over = (a: number, b: number, c: number, d: number) =>
    Math.min(a + b, c + d) > Math.max(a, c);
  return (
    ((x + w === X || X + W === x) && over(y, h, Y, H)) ||
    ((y + h === Y || Y + H === y) && over(x, w, X, W))
  );
}
const NEIGHBORS = (Object.keys(LAYOUTS) as VisitorId[]).flatMap((visitor) => {
  const tiles = (Object.entries(LAYOUTS[visitor]) as [TileId, Rect][]).filter(
    ([id]) => TILES[id].slot && !MIXED.includes(id),
  );
  return tiles.flatMap(([a, at], i) =>
    tiles
      .slice(i + 1)
      .filter(([, other]) => touching(at, other))
      .map(([b]) => ({ a, b, visitor })),
  );
});

export type Problem = { slot?: Slot; text: string };
export function checkTheme(id: ThemeId, mode: PageMode): Problem[] {
  const theme = resolveTheme(id, mode);
  if (!theme || id === "classic") return [];
  const problems: Problem[] = [];
  const to1 = (ratio: number) => `${(Math.floor(ratio * 10) / 10).toFixed(1)}`;
  SLOT_IDS.forEach((slot, i) => {
    const { bg, ink, accent } = colorsOf(id, slot, mode);
    const [words, marks] = [contrast(ink, bg), contrast(accent, bg)];
    if (words < 4.5)
      problems.push({
        slot,
        text: `Text on color ${i + 1} is hard to read: ${to1(words)}, and it needs 4.5.`,
      });
    if (marks < 3)
      problems.push({
        slot,
        text: `The accent on color ${i + 1} is hard to see: ${to1(marks)}, and it needs 3.`,
      });
  });
  const said = new Set<string>();
  for (const { a, b, visitor } of NEIGHBORS) {
    const [one, two] = [slotOf(id, a)!, slotOf(id, b)!];
    if (
      said.has(a + b) ||
      deltaE(theme.slots[one].bg, theme.slots[two].bg) >= SAME
    )
      continue;
    said.add(a + b);
    problems.push({
      slot: two,
      text: `${TILES[a].name} and ${TILES[b].name} look the same next to each other on ${VISITORS[visitor].short}.`,
    });
  }
  return problems;
}

/** Gives every tile a color at random, with no two neighbors alike in light or dark mode. */
export function shuffled(id: ThemeId): Partial<Record<TileId, Slot>> {
  const versions = [resolveTheme(id, "light")!, resolveTheme(id, "dark")!];
  const clash = (a: Slot, b: Slot) =>
    versions.some(({ slots }) => deltaE(slots[a].bg, slots[b].bg) < SAME);
  const tiles = (Object.keys(TILES) as TileId[]).filter((t) => TILES[t].slot);
  const deal = () => {
    const wears: Partial<Record<TileId, Slot>> = {};
    let clashes = 0;
    for (const tile of [...tiles].sort(() => Math.random() - 0.5)) {
      const next = NEIGHBORS.flatMap(({ a, b }) =>
        a === tile ? [b] : b === tile ? [a] : [],
      );
      const mixed = [...SLOT_IDS].sort(() => Math.random() - 0.5);
      const used = (slot: Slot) =>
        Object.values(wears).filter((one) => one === slot).length;
      const free = mixed.filter((slot) =>
        next.every((other) => !wears[other] || !clash(wears[other], slot)),
      );
      if (!free.length) clashes++;
      wears[tile] = (free.length ? free : mixed).sort(
        (a, b) => used(a) - used(b),
      )[0];
    }
    return { wears, clashes };
  };
  // One deal can paint itself into a corner, so the best of a few is used.
  let best = deal();
  for (let i = 0; i < 80 && best.clashes; i++) {
    const next = deal();
    if (next.clashes < best.clashes) best = next;
  }
  return best.wears;
}
