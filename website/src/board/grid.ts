// Lays tiles out on a six-column grid with no gaps. The tile being moved or
// resized goes exactly where it was put; the rest are placed around it with
// the smallest total change. Six rows fill the window, and more rows scroll.
import { TILE_IDS, TILES, type Rect, type Size, type TileId } from "./tiles";

export type Board = Partial<Record<TileId, Rect>>;
/** Sizes the visitor picked by hand. */
export type Sized = Partial<Record<TileId, Size>>;
export type Edge = "n" | "e" | "s" | "w" | "ne" | "nw" | "sw" | "se";

export const COLS = 6;
export const FIT_ROWS = 6;
const MAX_H = 4;
const MAX_ROWS = 14;
/** The search gives up looking for a better layout after this many tries. */
const MAX_TRIES = 5000;
const ROW_COST = 3; // each row more or fewer than fits the window
const HOLE_COST = 7;

export const homeBoard = () =>
  Object.fromEntries(TILE_IDS.map((id) => [id, TILES[id].home])) as Record<
    TileId,
    Rect
  >;
export const rowsOf = (board: Board) =>
  Math.max(1, ...Object.values(board).map(([, y, , h]) => y + h));
/** Tiles in reading order: top to bottom, then left to right. */
export const reading = (board: Board) =>
  (Object.entries(board) as [TileId, Rect][])
    .sort(([, a], [, b]) => a[1] - b[1] || a[0] - b[0])
    .map(([id]) => id);

type Pin = { id: TileId; rect: Rect };
type Option = { w: number; h: number; cost: number };
type Options = Partial<Record<TileId, Option[]>>;

/** A new arrangement of `ids`, starting from `board`, with `pin` held where it is. */
export function arrange(
  ids: TileId[],
  board: Board,
  sized: Sized,
  pin?: Pin,
  loose = false,
): Board | null {
  const rest = ids.filter((id) => id !== pin?.id);
  const options: Options = {};
  for (const id of rest) {
    const picked = sized[id];
    const want = picked ?? (TILES[id].home.slice(2) as Size);
    const others =
      picked && !loose
        ? []
        : TILES[id].auto.filter(([w, h]) => w !== want[0] || h !== want[1]);
    options[id] = [want, ...others].map(([w, h]) => ({
      w,
      h,
      cost:
        (picked ? 9 : 2.2) * (Math.abs(w - want[0]) + Math.abs(h - want[1])),
    }));
  }
  const area = (pick: (areas: number[]) => number) =>
    rest.reduce(
      (sum, id) => sum + pick(options[id]!.map((o) => o.w * o.h)),
      pin ? pin.rect[2] * pin.rect[3] : 0,
    );
  const least = area((a) => Math.min(...a));
  const most = area((a) => Math.max(...a));
  const floor = pin ? pin.rect[1] + pin.rect[3] : 1;
  const shortest = Math.max(floor, Math.ceil(least / COLS));
  const heights = Array.from({ length: MAX_ROWS }, (_, i) => i + 1)
    .filter((r) => r >= shortest && (r * COLS <= most || r === shortest))
    .sort((a, b) => Math.abs(a - FIT_ROWS) - Math.abs(b - FIT_ROWS));

  let best: Board | null = null;
  let limit = Infinity;
  for (const rows of heights.slice(0, 5)) {
    const base = Math.abs(rows - FIT_ROWS) * ROW_COST;
    if (base >= limit) continue;
    const found = fill(rest, options, board, pin, rows, base, limit);
    if (found) ({ board: best, cost: limit } = found);
  }
  // Too many hand-picked sizes to fit: let those give a little too.
  return best ?? (loose ? null : arrange(ids, board, sized, pin, true));
}

