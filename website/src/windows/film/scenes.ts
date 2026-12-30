// The words of each film, one entry per scene.
import type { WindowId } from "../content";

/** Each project's book cover. */
export const BOOK_COLORS: Record<string, string> = {
  "syllabus-analyzer": "#0f6b66",
  "tiktok-song-duration": "#2a4a86",
  "ncaa-performance-analysis": "#c9e265",
  "resource-allocation-model": "#f4b83f",
  "medieval-history-capstone": "#5b2a6e",
};
type Scene = {
  /** Slugs of the projects to link to. */
  projects?: string[];
  title: string;
  text: string;
  when?: string;
  crest?: string;
};
export const SCENES: Record<WindowId, Scene[]> = {
  songs: [
    {
      title: "Did TikTok make songs shorter?",
      text: "This is how long a hit song used to be. From 2004 to 2018, the songs on Billboard’s year end Hot 100 averaged 3 minutes and 52 seconds.",
    },
    {
      title: "Hits are now 35 seconds shorter",
      text: "TikTok launched in the U.S. in 2018. From 2019 to 2024, the average dropped to 3 minutes and 17 seconds.",
    },
    {
      title: "I checked 21 years of hits",
      text: "Each bar is the average length of that year’s top 100 songs, and the blue ones are after TikTok launched. I used 1,978 songs and got their lengths from Spotify.",
    },
    {
      title: "It isn’t a coincidence",
      text: "The white lines are the averages before and after TikTok launched. I ran a t-test on the two groups, and a gap this big would almost never happen by chance.",
    },
    {
      title: "It may not just be TikTok",
      text: "The blue line shows that songs were already getting shorter. They lost about 28 seconds between 2004 and 2017, before TikTok launched, so I can’t say it caused the whole drop.",
    },
  ],
  coder: [
    {
      title: "Your GitHub on one card",
      text: "Coder Cards looks at a sample of your code on GitHub and makes a card about how you work, like what time you code and which languages you use. This is my card for 2026.",
    },
    {
      when: "July",
      title: "I started with a sketch",
      text: "I drew the card by hand to work out what it should tell you, like which days you code, which languages you use and what kind of coder you are.",
    },
    {
      when: "July 22",
      title: "My first prototype",
      text: "I built this one with Cursor. It told you what type of coder you are, and I got The Mason, but it had almost no numbers from your actual code.",
    },
    {
      when: "September",
      title: "The card we launched",
      text: "I switched to a grid so that every stat has its own tile. I designed the frontend, and I made it with Roger Wiebe and Charlie Bailey at Neon.ai.",
    },
    {
      when: "Version 2",
      title: "I redesigned the tiles",
      text: "The numbers are bigger, there is less to read, and more of the tiles have a picture, like the laptop for work and life balance.",
    },
    {
      title: "Every tile I designed",
      text: "Each stat has a set of designs to pick from. Commits can be a terminal, an odometer or a bar chart, and work and life balance can be a laptop, a cat in an armchair or a pot of coffee.",
    },
    {
      when: "December",
      title: "Making the 2026 tiles",
      text: "These only show what you did this year, so I designed new ones with the year in them. Some spell 2026 out of dots, and on the blue one my profile picture is the zero.",
    },
    {
      title: "You can make it your own",
      text: "These are all versions of my card. You can drag the tiles where you want them and pick a different theme.",
    },
  ],
  neon: [
    {
      when: "June",
      title: "Redesigning Neon’s website",
      text: "This is what the homepage looked like when I started at Neon.ai. It wasn’t designed for phones, and it didn’t show who Neon is as a company.",
    },
    {
      when: "Summer",
      title: "Deciding what to say first",
      text: "The old headline listed four products before you knew what Neon does. I changed it to one idea, which is that you own the AI instead of renting it.",
    },
    {
      title: "Deciding which pages it needs",
      text: "The old site had six main pages, and none of them were about a single product. I added a page for each product and for each thing people build with it.",
    },
    {
      title: "Explaining the products",
      text: "The old site used names like CCAI and “local bare-metal” that a new visitor wouldn’t know. Now each product starts with a verb and a plain sentence about what it does.",
    },
    {
      title: "Picking what to back it up with",
      text: "The homepage now has facts that people can check, like the number of patents. The site also says which projects you can use today and which ones are still being built.",
    },
    {
      when: "November",
      title: "Neon’s brand guidelines",
      text: "I also designed the company’s brand guidelines. They cover the logo, the font for headlines and what each color is used for.",
    },
    {
      when: "December",
      title: "The new homepage",
      text: "This is the design now. Some visitors see this page and others see the old one, so we can tell which gets more people to contact the team.",
    },
  ],
  education: [
    {
      crest: "/logos/wisconsin.svg",
      when: "University of Wisconsin–Madison",
      title: "B.S. in economics",
      text: "Each book is a class I took for my major or for my minors in computer science and history. Five of them led to these projects:",
      projects: Object.keys(BOOK_COLORS),
    },
    {
      crest: "/logos/uva.ico",
      when: "University of Virginia",
      title: "Now I’m studying public policy",
      text: "These are the classes from my first semester at the Frank Batten School. I’ll be here until 2028, and I also run for UVA.",
    },
  ],
};
