// Every window: where it is, and where it leads. Facts come from the papers and from data/projects.ts.
import { coursework } from "../data/coursework";
import { projects } from "../data/projects";

export type WindowId =
  | "songs"
  | "coder"
  | "neon"
  | "education"
  | "study"
  | "ballot"
  | "tracker"
  | "syllabus"
  | "athletics"
  | "paces"
  | "time"
  | "history"
  | "archive";
export const WINDOWS: Record<
  WindowId,
  {
    path: string;
    name: string;
    /** For the list of all projects, if the title of its summary is too long there. */
    short?: string;
    title: string;
    about: string;
    actions: { label: string; url: string }[];
  }
> = {
  songs: {
    path: "/projects/tiktok-song-duration",
    name: "Songs",
    title: "Did TikTok make songs shorter?",
    about: "TikTok & Song Duration, a statistics paper from 2025",
    actions: [{ label: "Read the paper", url: "/documents/song-duration.pdf" }],
  },
  coder: {
    path: "/projects/coder-cards",
    name: "Coder Cards",
    title: "Your GitHub on one card",
    about: "Coder Cards, product design and frontend, 2026",
    actions: [{ label: "Make your card", url: "https://codercards.ai/" }],
  },
  neon: {
    path: "/projects/neon-ai",
    name: "Neon.ai",
    title: "Redesigning Neon’s website",
    about: "Neon.ai, website design, 2026",
    actions: [{ label: "See it live", url: "https://neon.ai/v2/home" }],
  },
  education: {
    path: "/education",
    name: "Education",
    short: "Education",
    title: "Economics, then public policy",
    about: "Two schools, and the classes behind my projects",
    actions: [],
  },
  study: {
    path: "/projects/ncaa-performance-analysis",
    name: "Runners",
    short: "Distance Running Study",
    title: "Can you predict who gets faster?",
    about:
      "NCAA Performance Trend Analysis, a machine learning project from 2026",
    actions: [
      {
        label: "See the code",
        url: "https://github.com/pseigne/tffrs-scraper",
      },
      { label: "Seasonal analysis", url: "/legacy/pages/seasonal_eda.html" },
      {
        label: "Distance analysis",
        url: "/legacy/pages/tffrs_distance_eda.html",
      },
    ],
  },
  ballot: {
    path: "/projects/resource-allocation-model",
    name: "Donors",
    title: "Where should a campaign spend?",
    about: "Beyond the Ballot Box, an economics paper from 2026",
    actions: [
      { label: "Read the paper", url: "/documents/resource-allocation.pdf" },
      {
        label: "See the analysis",
        url: "/documents/resource-allocation-analysis.html",
      },
    ],
  },
  tracker: {
    path: "/projects/tfrrs-monitor",
    name: "NCAA tracker",
    short: "NCAA Tracker",
    title: "Who makes nationals?",
    about: "NCAA TF Qualification Monitor, design and development, 2026",
    actions: [
      {
        label: "Open the archive",
        url: "https://pierceseigne.com/ncaa-indoor-qualification/",
      },
      {
        label: "See the code",
        url: "https://github.com/pseigne/ncaa-indoor-qualification",
      },
    ],
  },
  syllabus: {
    path: "/projects/syllabus-analyzer",
    name: "Syllabus",
    title: "Every syllabus is different",
    about: "Syllabus Analyzer, full-stack development, 2026",
    actions: [{ label: "Try the analyzer", url: "/syllabus-analyzer/" }],
  },
  athletics: {
    path: "/athletics",
    name: "Running",
    title: "From Wisconsin to UVA",
    about: "Cross country and track at Wisconsin and UVA",
    actions: [
      {
        label: "Find me on Strava",
        url: "https://www.strava.com/athletes/17706858",
      },
    ],
  },
  paces: {
    path: "/projects/running-utilities",
    name: "Splits",
    title: "What pace do I need?",
    about: "Running Utilities, design and development, 2026",
    actions: [
      {
        label: "Open the calculator",
        url: "/running-utilities/#track-splits",
      },
      { label: "Mileage planner", url: "/running-utilities/#weekly-mileage" },
      {
        label: "See the code",
        url: "https://github.com/pseigne/running-utilities",
      },
    ],
  },
  time: {
    path: "/projects/time-progress",
    name: "Time",
    title: "How much of this year is over?",
    about: "Time Progress Visualizer, design and development, 2026",
    actions: [
      {
        label: "Open the visualizer",
        url: "https://pierceseigne.com/time-progress-visualizer/",
      },
      {
        label: "See the code",
        url: "https://github.com/pseigne/time-progress-visualizer",
      },
    ],
  },
  history: {
    path: "/projects/medieval-history-capstone",
    name: "History",
    title: "Was the Inquisition about faith?",
    about: "A Heresy of Blood, my senior history capstone, 2025",
    actions: [
      { label: "Read the paper", url: "/documents/spanish-inquisition.pdf" },
    ],
  },
  archive: {
    path: "/archive",
    name: "Archive",
    title: "Every version of this website",
    about: "My website from 2021 to now",
    actions: [
      { label: "Open version 1", url: "/archive/v1/index.html" },
      { label: "Version 2", url: "/archive/v2/Home/index.html" },
      { label: "Version 3", url: "/legacy/index.html" },
    ],
  },
};
/** The list of all projects, in order. */
export const WINDOW_GROUPS: [name: string, ids: WindowId[]][] = [
  ["Web apps", ["coder", "syllabus", "paces", "tracker", "time"]],
  ["Websites", ["neon", "archive"]],
  ["Data analysis", ["songs", "ballot", "study"]],
  ["Writing", ["history"]],
  ["About me", ["education", "athletics"]],
];
export const WINDOW_IDS = WINDOW_GROUPS.flatMap(([, ids]) => ids);
/** The window at an address, if there is one. */
export const windowAt = (path: string) =>
  WINDOW_IDS.find(
    (id) =>
      WINDOWS[id].path ===
      // The archive is a project too, under its old address.
      (/^\/projects\/portfolio-(archive|v1)$/.test(path) ? "/archive" : path),
  );

