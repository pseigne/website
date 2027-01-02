// Every tile's alternatives, and which one the homepage shows.
import { useSyncExternalStore } from "react";
import { TILE_IDS, type TileId } from "../board/tiles";
import type { Design } from "./kit";
import {
  ballotDesigns,
  methodDesigns,
  songDesigns,
  studyDesigns,
} from "./designs/data";
import {
  ballotNext,
  songNext,
  studyNext,
  trackerNext,
} from "./designs/next-data";
import {
  athleticsNext,
  contactNext,
  paceNext,
  projectNext,
  syllabusNext,
} from "./designs/next-work";
import {
  ballotThird,
  coderThird,
  neonThird,
  songThird,
  studyThird,
  syllabusThird,
  trackerThird,
} from "./designs/third";
import { POSTERS } from "./designs/bleed";
import { MORE_POSTERS } from "./designs/bleedMore";
import { NEW_POSTERS } from "./designs/bleedNew";
import { LATEST_POSTERS } from "./designs/bleedLatest";
import { PROJECTS } from "./designs/project";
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
  trackerDesigns,
} from "./designs/work";

/** Full bleed versions to choose from. See Versions.tsx. */
export const FIFTH: Partial<Record<TileId, Design[]>> = {
  ...POSTERS,
  ...MORE_POSTERS,
  neon: [...POSTERS.neon, ...LATEST_POSTERS.neon],
  redesign: [...MORE_POSTERS.redesign, ...LATEST_POSTERS.redesign],
  process: [...MORE_POSTERS.process, ...NEW_POSTERS.process],
  places: [...MORE_POSTERS.places, ...NEW_POSTERS.places],
  projects: [...MORE_POSTERS.projects, ...NEW_POSTERS.projects],
};
/** Every project in one format, with a question as the headline. */
export const FOURTH: Partial<Record<TileId, Design[]>> = PROJECTS;
/** The third round, for the tiles still being worked on. */
export const THIRD: Partial<Record<TileId, Design[]>> = {
  coder: coderThird,
  neon: neonThird,
  songs: songThird,
  study: studyThird,
  ballot: ballotThird,
  tracker: trackerThird,
  syllabus: syllabusThird,
};
/** The second round. */
export const SECOND: Partial<Record<TileId, Design[]>> = {
  athletics: athleticsNext,
  songs: songNext,
  study: studyNext,
  ballot: ballotNext,
  tracker: trackerNext,
  syllabus: syllabusNext,
  paces: paceNext,
  projects: projectNext,
  contact: contactNext,
};
/** The first round: four designs for every tile there was then. */
export const FIRST: Partial<Record<TileId, Design[]>> = {
  intro: introDesigns,
  photo: photoDesigns,
  education: educationDesigns,
  places: placesDesigns,
  athletics: athleticsDesigns,
  coder: coderDesigns,
  neon: neonDesigns,
  redesign: redesignDesigns,
  process: processDesigns,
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
export const designsOf = (id: TileId) => [
  ...(FIFTH[id] ?? []),
  ...(FOURTH[id] ?? []),
  ...(THIRD[id] ?? []),
  ...(SECOND[id] ?? []),
  ...(FIRST[id] ?? []),
];

/** A design's id for each tile. An empty id is the tile as it was before the library. */
export type Picks = Partial<Record<TileId, string>>;
/** What the homepage shows until someone picks something else. */
export const CHOSEN: Picks = {
  songs: "project",
  study: "dots",
  ballot: "sweep",
  tracker: "project",
  syllabus: "project",
  paces: "project",
  coder: "project",
  neon: "paint",
  history: "project",
  time: "project",
  archive: "project",
  intro: "bubble",
  education: "crests",
  places: "cville",
  athletics: "race",
  process: "steps",
  redesign: "split",
  methods: "shapes",
  projects: "snips",
  tools: "doors",
  resume: "grab",
  socials: "columns",
  contact: "copy",
};
export const chosenFor = (id: TileId, picks: Picks) =>
  picks[id] ?? CHOSEN[id] ?? "";

// Named for the project cards, so picks saved before them no longer count.
const KEY = "portfolio-project-picks";
const listeners = new Set<() => void>();
function load(): Picks {
  try {
    const saved: Picks = JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {};
    return Object.fromEntries(
      TILE_IDS.filter(
        (id) =>
          saved[id] === "" || designsOf(id).some((d) => d.id === saved[id]),
      ).map((id) => [id, saved[id]]),
    );
  } catch {
    return {};
  }
}
let picks = load();
/** Shows designs on the homepage, in this browser only. */
export function pick(changes: Picks) {
  picks = Object.fromEntries(
    Object.entries({ ...picks, ...changes }).filter(
      ([id, design]) => design !== (CHOSEN[id as TileId] ?? ""),
    ),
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
