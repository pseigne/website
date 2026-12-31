// The other syllabuses in the pile. Each is laid out its own way, with ordinary course
// policy text. They are drawn once and then only moved.

const TEXT: [string, string][] = [
  [
    "Office hours",
    "Office hours are held twice a week and by appointment. Please email at least a day ahead if you need another time.",
  ],
  [
    "Late work",
    "Late work loses ten percent for each day it is late. Nothing is accepted after the last day of class without a note.",
  ],
  [
    "Attendance",
    "You may miss two meetings without a penalty. After that, each absence lowers your participation grade.",
  ],
  [
    "Required materials",
    "The textbook is on reserve at the library. All of the other readings will be posted online a week before we discuss them.",
  ],
  [
    "Participation",
    "Come to class having done the reading and with at least one question. Discussion is part of your grade.",
  ],
  [
    "Exams",
    "There are two exams during the semester and a final. Makeup exams are only given for documented reasons.",
  ],
  [
    "Papers",
    "Papers are double spaced and submitted as a PDF before class starts. Include a list of the sources you used.",
  ],
  [
    "Email",
    "Put the course number in the subject line. I answer most messages within two days, but not on weekends.",
  ],
  [
    "Regrades",
    "Ask for a regrade in writing within one week of getting the work back. The whole assignment will be graded again.",
  ],
  [
    "Technology",
    "Laptops are fine for taking notes. Please keep your phone put away unless we are using it for an activity.",
  ],
  [
    "Group work",
    "You will be put in a group during the third week. Everyone in a group gets the same grade unless there is a problem.",
  ],
  [
    "Changes",
    "This schedule may change. Any changes will be announced in class and then posted on the course page.",
  ],
];
export const PAPER = [680, 880] as const;
const [W, H] = PAPER;
type G = CanvasRenderingContext2D;

const wrap = (
  g: G,
  text: string,
  x: number,
  y: number,
  w: number,
  lh: number,
) => {
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && g.measureText(next).width > w) {
      g.fillText(line, x, y);
      y += lh;
      line = word;
    } else line = next;
  }
  g.fillText(line, x, y);
  return y + lh;
};
const sheet = (g: G, color: string) => {
  g.fillStyle = color;
  g.fillRect(0, 0, W, H);
};

