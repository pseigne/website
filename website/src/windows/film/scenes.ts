// The words of each film, one entry per scene.
import type { WindowId } from "../content";

type Scene = { title: string; text: string; when?: string; crest?: string };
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
      text: "Coder Cards reads your code and shows what kind of developer you are. I came up with it, prototyped it and designed the frontend.",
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
      when: "August",
      title: "Then, one idea per tile.",
      text: "I moved everything into a grid, then kept fixing it: clearer numbers, calmer colors, better spacing. This is where it landed.",
    },
    {
      when: "September",
      title: "Nearly 1,000 cards.",
      text: "That’s how many developers have made since launch. I built it at Neon.ai with Roger Wiebe and Charlie Bailey.",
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
      title: "One came from Neon itself.",
      text: "The company holds 17 patents in conversational AI. So this one draws the page like a patent, on a quiet blueprint grid.",
    },
    {
      when: "October",
      title: "Now it’s being tested.",
      text: "The redesign runs against the old homepage, measured on how many visitors reach out to the team.",
    },
  ],
  education: [
    {
      crest: "/logos/wisconsin.svg",
      when: "University of Wisconsin–Madison",
      title: "Economics, with code and history.",
      text: "A B.S. in economics, with minors in computer science and history. These are the classes behind it.",
    },
    {
      crest: "/logos/wisconsin.svg",
      title: "Five of them became projects.",
      text: "Final papers and class assignments that I kept working on. Open any of them.",
    },
    {
      crest: "/logos/uva.ico",
      when: "University of Virginia",
      title: "Now, public policy.",
      text: "I’m in my first semester at the Frank Batten School, running for UVA at the same time.",
    },
  ],
};
