// The syllabus itself. Every fact is from the CS571 demo that ships with the app.
// [key|words] marks a phrase the app pulls out; the same words are followed to the end.

type Kind = "title" | "sub" | "h" | "p" | "li" | "row";
type Block = { kind: Kind; text: string; wide?: true };

export const BLOCKS: Block[] = [
  { kind: "title", text: "[code|CS571] [title|Building User Interfaces]" },
  {
    kind: "sub",
    text: "[school|University of Wisconsin-Madison] • [term|Spring 2026]",
  },
  { kind: "h", text: "Course description" },
  {
    kind: "p",
    text: "Introduces software development of user interfaces (UIs). Build competence in implementing UIs using state-of-the-art UI paradigms, capturing and responding to different forms of user input, and utilizing platform-specific UI development APIs, frameworks, and tools. Students earn [credits|3] credits. [hours|Approximately 6 hours per week expected outside of class time.]",
  },
  { kind: "h", text: "Lectures" },
  {
    kind: "p",
    text: "One lecture meets [s0|Tuesday 08:00 - 09:15] and [s1|Thursday 08:00 - 09:15]. The other meets [s2|Tuesday 09:30 - 10:45] and [s3|Thursday 09:30 - 10:45]. TopHat is required for attendance.",
  },
  { kind: "h", text: "Learning outcomes", wide: true },
  {
    kind: "li",
    text: "Program front-end user-facing software elements using state-of-the-art programming languages, frameworks, and libraries.",
    wide: true,
  },
  {
    kind: "li",
    text: "Engage in design thinking to ideate and communicate UI design solutions.",
    wide: true,
  },
  {
    kind: "li",
    text: "Prototype and develop UIs for web, mobile, and VUIs.",
    wide: true,
  },
  { kind: "h", text: "Late work" },
  {
    kind: "p",
    text: "Students have 10 late days for homework; each day late beyond this incurs a 10% penalty. No late submissions for ICAs and web project milestones beyond one day are accepted, with a 5% penalty per hour.",
  },
  { kind: "h", text: "Exams and deadlines" },
  {
    kind: "p",
    text: "[due|Web Project Proposal March 4], [mid|Midterm Exam March 12], [fin|Final Exam May 3].",
  },
  { kind: "h", text: "Grading" },
  {
    kind: "p",
    text: "Grades use [scheme|Cumulative Points]. The total is [w0|Homework 34%], [w1|Midterm Exam 20%], [w2|In-Class Activities 10%], [w3|Web Project 10%], [w5|Attendance 1%] and [w4|Final Exam 25%]. The lowest ICA is dropped. The scale is [g0|A 94% - 100%], [g1|AB 88% - 93.99%], [g2|B 82% - 87.99%], [g3|BC 76% - 81.99%], [g4|C 70% - 75.99%], [g5|D 60% - 69.99%] and [g6|F 0% - 59.99%].",
  },
  { kind: "h", text: "Academic integrity" },
  {
    kind: "p",
    text: "AI use is restricted on homework and ICAs. AI is permitted for the web project, but students must be able to explain their work.",
  },
  { kind: "h", text: "Accommodations", wide: true },
  {
    kind: "p",
    text: "Students requiring accommodations must inform the instructor by week three or as soon as possible, for timely implementation of necessary accommodations.",
    wide: true,
  },
  { kind: "h", text: "Schedule of topics", wide: true },
  ...[
    "Week 1/Intro to CS571 & Design Thinking/HW0, ICA A",
    "Week 2/Web Dev Basics 1 & Web Dev Basics 2/HW1",
    "Week 3/Web Dev Basics 3 & Visual Design/HW2, ICA B",
    "Week 4/Web Dev 1 & Web Design/HW3, ICA C",
    "Week 5/Web Dev 2 & Interaction Design/HW4, ICA D",
    "Week 6/Web Dev 3 & Expert Evaluation/HW5, ICA E",
    "Week 7/Web Dev 4 & Accessibility/HW6, ICA F",
  ].map((text): Block => ({ kind: "row", text, wide: true })),
];

/** The same fields for every class, and the phrases that go in each. */
export const FIELDS: [name: string, keys: string[], columns: number][] = [
  ["Course", ["code", "title"], 0],
  ["School", ["school"], 0],
  ["Semester", ["term"], 0],
  ["Credits", ["credits"], 0],
  ["Work", ["hours"], 0],
  ["Lectures", ["s0", "s1", "s2", "s3"], 2],
  ["Dates", ["due", "mid", "fin"], 0],
  ["Grading", ["scheme"], 0],
  ["Weights", ["w0", "w1", "w2", "w3", "w4", "w5"], 3],
  ["Scale", ["g0", "g1", "g2", "g3", "g4", "g5", "g6"], 3],
];

/** Lowest percent for each letter, best first. */
export const SCALE: [string, number][] = [
  ["A", 94],
  ["AB", 88],
  ["B", 82],
  ["BC", 76],
  ["C", 70],
  ["D", 60],
  ["F", 0],
];
/** What counts, in points out of 100. The final is last. */
export const WEIGHTS: [key: string, points: number][] = [
  ["w0", 34],
  ["w1", 20],
  ["w2", 10],
  ["w3", 10],
  ["w5", 1],
  ["w4", 25],
];
/** The example: 92% on everything before the final. The app's calculator gives the
 * same scores for it: 100% on the final for an A, 76% for an AB, 52% for a B. */
export const SO_FAR = 0.92;
export const EARNED = 75 * SO_FAR;
export const FINAL = 25;

export type Word = {
  text: string;
  /** Sits right against the word before it. */
  glue: boolean;
  key?: string;
  /** Which word of its phrase it is. */
  at: number;
  /** Only there once it is markdown: #, ##, | */
  mark: boolean;
  cell: number;
};
export type Para = { kind: Kind; words: Word[] };

export const read = (wide: boolean): Para[] =>
  BLOCKS.filter((block) => wide || !block.wide).map(({ kind, text }) => {
    const words: Word[] = [];
    const add = (word: Partial<Word> & { text: string }) =>
      words.push({ glue: false, at: 0, mark: false, cell: 0, ...word });
    if (kind === "title") add({ text: "#", mark: true });
    if (kind === "h") add({ text: "##", mark: true });
    if (kind === "li") add({ text: "-" });
    const cells = kind === "row" ? text.split("/") : [text];
    cells.forEach((cell, c) => {
      if (kind === "row") add({ text: "|", mark: true, cell: c });
      let tight = false;
      for (const part of cell.split(/(\[[^\]]+\])/)) {
        if (!part) continue;
        const [, key, inside] = part.match(/^\[(\w+)\|(.+)\]$/) ?? [];
        [...(inside ?? part).matchAll(/\S+/g)].forEach(([word], at) =>
          add({
            text: word,
            key,
            at,
            cell: c,
            glue: at === 0 && tight && !/^\s/.test(part),
          }),
        );
        tight = !/\s$/.test(part);
      }
    });
    if (kind === "row") add({ text: "|", mark: true, cell: cells.length - 1 });
    return { kind, words };
  });
