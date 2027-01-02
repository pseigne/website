// Changes to the themes made at /#/tiles/themes. They show in this browser only, and
// Copy on that page puts them in words, ready for cardTheme.ts.
import { useSyncExternalStore } from "react";
import type { TileId } from "../board/tiles";
import type { Slot, ThemeId } from "./cardTheme";

/** What can be set on one of a theme's nine colors. Anything left out is worked out. */
export type Color = { bg?: string; ink?: string; accent?: string };
/** Moves all nine colors at once: degrees around the wheel, times as strong, and lighter or darker. */
export type Shift = { hue?: number; strength?: number; light?: number };
export type Edit = {
  shift?: Shift;
  colors?: Partial<Record<Slot, Color>>;
  page?: string;
  /** Tiles that wear another of the theme's colors than usual. */
  wears?: Partial<Record<TileId, Slot>>;
  /** The theme a draft started from. */
  from?: ThemeId;
};
export type Edits = Partial<Record<ThemeId, Edit>>;

const KEY = "portfolio-theme-edits";
const HEX = /^#[0-9a-f]{6}$/i;
const listeners = new Set<() => void>();

function load(): Edits {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {};
    // One broken color would stop the whole page from drawing.
    const colors = JSON.stringify(saved).match(/"#[^"]*"/g) ?? [];
    return colors.every((color) => HEX.test(color.slice(1, -1))) ? saved : {};
  } catch {
    return {};
  }
}
let edits = load();
let past: Edits[] = [];
/** The last thing changed, so that dragging through a color picker is one step back. */
let last = "";

function save(next: Edits) {
  edits = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(edits));
  } catch {
    /* The changes still work until the page closes. */
  }
  listeners.forEach((tell) => tell());
}
const EMPTY: Edit = {};
export const editsOf = (id: ThemeId): Edit => edits[id] ?? EMPTY;
export const draftFrom = () => edits.draft?.from ?? null;

/** Changes one theme. `what` names the thing changed. */
export function editTheme(id: ThemeId, what: string, patch: Partial<Edit>) {
  const key = `${id} ${what}`;
  if (key !== last) past = [...past, edits].slice(-60);
  last = key;
  const next = { ...edits[id], ...patch };
  for (const part of ["colors", "wears"] as const)
    if (next[part] && !Object.keys(next[part]).length) delete next[part];
  const all = { ...edits, [id]: next };
  if (!Object.keys(next).length) delete all[id];
  save(all);
}
/** Back to how the theme is written in cardTheme.ts. A draft goes back to where it started. */
export function resetTheme(id: ThemeId) {
  past = [...past, edits];
  last = "";
  const { [id]: old, ...others } = edits;
  save(old?.from ? { ...others, [id]: { from: old.from } } : others);
}
/** A theme of your own, starting from this one and everything changed in it. */
export function startDraft(from: ThemeId) {
  if (from === "draft") return;
  past = [...past, edits];
  last = "";
  save({ ...edits, draft: { from, ...edits[from] } });
}
export function undoEdit() {
  const before = past.at(-1);
  if (!before) return;
  past = past.slice(0, -1);
  last = "";
  save(before);
}
export const canUndoEdit = () => past.length > 0;

const subscribe = (tell: () => void) => {
  listeners.add(tell);
  return () => void listeners.delete(tell);
};
export const useThemeEdits = () => useSyncExternalStore(subscribe, () => edits);
