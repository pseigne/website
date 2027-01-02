// The final tiles in the order the library shows them, and the sizes it starts them at.
import type { Size, TileId } from "../board/tiles";

export const PROJECTS: TileId[] = [
  "coder",
  "neon",
  "songs",
  "study",
  "ballot",
  "tracker",
  "syllabus",
  "paces",
  "time",
  "history",
  "archive",
];
export const OTHERS: [TileId, ...Size][] = [
  ["intro", 2, 2],
  ["athletics", 2, 2],
  ["photo", 1, 2],
  ["education", 1, 2],
  ["redesign", 2, 2],
  ["process", 2, 2],
  ["methods", 2, 2],
  ["places", 1, 2],
  ["projects", 1, 2],
  ["contact", 1, 2],
  ["tools", 3, 1],
  ["resume", 1, 1],
  ["socials", 2, 1],
];

/** A tile at the size picked for the whole page, if one is. The introduction needs four cells. */
export function sizeOf(id: TileId, home: Size, picked: Size | null): Size {
  const [w, h] = picked ?? home;
  return id === "intro" ? [Math.max(w, 2), Math.max(h, 2)] : [w, h];
}
