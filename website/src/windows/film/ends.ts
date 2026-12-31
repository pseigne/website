// What each window says before its film, in short, and after it.
import type { WindowId } from "../content";
import { restsOf } from "./engine";
import { SCENES } from "./scenes";

type Summary = {
  kind: string;
  title: string;
  text: string;
  facts: [big: string, label: string][];
};
type Conclusion = {
  title: string;
  text: string;
  /** Other windows to go to, and why. */
  more: [id: WindowId, why: string][];
};

export const SUMMARIES: Record<WindowId, Summary> = {
  songs: {
    kind: "Statistics paper, 2025",
    title: "TikTok & Song Duration",
    text: "I wanted to know if TikTok made hit songs shorter, so I compared the ones from before and after it launched. They’re about 35 seconds shorter now. They were already shrinking before that, though, so I can’t say it was only TikTok.",
    facts: [
      ["3:52", "Average hit through 2018"],
      ["3:17", "Average hit since 2019"],
      ["1,978", "Songs I compared"],
    ],
  },
  coder: {
    kind: "Product design and frontend, 2026",
    title: "Coder Cards",
    text: "A Coder Card looks at your code on GitHub and shows how you work on one card. I came up with the idea at Neon.ai, sketched it, built the first prototype and designed the frontend.",
    facts: [
      ["July", "My first sketch"],
      ["September", "We launched it"],
      ["3 interns", "Built it at Neon.ai"],
    ],
  },
  neon: {
    kind: "Website and brand design, 2026",
    title: "Neon.ai Website",
    text: "I redesigned Neon.ai’s website and designed its brand guidelines. I updated the old site first, but it still missed the mark, so I started over with what the site should say and then how it should look.",
    facts: [
      ["Thousands", "Of visitors a month"],
      ["December", "The new homepage"],
      ["In testing", "Against the old homepage"],
    ],
  },
  education: {
    kind: "Education",
    title: "Economics, then public policy",
    text: "I studied economics at Wisconsin, with minors in computer science and history. Now I’m at UVA for my master’s, in public policy. Five of my classes turned into projects, and you can open them from here.",
    facts: [
      ["2026", "Finished at Wisconsin"],
      ["2 minors", "Computer science, history"],
      ["2028", "When I finish at UVA"],
    ],
  },
  study: {
    kind: "Machine learning class project, 2026",
    title: "Predicting distance running improvement",
    text: "I tested if things like the weather and the school could predict how much a college runner improves. They mostly couldn’t. The best model explained 9.5% of it, and most of that came from how fast the runner already was.",
    facts: [
      ["4,720", "Runners in the 5k"],
      ["4 models", "Compared on new runners"],
      ["9.5%", "Explained by the best one"],
    ],
  },
  ballot: {
    kind: "Economics paper, 2026",
    title: "Beyond the Ballot Box",
    text: "I wanted to know who makes small political donations, and if the people there also vote. I matched donations with Census and turnout data for each county. Education predicted donations best, and the counties that give aren’t always the ones that vote.",
    facts: [
      ["58 million", "Rows of donations"],
      ["3,097", "Counties"],
      ["4 groups", "Each needs its own plan"],
    ],
  },
  tracker: {
    kind: "Design and development, 2026",
    title: "NCAA Qualification Tracker",
    text: "Only the top 16 in each event make indoor nationals, so the time you need keeps changing all season. I built a page that kept track of it. It stopped updating when TFRRS changed its policy, so now it’s an archive.",
    facts: [
      ["Top 16", "Make indoor nationals"],
      ["3:53.90", "The men’s mile cutoff in 2026"],
      ["2010", "The first season in the archive"],
    ],
  },
  syllabus: {
    kind: "Full stack development, 2026",
    title: "Syllabus Analyzer",
    text: "Every professor writes their syllabus differently. You upload yours, AI reads it, and every class ends up on the same kind of page, with the dates, the contacts and the grading in the same place.",
    facts: [
      ["Calendar", "Add every class to yours"],
      ["Contacts", "Save professors and TAs"],
      ["What if?", "See the grade you need"],
    ],
  },
  athletics: {
    kind: "Cross country and track",
    title: "Running",
    text: "I ran for Wisconsin for four years, and now I run for UVA while I get my master’s. I was All-Big Ten, and I was part of three Big Ten championship teams.",
    facts: [
      ["4:00.93", "My best mile, outdoors in 2024"],
      ["3 teams", "That won the Big Ten"],
      ["1500m", "NCAA First Round, 2024"],
    ],
  },
  paces: {
    kind: "Design and development, 2026",
    title: "Running Utilities",
    text: "As a runner, there were two things I kept having to work out with a calculator, and it got frustrating. So I built tools for them. I use them myself to hit my splits and to plan my weekly mileage.",
    facts: [
      ["59.65 s", "Each lap of a 4:00 mile"],
      ["Any track", "200m, 400m or your own"],
      ["Weekly", "Mileage planner included"],
    ],
  },
  time: {
    kind: "Design and development, 2026",
    title: "Time Progress Visualizer",
    text: "This is a quick project I made at the beginning of 2026 to learn how to work in web development, without any AI agents. It shows how much of the day, the year or even the millennium is over.",
    facts: [
      ["365 dots", "One for each day"],
      ["2 days", "To make it"],
      ["1,000 years", "The longest it goes"],
    ],
  },
  history: {
    kind: "Senior history capstone, 2025",
    title: "The Spanish Inquisition",
    text: "I was a history minor, and for my capstone I took a class on crime and punishment in the Middle Ages. I’d heard so much about the Spanish Inquisition in popular culture, like this Monty Python sketch, that I wanted to learn what it really was. You don’t need to know anything about it to follow along.",
    facts: [
      ["1478", "The year it started"],
      ["1834", "The year it ended"],
      ["99.3%", "Of those accused in Barcelona came from Jewish families"],
    ],
  },
  archive: {
    kind: "Design and development, 2021 to now",
    title: "Website Archive",
    text: "This is every version of my website, starting with the one I made in high school. I’ve redesigned it four times since then, and you can still open the old ones.",
    facts: [
      ["2021", "The first one, in high school"],
      ["5 versions", "Including the one you’re on"],
      ["No agents", "On the third one"],
    ],
  },
};

