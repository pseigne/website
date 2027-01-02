// The homepage's tiles on a six-column grid.
import type { Slot } from "../theme/cardTheme";

export type Size = [w: number, h: number];
export type Rect = [x: number, y: number, w: number, h: number];

type Tile = {
  name: string;
  /** Where the tile starts, in cells. */
  home: Rect;
  /** The theme color it wears, one that no neighbor on the homepage shares. Photos keep their own colors. */
  slot: Slot | null;
  /** Sizes it may take on its own when a neighbor needs room. */
  auto: Size[];
  min: Size;
};

const BIG: Size[] = [
  [2, 2],
  [2, 1],
  [1, 2],
  [3, 2],
  [2, 3],
];
const PHOTO: Size[] = [
  [2, 2],
  [2, 1],
  [1, 2],
  [1, 1],
  [3, 2],
  [2, 3],
];
const TALL: Size[] = [
  [1, 2],
  [2, 2],
  [2, 1],
  [1, 1],
  [1, 3],
];
const MEDIUM: Size[] = [
  [1, 1],
  [1, 2],
  [2, 1],
  [2, 2],
];
const SMALL: Size[] = [
  [1, 1],
  [2, 1],
  [1, 2],
];

const tile = (
  name: string,
  home: Rect,
  slot: Slot | null,
  auto: Size[],
  min: Size = [1, 1],
): Tile => ({
  name,
  home,
  slot,
  auto,
  min,
});

export const TILES = {
  intro: tile(
    "Introduction",
    [2, 2, 2, 2],
    "lilac",
    [
      [2, 2],
      [3, 2],
      [2, 3],
    ],
    [2, 2],
  ),
  photo: tile("Photo", [0, 0, 2, 2], null, PHOTO),
  coder: tile("Coder Cards", [4, 2, 2, 2], "sky", BIG),
  neon: tile("Neon.ai Website", [4, 0, 2, 2], "indigo", BIG),
  tools: tile("Experience with", [0, 2, 2, 1], "lilac", [
    [2, 1],
    [3, 1],
    [1, 2],
    [2, 2],
  ]),
  resume: tile("Résumé", [0, 3, 1, 1], "rose", SMALL),
  socials: tile("Socials", [1, 3, 1, 1], "midnight", SMALL),
  athletics: tile("Running", [0, 4, 2, 2], null, PHOTO),
  syllabus: tile("Syllabus Analyzer", [2, 4, 2, 2], "teal", BIG),
  education: tile("Education", [3, 0, 1, 2], "lilac", MEDIUM),
  places: tile("Location", [2, 0, 1, 2], "indigo", MEDIUM),
  projects: tile("Projects", [4, 4, 1, 2], "butter", TALL),
  songs: tile("Song length study", [0, 0, 2, 2], "midnight", BIG),
  study: tile("Runner improvement study", [2, 4, 2, 2], "sage", BIG),
  ballot: tile("Small donors study", [4, 0, 2, 2], "midnight", BIG),
  methods: tile("Methods", [0, 2, 2, 2], "teal", BIG),
  tracker: tile("NCAA tracker", [4, 2, 2, 2], "rose", BIG),
  process: tile("Sketch to launch", [0, 0, 2, 2], "butter", BIG),
  redesign: tile("Before and after", [4, 0, 2, 2], "midnight", BIG),
  paces: tile("Split calculator", [0, 2, 2, 2], "amber", BIG),
  time: tile("Time visualizer", [0, 0, 2, 2], "lilac", BIG),
  history: tile("Spanish Inquisition", [0, 0, 2, 2], "midnight", BIG),
  archive: tile("Website archive", [0, 0, 2, 2], "indigo", BIG),
  contact: tile("Say hello", [5, 4, 1, 2], "amber", TALL),
};

export type TileId = keyof typeof TILES;
export const TILE_IDS = Object.keys(TILES) as TileId[];
export const isTile = (id: unknown): id is TileId =>
  typeof id === "string" && Object.hasOwn(TILES, id);
