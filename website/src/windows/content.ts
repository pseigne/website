// What the three mocked windows say. Facts come from the papers and from data/projects.ts.
import { coursework } from "../data/coursework";
import { projects } from "../data/projects";

export type WindowId = "songs" | "coder" | "education";
export const WINDOWS: Record<
  WindowId,
  {
    path: string;
    name: string;
    title: string;
    about: string;
    actions: { label: string; url: string }[];
  }
> = {
  songs: {
    path: "/projects/tiktok-song-duration",
    name: "Songs",
    title: "Hits got 35 seconds shorter.",
    about: "TikTok & Song Duration, a statistics paper from 2025",
    actions: [{ label: "Read the paper", url: "/documents/song-duration.pdf" }],
  },
  coder: {
    path: "/projects/coder-cards",
    name: "Coder Cards",
    title: "Your GitHub, as a card.",
    about: "Coder Cards, product design and frontend, 2026",
    actions: [{ label: "Make your card", url: "https://codercards.ai/" }],
  },
  education: {
    path: "/education",
    name: "Education",
    title: "Economics, then public policy.",
    about: "Two schools, and the classes behind my projects",
    actions: [],
  },
};
export const WINDOW_IDS = Object.keys(WINDOWS) as WindowId[];

const at = "/projects/coder-cards/";
export const VERSIONS = [
  {
    when: "July",
    title: "Two sketches",
    text: "I drew every stat in a box, then a phone version to see what people would look at first. That set the main rule: one idea per tile.",
    short: "Every stat in its own box",
    src: `${at}wireframe-v0.1-sketch.webp`,
    alt: "Hand-drawn phone wireframe for Coder Cards with notes in the margins",
    fit: "contain",
  },
  {
    when: "July 22",
    title: "One big persona",
    text: "The first prototype gave you a character on a tall gradient card. It looked good, but it held very little data.",
    short: "One persona, little data",
    src: `${at}card01-jul22.webp`,
    alt: "Early prototype, a tall purple and pink gradient card titled The Mason",
    fit: "contain",
  },
  {
    when: "August 13",
    title: "The grid",
    text: "Version 0.2 moved everything into a bento grid. It was the first version I showed the team.",
    short: "A grid, and the first team review",
    src: `${at}v0.2-aug13.webp`,
    alt: "Coder Cards version 0.2 arranged as a bento grid",
    fit: "cover",
  },
  {
    when: "Late August",
    title: "Numbers first",
    text: "Each tile now leads with its number. I calmed the colors and fixed the spacing on small screens.",
    short: "The number is the headline",
    src: `${at}v0.7-aug27.webp`,
    alt: "Coder Cards version 0.7 with pastel tiles and large numbers",
    fit: "cover",
  },
  {
    when: "September",
    title: "Launch",
    text: "Developers have made nearly 1,000 unique cards since it launched at codercards.ai.",
    short: "Live, with nearly 1,000 cards made",
    src: `${at}final-sep13.webp`,
    alt: "The Coder Card that shipped in September 2026",
    fit: "contain",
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
  "tiktok-song-duration": "Hits got 35 seconds shorter",
  "ncaa-performance-analysis": "What makes college runners improve",
  "resource-allocation-model": "Beyond the Ballot Box",
  "medieval-history-capstone": "A Heresy of Blood",
};