/** Education is a list of classes, so there is nothing to conclude. */
export const CONCLUSIONS: Partial<Record<WindowId, Conclusion>> = {
  songs: {
    title: "Hits got shorter either way",
    text: "The drop since TikTok launched is too big to be chance. Songs were already on their way down, though, so what I can’t tell you is how much of it is TikTok.",
    more: [
      ["study", "I used statistics on college runners too."],
      ["ballot", "This one is about who donates and who votes."],
    ],
  },
  coder: {
    title: "I learned what to leave out",
    text: "The first versions tried to show everything, and the final card shows a few things clearly. I made it with Roger Wiebe and Charlie Bailey, who built the side that reads your GitHub.",
    more: [
      ["neon", "Check out another project I did at Neon."],
      ["syllabus", "This app reads your syllabus for you."],
    ],
  },
  neon: {
    title: "It was more than just design",
    text: "I had to decide what goes first, which pages the site needs and what to back it all up with. I manage the site now, so I’m still working on it.",
    more: [
      ["coder", "Check out another project I did at Neon."],
      ["tracker", "This is another website I designed and built."],
    ],
  },
  study: {
    title: "Where you train doesn’t say much",
    text: "I didn’t find an ideal climate or an ideal kind of school. I did learn that a simple model can beat a complicated one when there is this much noise in the data.",
    more: [
      ["tracker", "This is what it takes to make nationals."],
      ["athletics", "I run too, so this is where the question came from."],
    ],
  },
  ballot: {
    title: "Giving and voting are different",
    text: "Education was the best sign of who donates, but a county that gives might not vote, and one that votes might not give. A campaign should look at both before it spends anything.",
    more: [
      ["songs", "I tested a hunch about hit songs here."],
      ["study", "I compared models here too, but for runners."],
    ],
  },
  tracker: {
    title: "The cutoff got a lot faster",
    text: "It took a 3:58.66 mile to make men’s nationals in 2013, and a 3:53.90 in 2026. The page doesn’t update anymore, but you can still look through every season back to 2010.",
    more: [
      ["study", "I tried to predict which runners improve."],
      ["paces", "This tells you the splits for a goal time."],
    ],
  },
  syllabus: {
    title: "What I’d like to add next",
    text: "I want it to warn you about weeks when a few big assignments land together, and to let you ask your syllabus questions. The long term goal is a phone app, and I’ve already made a prototype.",
    more: [
      ["coder", "This one reads your GitHub instead."],
      ["paces", "These are two smaller tools I made."],
    ],
  },
  athletics: {
    title: "I’m still running",
    text: "I run for UVA now while I work on my master’s. Running is also where the ideas for these two projects came from.",
    more: [
      ["tracker", "It kept track of who was making nationals."],
      ["paces", "It turns a goal time into lap splits."],
    ],
  },
  paces: {
    title: "I use these myself",
    text: "I made this project quickly, and I didn’t use any AI agents for it. Both tools run in your browser, so you can open the page and type in your own goal.",
    more: [
      ["athletics", "This is what I use them for."],
      ["time", "This is another small tool I made."],
    ],
  },
  time: {
    title: "This is where I started",
    text: "It’s only HTML, CSS and JavaScript, without a framework. Now it serves as a data point in my learning journey, since you can compare it with everything I’ve made after it.",
    more: [
      ["paces", "These are two more small tools."],
      ["tracker", "This is a bigger website I built later."],
    ],
  },
  history: {
    title: "It wasn’t only about religion",
    text: "The king and queen used a church court to go after people because of their ancestry, and they called it protecting the faith. My paper, A Heresy of Blood, goes through the laws and the trials, and it lists every source.",
    more: [
      ["study", "This is a project from another class of mine."],
      ["ballot", "This is a paper on donors and voters."],
    ],
  },
  archive: {
    title: "The old ones still work",
    text: "Mostly, at least. I kept them the way they were, so some of the pages were never finished and some of the links don’t go anywhere anymore.",
    more: [
      ["coder", "The themes and tiles on this site started here."],
      ["neon", "This is another website I redesigned."],
    ],
  },
};

/** The rest of its film a summary shows, for the ones that show a later one. Scrolling
 *  rewinds it to the first scene. The others open on a picture of their own. */
export const SHOWS: Partial<Record<WindowId, number>> = {
  songs: 3,
  education: 3,
  time: 2,
};

type Chapter = { name: string; stops?: number; beat?: boolean };
/** Everything a window scrolls through: the summary, its film, and the conclusion. */
export const CHAPTERS = Object.fromEntries(
  (Object.keys(SCENES) as WindowId[]).map((id) => [
    id,
    [
      { name: "Summary" },
      ...SCENES[id].map(({ title, name = title, stops, beat }) => ({
        name,
        stops,
        beat,
      })),
      ...(CONCLUSIONS[id] ? [{ name: "Conclusion" }] : []),
    ],
  ]),
) as Record<WindowId, Chapter[]>;
export const restsIn = (id: WindowId) => restsOf(CHAPTERS[id]);
