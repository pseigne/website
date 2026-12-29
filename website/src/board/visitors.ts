// Who is visiting, and the tiles each visitor gets.
import type { Rect, TileId } from "./tiles";

export const VISITORS = {
  design: {
    short: "Design",
    ask: "I’m hiring for design or frontend",
    gets: "Case studies, sketches and a brand guide",
  },
  data: {
    short: "Data",
    ask: "I’m hiring for data or research",
    gets: "Findings, charts and methods",
  },
  runner: {
    short: "Running",
    ask: "I’m a runner",
    gets: "Race video, NCAA tracker and split calculator",
  },
  all: {
    short: "Everything",
    ask: "Just looking around",
    gets: "A bit of everything",
  },
} as const;
export type VisitorId = keyof typeof VISITORS;
export const VISITOR_IDS = Object.keys(VISITORS) as VisitorId[];

type Layout = Partial<Record<TileId, Rect>>;
export const LAYOUTS: Record<VisitorId, Layout> = {
  all: {
    songs: [0, 0, 2, 2],
    photo: [2, 0, 1, 2],
    education: [3, 0, 1, 2],
    neon: [4, 0, 2, 2],
    tools: [0, 2, 1, 1],
    contact: [1, 2, 1, 1],
    resume: [0, 3, 1, 1],
    socials: [1, 3, 1, 1],
    intro: [2, 2, 2, 2],
    coder: [4, 2, 2, 2],
    athletics: [0, 4, 2, 2],
    study: [2, 4, 2, 2],
    projects: [4, 4, 1, 2],
    blog: [5, 4, 1, 2],
  },
  design: {
    process: [0, 0, 2, 2],
    coder: [2, 0, 2, 2],
    redesign: [4, 0, 2, 2],
    neon: [0, 2, 2, 2],
    intro: [2, 2, 2, 2],
    tracker: [4, 2, 2, 2],
    syllabus: [0, 4, 2, 2],
    tools: [2, 4, 1, 1],
    contact: [3, 4, 1, 1],
    resume: [2, 5, 1, 1],
    socials: [3, 5, 1, 1],
    education: [4, 4, 1, 2],
    projects: [5, 4, 1, 1],
    blog: [5, 5, 1, 1],
  },
  data: {
    songs: [0, 0, 2, 2],
    study: [2, 0, 2, 2],
    ballot: [4, 0, 2, 2],
    methods: [0, 2, 2, 2],
    intro: [2, 2, 2, 2],
    tracker: [4, 2, 2, 2],
    coder: [0, 4, 2, 2],
    photo: [2, 4, 1, 1],
    contact: [3, 4, 1, 1],
    resume: [2, 5, 1, 1],
    socials: [3, 5, 1, 1],
    education: [4, 4, 1, 2],
    projects: [5, 4, 1, 1],
    blog: [5, 5, 1, 1],
  },
  runner: {
    athletics: [0, 0, 4, 2],
    tracker: [4, 0, 2, 2],
    paces: [0, 2, 2, 2],
    intro: [2, 2, 2, 2],
    study: [4, 2, 2, 2],
    photo: [0, 4, 2, 2],
    places: [2, 4, 1, 1],
    contact: [3, 4, 1, 1],
    resume: [2, 5, 1, 1],
    socials: [3, 5, 1, 1],
    education: [4, 4, 1, 2],
    projects: [5, 4, 1, 1],
    blog: [5, 5, 1, 1],
  },
};