const at = "/projects/coder-cards/";
export const VERSIONS = [
  {
    when: "July",
    title: "Two sketches",
    text: "I drew every stat in a box, then a phone version to see what people would look at first. That set the main rule: one idea per tile.",
    src: `${at}wireframe-v0.1-sketch.webp`,
    alt: "Hand-drawn phone wireframe for Coder Cards with notes in the margins",
  },
  {
    when: "July 22",
    title: "One big persona",
    text: "The first prototype gave you a character on a tall gradient card. It looked good, but it held very little data.",
    src: `${at}card01-jul22.webp`,
    alt: "Early prototype, a tall purple and pink gradient card titled The Mason",
  },
  {
    when: "August 13",
    title: "The grid",
    text: "Version 0.2 moved everything into a bento grid. It was the first version I showed the team.",
    src: `${at}v0.2-aug13.webp`,
    alt: "Coder Cards version 0.2 arranged as a bento grid",
  },
  {
    when: "Late August",
    title: "Numbers first",
    text: "Each tile now leads with its number. I calmed the colors and fixed the spacing on small screens.",
    src: `${at}v0.7-aug27.webp`,
    alt: "Coder Cards version 0.7 with pastel tiles and large numbers",
  },
  {
    when: "September",
    title: "Launch",
    text: "This is the card that went live at codercards.ai in early September.",
    src: `${at}final-sep13.webp`,
    alt: "The Coder Card that shipped in September 2026",
  },
] as const;

const neon = "/projects/neon-ai/";
export const DIRECTION_BOARDS = [
  ["01-living-patent", "Living Patent"],
  ["02-swiss-industrial", "Swiss Industrial"],
  ["03-research-journal", "Research Journal"],
  ["04-dimensional-night", "Dimensional Night"],
  ["05-warm-document", "Warm Document"],
  ["06-dimensional-patent", "Dimensional Patent"],
].map(([file, name]) => ({ src: `${neon}${file}.webp`, name }));
export const NEON_STEPS = [
  {
    when: "June",
    title: "The site I started with",
    text: "It wasn’t built for phones, and it didn’t show who Neon is as a company.",
    src: `${neon}june-2026-hero.webp`,
    alt: "Neon.ai homepage in June 2026",
  },
  {
    when: "Summer",
    title: "I updated it, and it still missed",
    text: "The problem sat deeper than anything I was changing. So I stopped patching and started over.",
    src: `${neon}summer-2026-hero.webp`,
    alt: "My first update of the Neon.ai homepage, with a purple hero",
  },
  {
    title: "Six directions, side by side",
    text: "I mocked up the same homepage six ways before building anything, from a Swiss grid to a research journal.",
    boards: true,
  },
  {
    title: "The one that fit",
    text: "Neon holds 17 patents in conversational AI. Dimensional Patent draws the page like one, on a quiet blueprint grid.",
    src: DIRECTION_BOARDS[5].src,
    alt: "The Dimensional Patent homepage concept",
  },
  {
    when: "October",
    title: "The redesign, now in testing",
    text: "It runs against the old homepage in an A/B test, measured on how many visitors reach out to the team.",
    src: `${neon}redesign-oct-2026.webp`,
    alt: "Redesigned Neon.ai homepage with large headlines on a blueprint grid",
  },
] as const;

export const [uva, wisconsin] = coursework;
/** Every class that became a project, newest first. */
export const CLASS_PROJECTS = wisconsin.groups
  .flatMap((group) => group.courses)
  .flatMap((course) =>
    (course.projects ?? []).map((slug) => ({
      course,
      project: projects.find((item) => item.slug === slug)!,
    })),
  );
export const SHORT_NAMES: Record<string, string> = {
  "syllabus-analyzer": "Syllabus Analyzer",
  "tiktok-song-duration": "TikTok & Song Duration",
  "ncaa-performance-analysis": "Predicting distance running improvement",
  "resource-allocation-model": "Beyond the Ballot Box",
  "medieval-history-capstone": "The Spanish Inquisition",
};