function fill(
  rest: TileId[],
  options: Options,
  board: Board,
  pin: Pin | undefined,
  rows: number,
  base: number,
  limit: number,
) {
  const cells = COLS * rows;
  const full = new Uint8Array(cells);
  const out: Board = {};
  const left = new Set(rest);
  const smallest = new Map(
    rest.map((id) => [id, Math.min(...options[id]!.map((o) => o.w * o.h))]),
  );
  let needed = [...smallest.values()].reduce((a, b) => a + b, 0);
  let open = cells;
  let tries = 0;
  let best: { cost: number; board: Board } | null = null;

  const mark = ([x, y, w, h]: Rect, value: 0 | 1) => {
    for (let r = y; r < y + h; r++)
      for (let c = x; c < x + w; c++) full[r * COLS + c] = value;
    open += value ? -w * h : w * h;
  };
  const fits = ([x, y, w, h]: Rect) => {
    if (x + w > COLS || y + h > rows) return false;
    for (let r = y; r < y + h; r++)
      for (let c = x; c < x + w; c++) if (full[r * COLS + c]) return false;
    return true;
  };
  if (pin) {
    if (!fits(pin.rect)) return null;
    mark(pin.rect, 1);
    out[pin.id] = pin.rect;
  }

  const step = (from: number, cost: number) => {
    if (cost >= limit || needed > open || tries++ > MAX_TRIES) return;
    if (!left.size) {
      const total = cost + open * HOLE_COST;
      if (total < limit) {
        limit = total;
        best = { cost: total, board: { ...out } };
      }
      return;
    }
    let cell = from;
    while (cell < cells && full[cell]) cell++;
    if (cell >= cells) return;
    const x = cell % COLS;
    const y = (cell - x) / COLS;
    const moves: { id: TileId; rect: Rect; extra: number }[] = [];
    for (const id of left) {
      const was = board[id];
      const far = was ? Math.abs(was[0] - x) + Math.abs(was[1] - y) : 3;
      for (const o of options[id]!) {
        const extra = o.cost + (far && 1 + far * 0.9);
        const rect: Rect = [x, y, o.w, o.h];
        if (cost + extra < limit && fits(rect)) moves.push({ id, rect, extra });
      }
    }
    moves.sort((a, b) => a.extra - b.extra);
    for (const { id, rect, extra } of moves) {
      if (cost + extra >= limit || tries > MAX_TRIES) break;
      const min = smallest.get(id)!;
      left.delete(id);
      mark(rect, 1);
      needed -= min;
      out[id] = rect;
      step(cell + 1, cost + extra);
      left.add(id);
      mark(rect, 0);
      needed += min;
      delete out[id];
    }
    // Or leave this cell empty.
    full[cell] = 1;
    open--;
    step(cell + 1, cost + HOLE_COST);
    full[cell] = 0;
    open++;
  };
  step(0, base);
  return best as { cost: number; board: Board } | null;
}

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

/** `rect` kept on the board and within the tile's size limits. */
export function clampRect(id: TileId, [x, y, w, h]: Rect, rows: number): Rect {
  const [minW, minH] = TILES[id].min;
  const cw = clamp(w, minW, COLS);
  const ch = clamp(h, minH, MAX_H);
  return [clamp(x, 0, COLS - cw), clamp(y, 0, Math.max(0, rows - 1)), cw, ch];
}

/** The new rectangle when an edge or corner is pulled to cell (cx, cy). */
export function pulled(
  id: TileId,
  [x, y, w, h]: Rect,
  edge: Edge,
  cx: number,
  cy: number,
): Rect {
  const [minW, minH] = TILES[id].min;
  let [left, top, right, bottom] = [x, y, x + w, y + h];
  if (edge.includes("e")) right = clamp(Math.round(cx), left + minW, COLS);
  if (edge.includes("w")) left = clamp(Math.round(cx), 0, right - minW);
  if (edge.includes("s"))
    bottom = clamp(Math.round(cy), top + minH, top + MAX_H);
  if (edge.includes("n"))
    top = clamp(Math.round(cy), Math.max(0, bottom - MAX_H), bottom - minH);
  return [left, top, right - left, bottom - top];
}
