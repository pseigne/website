// Every tile's alternatives, and which one the homepage shows.
import { useSyncExternalStore } from "react";
import type { TileId } from "../board/tiles";
import type { Design } from "./kit";
import {
  ballotDesigns,
  methodDesigns,
  songDesigns,
  studyDesigns,
} from "./designs/data";
import {
  contactDesigns,
  paceDesigns,
  projectDesigns,
  resumeDesigns,
  socialDesigns,
  toolDesigns,
} from "./designs/links";
import {
  athleticsDesigns,
  educationDesigns,
  introDesigns,
  photoDesigns,
  placesDesigns,
} from "./designs/me";
import {
  coderDesigns,
  neonDesigns,
  processDesigns,
  redesignDesigns,
  syllabusDesigns,
  systemDesigns,
  trackerDesigns,
} from "./designs/work";

export const DESIGNS: Record<TileId, Design[]> = {
  intro: introDesigns,
  photo: photoDesigns,
  education: educationDesigns,
  places: placesDesigns,
  athletics: athleticsDesigns,
  coder: coderDesigns,
  neon: neonDesigns,
  redesign: redesignDesigns,
  process: processDesigns,
  system: systemDesigns,
  syllabus: syllabusDesigns,
  tracker: trackerDesigns,
  songs: songDesigns,
  study: studyDesigns,
  ballot: ballotDesigns,
  methods: methodDesigns,
  paces: paceDesigns,
  projects: projectDesigns,
  tools: toolDesigns,
  resume: resumeDesigns,
  socials: socialDesigns,
  contact: contactDesigns,
};

export type Picks = Partial<Record<TileId, string>>;
const KEY = "portfolio-tile-picks";
const listeners = new Set<() => void>();
function load(): Picks {
  try {
    const saved: Picks = JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {};
    return Object.fromEntries(
      (Object.keys(DESIGNS) as TileId[])
        .filter((id) => DESIGNS[id].some((d) => d.id === saved[id]))
        .map((id) => [id, saved[id]]),
    );
  } catch {
    return {};
  }
}
let picks = load();
/** Shows a design on the homepage. Without one, the tile goes back to the current design. */
export function pick(changes: Picks) {
  picks = Object.fromEntries(
    Object.entries({ ...picks, ...changes }).filter(([, design]) => design),
  );
  try {
    localStorage.setItem(KEY, JSON.stringify(picks));
  } catch {
    /* The picks still work until the page closes. */
  }
  listeners.forEach((tell) => tell());
}
export const clearPicks = () => {
  picks = {};
  pick({});
};
const subscribe = (tell: () => void) => {
  listeners.add(tell);
  return () => void listeners.delete(tell);
};
export const usePicks = () => useSyncExternalStore(subscribe, () => picks);
