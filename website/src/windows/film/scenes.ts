// The words of each film, one entry per scene.
import type { WindowId } from "../content";

type Scene = {
  /** Slug of a project to link to. */
  project?: string;
  title: string;
  text: string;
  when?: string;
  crest?: string;
};
export const SCENES: Record<WindowId, Scene[]> = {
  songs: [
    {
      title: "Hits got 35 seconds shorter.",
      text: "This is the average hit before TikTok: 3 minutes and 52 seconds. Each line is one second.",
    },
    {
      title: "Since 2019, it stops here.",
      text: "The average hit now runs 3:17. The last 35 seconds are gone.",
    },
    {
      title: "I timed 21 years of hits.",
      text: "Billboard’s 100 biggest songs of each year, with lengths from Spotify: 1,978 songs in all.",
    },
    {
      title: "Too big a gap to be luck.",
      text: "I compared the songs before and after with a t-test. It came out at 17.2, and anything past 2 is usually enough.",
    },
    {
      title: "But it started before TikTok.",
      text: "Hits had already lost about 28 seconds by 2017. The timing fits TikTok, but it doesn’t prove TikTok did it.",
    },
  ],
  coder: [
    {
      title: "Your GitHub, as a card.",
      text: "Coder Cards reads your code and shows what kind of developer you are. I came up with it, prototyped it and designed the frontend. This is my 2026.",
    },
    {
      when: "July",
      title: "It started on paper.",
      text: "I drew every stat I wanted, then worked out what someone would look at first.",
    },
    {
      when: "July 22",
      title: "First, one big persona.",
      text: "The first prototype gave you a character on a tall gradient card. It looked good, but it told you very little.",
    },
    {
      when: "September",
      title: "Then, one idea per tile.",
      text: "That rule made the card that launched. Developers have made nearly 1,000 since. I built it at Neon.ai with Roger Wiebe and Charlie Bailey.",
    },
    {
      when: "Version 2",
      title: "Every tile, redrawn.",
      text: "Bigger numbers, fewer words, and drawings that show you the stat. You can drag the tiles around and change the theme.",
    },
    {
      when: "December",
      title: "No two have to match.",
      text: "Every card here is mine, made from the same GitHub. You pick the layout and the theme.",
    },
  ],
  neon: [
    {
      when: "June",
      title: "Neon’s website, from the ground up.",
      text: "This is the site I started with. It wasn’t built for phones, and it didn’t show who Neon is.",
    },
    {
      when: "Summer",
      title: "I updated it. It still missed.",
      text: "The problem sat deeper than anything I was changing. So I stopped patching and started over.",
    },
    {
      title: "Six directions, side by side.",
      text: "I mocked up the same homepage six ways before building anything, from a Swiss grid to a research journal.",
    },
    {
      when: "October",
      title: "One came from Neon itself.",
      text: "The company holds 17 patents in conversational AI. So this one draws the page like a patent, on a quiet blueprint grid.",
    },
    {
      when: "November",
      title: "Then I wrote the rules down.",
      text: "I designed Neon’s brand guidelines. One typeface for headlines, and three colors that each have one job.",
    },
    {
      when: "December",
      title: "Now the site follows them.",
      text: "The new homepage is being tested against the old one, measured on how many visitors reach out to the team.",
    },
  ],
  education: [
    {
      crest: "/logos/wisconsin.svg",
      when: "University of Wisconsin–Madison",
      title: "Economics, with code and history.",
      text: "A B.S. in economics, with minors in computer science and history. Five of these classes turned into projects.",
    },
    {
      when: "Building User Interfaces",
      title: "An app that reads your syllabus.",
      text: "Drop in any syllabus and AI turns it into the same clear page, with every due date and the grade you still need.",
      project: "syllabus-analyzer",
    },
    {
      when: "Statistics: Measurement in Economics",
      title: "Songs that keep getting shorter.",
      text: "I timed 1,978 hits and compared the ones before and after TikTok. The average lost 35 seconds.",
      project: "tiktok-song-duration",
    },
    {
      when: "Econometrics with AI & Machine Learning",
      title: "What makes runners improve?",
      text: "Nothing I tested. Across 7,105 athlete and event records, temperature, altitude and how selective a school is had almost no link to who got faster.",
      project: "ncaa-performance-analysis",
    },
    {
      when: "Data Analysis and Big Data",
      title: "Who votes, and who gives?",
      text: "I sorted 3,097 counties by who turns out and who makes small donations, so a campaign knows what to ask for in each one.",
      project: "resource-allocation-model",
    },
    {
      when: "Crime & Punishment in the Middle Ages",
      title: "Heresy, by blood.",
      text: "My capstone argues that the Spanish Inquisition served the state, and came to judge people by their ancestors instead of their beliefs.",
      project: "medieval-history-capstone",
    },
    {
      crest: "/logos/uva.ico",
      when: "University of Virginia",
      title: "Now, public policy.",
      text: "Economics taught me to look at the data. Policy makes me ask who it affects. I’m at the Frank Batten School until 2028, and I run for UVA.",
    },
  ],
};
