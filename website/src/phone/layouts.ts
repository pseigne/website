// The phone layouts to choose between, and the tiles each one shows. Mockups: see PhoneLayout.tsx.
import { useSyncExternalStore } from "react";
import type { TileId } from "../board/tiles";
import type { VisitorId } from "../board/visitors";

export const PHONE_LAYOUTS = {
  today: {
    name: "Today",
    about: "One tile under the other, about four screens long.",
  },
  bento: {
    name: "Bento",
    about: "Two columns with big, tall and small tiles, like the big screen.",
  },
  pages: {
    name: "Pages",
    about:
      "One screen for each topic. Swipe sideways, or tap a topic at the bottom.",
  },
  full: {
    name: "Full screen",
    about: "One project fills the screen. Swipe up for the next one.",
  },
  stack: {
    name: "Stack",
    about: "Every project in one pile. Tap a card and it opens up.",
  },
  shelves: {
    name: "Shelves",
    about: "A row for each topic. Swipe a row to see more of it.",
  },
} as const;
export type PhoneLayoutId = keyof typeof PHONE_LAYOUTS;
export const PHONE_LAYOUT_IDS = Object.keys(PHONE_LAYOUTS) as PhoneLayoutId[];

/** Only the mockup shows them: build or run the site with VITE_PHONE_LAYOUTS=1. */
export const comparing = Boolean(import.meta.env.VITE_PHONE_LAYOUTS);
const KEY = "portfolio-phone-layout";
/** The comparison page names its frames, so that each one keeps its own layout. */
const framed = /^phone-(\w+)$/.exec(window.name)?.[1];
export const isFramed = framed !== undefined;
const known = (id: unknown): id is PhoneLayoutId =>
  typeof id === "string" && Object.hasOwn(PHONE_LAYOUTS, id);
const first = (): PhoneLayoutId => {
  if (!comparing) return "today";
  if (known(framed)) return framed;
  try {
    const saved = sessionStorage.getItem(KEY);
    if (known(saved)) return saved;
  } catch {
    /* It starts with the first one. */
  }
  return "bento";
};
let current = first();
const listeners = new Set<() => void>();
export function pickPhoneLayout(id: PhoneLayoutId) {
  current = id;
  try {
    sessionStorage.setItem(KEY, id);
  } catch {
    /* It still changes now. */
  }
  listeners.forEach((listener) => listener());
}
export const usePhoneLayout = () =>
  useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    () => current,
  );

/** Columns and rows in the phone's two-column bento. A row is 78px. */
export type Cell = [id: TileId, w: 1 | 2, h: number];
/** In reading order. Each one closes up without gaps. */
export const BENTO: Record<VisitorId, Cell[]> = {
  all: [
    ["intro", 2, 4],
    ["coder", 2, 3],
    ["photo", 1, 4],
    ["resume", 1, 2],
    ["socials", 1, 2],
    ["neon", 2, 3],
    ["songs", 2, 3],
    ["study", 1, 4],
    ["education", 1, 4],
    ["athletics", 2, 3],
    ["time", 1, 4],
    ["projects", 1, 4],
    ["tools", 1, 2],
    ["contact", 1, 2],
  ],
  design: [
    ["intro", 2, 4],
    ["coder", 2, 3],
    ["neon", 2, 3],
    ["tracker", 1, 4],
    ["resume", 1, 2],
    ["socials", 1, 2],
    ["redesign", 2, 3],
    ["process", 2, 3],
    ["syllabus", 1, 4],
    ["archive", 1, 4],
    ["projects", 2, 3],
    ["tools", 1, 2],
    ["contact", 1, 2],
  ],
  data: [
    ["intro", 2, 4],
    ["songs", 2, 3],
    ["study", 1, 4],
    ["resume", 1, 2],
    ["socials", 1, 2],
    ["ballot", 2, 3],
    ["methods", 2, 3],
    ["tracker", 1, 4],
    ["education", 1, 4],
    ["coder", 2, 3],
    ["projects", 1, 4],
    ["photo", 1, 2],
    ["contact", 1, 2],
  ],
  runner: [
    ["intro", 2, 4],
    ["athletics", 2, 3],
    ["tracker", 1, 4],
    ["study", 1, 4],
    ["paces", 2, 3],
    ["photo", 1, 4],
    ["resume", 1, 2],
    ["socials", 1, 2],
    ["education", 1, 4],
    ["projects", 1, 4],
    ["places", 1, 2],
    ["contact", 1, 2],
  ],
};

/** One screen for each topic, in two columns and twelve rows. */
export const PAGES: { id: VisitorId | "me"; name: string; cells: Cell[] }[] = [
  {
    id: "me",
    name: "Hi",
    cells: [
      ["intro", 2, 7],
      ["photo", 1, 5],
      ["resume", 1, 3],
      ["socials", 1, 2],
    ],
  },
  {
    id: "design",
    name: "Design",
    cells: [
      ["coder", 2, 4],
      ["neon", 2, 4],
      ["syllabus", 1, 4],
      ["archive", 1, 4],
    ],
  },
  {
    id: "data",
    name: "Data",
    cells: [
      ["songs", 2, 4],
      ["study", 1, 4],
      ["history", 1, 4],
      ["ballot", 2, 4],
    ],
  },
  {
    id: "runner",
    name: "Running",
    cells: [
      ["tracker", 2, 4],
      ["athletics", 2, 4],
      ["paces", 1, 4],
      ["places", 1, 4],
    ],
  },
  {
    id: "all",
    name: "More",
    cells: [
      ["time", 2, 4],
      ["education", 2, 4],
      ["projects", 1, 4],
      ["tools", 1, 2],
      ["contact", 1, 2],
    ],
  },
];

/** Projects one at a time, best first. The last screen has everything else. */
export const ONE_BY_ONE: TileId[] = [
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
  "athletics",
];
/** Where Doug's buttons go when every project is already on the page. */
export const START: Record<VisitorId, TileId> = {
  design: "coder",
  data: "songs",
  runner: "tracker",
  all: "coder",
};
export const REST: Cell[] = [
  ["photo", 1, 4],
  ["resume", 1, 2],
  ["socials", 1, 2],
  ["education", 2, 3],
  ["tools", 1, 2],
  ["contact", 1, 2],
];

export const SHELVES: { id: VisitorId; name: string; tiles: TileId[] }[] = [
  {
    id: "design",
    name: "Design and frontend",
    tiles: ["coder", "neon", "redesign", "syllabus", "process", "archive"],
  },
  {
    id: "data",
    name: "Data and research",
    tiles: ["songs", "study", "ballot", "methods", "history"],
  },
  {
    id: "runner",
    name: "Running",
    tiles: ["athletics", "tracker", "paces"],
  },
];