/** Typed on a typewriter, with everything numbered. */
const typed = (g: G) => {
  sheet(g, "#fbfbf8");
  g.fillStyle = "#26262a";
  g.font = '700 19px "Courier New", Courier, monospace';
  g.fillText("COURSE SYLLABUS", 60, 78);
  g.fillRect(60, 88, 172, 2);
  let y = 126;
  TEXT.forEach(([name, text], i) => {
    if (y > H - 90) return;
    g.font = '700 14px "Courier New", Courier, monospace';
    g.fillText(`${i + 1}. ${name.toUpperCase()}`, 60, y);
    g.font = '14px "Courier New", Courier, monospace';
    y = wrap(g, text, 96, y + 21, W - 160, 21) + 12;
  });
};
/** Nothing but a schedule. */
const table = (g: G) => {
  sheet(g, "#fff");
  g.fillStyle = "#1f3f77";
  g.fillRect(0, 0, W, 104);
  g.fillStyle = "#fff";
  g.font = "700 34px Arial, sans-serif";
  g.fillText("Course schedule", 40, 66);
  const at = [40, 116, 366, 540];
  const rows = [
    ["Introduction", "Chapter 1", ""],
    ["Reading the data", "Chapters 2 to 3", "Problem set 1"],
    ["Measurement", "Chapter 4", ""],
    ["Samples", "Chapters 5 to 6", "Problem set 2"],
    ["First exam", "Review sheet", "Exam 1"],
    ["Comparing groups", "Chapter 7", ""],
    ["Two variables", "Chapter 8", "Problem set 3"],
    ["No class", "", ""],
    ["Lines and slopes", "Chapters 9 to 10", ""],
    ["When models fail", "Handout", "Problem set 4"],
    ["Second exam", "Review sheet", "Exam 2"],
    ["Projects", "Posted online", "Draft"],
    ["Presentations", "", "Slides"],
    ["Review", "All chapters", ""],
  ];
  g.font = "700 14px Arial, sans-serif";
  g.fillStyle = "#c9d8f2";
  g.fillRect(40, 130, W - 80, 36);
  g.fillStyle = "#1f3f77";
  ["Week", "Topic", "Read before class", "Due"].forEach((name, i) =>
    g.fillText(name, at[i] + 10, 153),
  );
  rows.forEach((row, i) => {
    const y = 166 + i * 46;
    g.fillStyle = i % 2 ? "#eef3fb" : "#fff";
    g.fillRect(40, y, W - 80, 46);
    g.fillStyle = "#2b2b30";
    g.font = "700 14px Arial, sans-serif";
    g.fillText(String(i + 1), at[0] + 10, y + 28);
    g.font = "14px Arial, sans-serif";
    row.forEach((cell, c) => g.fillText(cell, at[c + 1] + 10, y + 28));
  });
  g.strokeStyle = "#9fb3d6";
  g.lineWidth = 1;
  g.strokeRect(40.5, 130.5, W - 81, 36 + rows.length * 46);
  for (const x of at.slice(1)) g.fillRect(x, 130, 1, 36 + rows.length * 46);
};
/** A photocopy that went through the scanner crooked. */
const scan = (g: G) => {
  sheet(g, "#d9d7d1");
  g.save();
  g.translate(18, -8);
  g.rotate(0.026);
  g.fillStyle = "#37363a";
  g.font = "700 27px Georgia, serif";
  g.fillText("Syllabus and class policies", 74, 96);
  let y = 140;
  for (const [name, text] of [...TEXT.slice(4), ...TEXT.slice(0, 3)]) {
    if (y > H - 80) break;
    g.font = "italic 700 15.5px Georgia, serif";
    g.fillText(`${name}.`, 74, y);
    g.font = "15.5px Georgia, serif";
    y = wrap(g, text, 74, y + 22, W - 160, 22) + 13;
  }
  g.restore();
  const edge = g.createLinearGradient(0, 0, 70, 0);
  edge.addColorStop(0, "#1a1a1ce0");
  edge.addColorStop(0.35, "#1a1a1c55");
  edge.addColorStop(1, "#1a1a1c00");
  g.fillStyle = edge;
  g.fillRect(0, 0, 70, H);
  g.fillStyle = "#1a1a1c";
  for (const at of [150, 440, 730]) {
    g.beginPath();
    g.arc(34, at, 11, 0, 7);
    g.fill();
  }
  for (let i = 0; i < 900; i++) {
    const x = (Math.sin(i * 91.7) * 9341.13) % 1;
    const z = (Math.sin(i * 37.3) * 7213.71) % 1;
    g.fillStyle = i % 3 ? "#2a2a2c66" : "#ffffff88";
    g.fillRect(Math.abs(x) * W, Math.abs(z) * H, 1.6, 1.6);
  }
};
/** Boxes and colors everywhere. */
const flyer = (g: G) => {
  sheet(g, "#fff6df");
  g.fillStyle = "#e2562f";
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(W, 0);
  g.lineTo(W, 132);
  g.lineTo(0, 196);
  g.fill();
  g.save();
  g.rotate(-0.09);
  g.fillStyle = "#fff";
  g.font = '700 46px "Trebuchet MS", Verdana, sans-serif';
  g.fillText("Welcome to class!", 26, 122);
  g.restore();
  const box = (
    i: number,
    x: number,
    y: number,
    w: number,
    h: number,
    bg: string,
    ink: string,
  ) => {
    g.fillStyle = bg;
    g.beginPath();
    g.roundRect(x, y, w, h, 20);
    g.fill();
    g.fillStyle = ink;
    g.font = '700 20px "Trebuchet MS", Verdana, sans-serif';
    g.fillText(TEXT[i][0], x + 20, y + 36);
    g.font = '15px "Trebuchet MS", Verdana, sans-serif';
    wrap(g, TEXT[i][1], x + 20, y + 62, w - 38, 21);
  };
  box(3, 34, 218, 366, 146, "#ffd257", "#3a2b06");
  box(0, 418, 176, 230, 224, "#2c7a5a", "#fff");
  box(10, 34, 382, 226, 216, "#5a4bb0", "#fff");
  box(2, 278, 418, 370, 142, "#fff", "#332a20");
  box(1, 278, 578, 212, 236, "#f5a6bd", "#401424");
  box(7, 34, 616, 226, 212, "#fff", "#332a20");
  box(5, 508, 578, 140, 262, "#8ccfe6", "#0d3340");
};
/** Slides, six to a page. */
const slides = (g: G) => {
  sheet(g, "#fff");
  for (let i = 0; i < 6; i++) {
    const x = 40 + (i % 2) * 310;
    const y = 48 + Math.floor(i / 2) * 272;
    g.fillStyle = "#f4f4f6";
    g.fillRect(x, y, 290, 218);
    g.strokeStyle = "#77777e";
    g.lineWidth = 1.5;
    g.strokeRect(x, y, 290, 218);
    g.fillStyle = "#8c1d2c";
    g.fillRect(x, y, 290, i ? 48 : 218);
    g.fillStyle = "#fff";
    g.font = `700 ${i ? 20 : 30}px Verdana, sans-serif`;
    if (i) g.fillText(TEXT[i + 4][0], x + 16, y + 32);
    else {
      g.fillText("How this", x + 22, y + 100);
      g.fillText("class works", x + 22, y + 138);
      continue;
    }
    g.fillStyle = "#2b2b30";
    g.font = "14px Verdana, sans-serif";
    wrap(g, TEXT[i + 4][1], x + 18, y + 80, 256, 23);
  }
};
/** Two narrow columns of small print. */
const dense = (g: G) => {
  sheet(g, "#fdfdfd");
  g.fillStyle = "#222226";
  g.textAlign = "center";
  g.font = '700 25px Palatino, "Palatino Linotype", Georgia, serif';
  g.fillText("Course policies", W / 2, 66);
  g.fillRect(48, 84, W - 96, 1);
  g.textAlign = "left";
  let y = 112;
  let x = 48;
  for (let i = 0; i < 40; i++) {
    const [name, text] = TEXT[(i * 5) % 12];
    if (y > H - 100) {
      if (x > 48) break;
      x = W / 2 + 12;
      y = 112;
    }
    g.font = '700 13px Palatino, "Palatino Linotype", Georgia, serif';
    g.fillText(name, x, y);
    g.font = '13px Palatino, "Palatino Linotype", Georgia, serif';
    y = wrap(g, text, x, y + 17, W / 2 - 62, 16.5) + 8;
  }
};
export const DRAWINGS = [table, dense, scan, flyer, slides, typed];

export const drawPaper = (canvas: HTMLCanvasElement, i: number) => {
  const sharp = Math.min(2, devicePixelRatio) * 0.8;
  canvas.width = W * sharp;
  canvas.height = H * sharp;
  const g = canvas.getContext("2d")!;
  g.scale(sharp, sharp);
  DRAWINGS[i](g);
};
