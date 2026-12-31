// What is printed on the books. Red is the ink and green is the second color, so a
// book can change its colors without being printed again.
import { SECONDS } from "../../data/songs";
import { BOOKS, OLD, PROJECT_BOOKS, roundOf, type Book } from "./schoolBooks";

const WIDTH = 2048;
const HEIGHT = 4096;
const SPINE = { w: 512, h: 256 };
const COVER = { w: 512, h: 768 };
const INK = "#f00";
const ACCENT = "#0f0";
/** The books that show their covers. */
const FACES = [...PROJECT_BOOKS, OLD, OLD + 1, OLD + 2, OLD + 3];

type Box = [x: number, y: number, w: number, h: number];
const spineBox = (i: number): Box => [
  (i % 4) * SPINE.w,
  Math.floor(i / 4) * SPINE.h,
  SPINE.w,
  SPINE.h,
];
const coverBox = (i: number): Box | null => {
  const at = FACES.indexOf(i);
  return at < 0
    ? null
    : [
        (at % 4) * COVER.w,
        7 * SPINE.h + Math.floor(at / 4) * COVER.h,
        COVER.w,
        COVER.h,
      ];
};
const share = ([x, y, w, h]: Box) =>
  [x / WIDTH, y / HEIGHT, w / WIDTH, h / HEIGHT] as const;
/** Where a book's spine and cover are in the picture, 0 to 1. */
export const printOf = (i: number) => {
  const cover = coverBox(i);
  return { spine: share(spineBox(i)), cover: cover && share(cover) };
};

/** Breaks words into lines, and finds the largest type that fits. */
const setType = (
  g: CanvasRenderingContext2D,
  words: string,
  w: number,
  h: number,
  most: number,
  rows: number,
) => {
  const parts = words.split(" ");
  for (let size = most; ; size -= 2) {
    g.font = `800 condensed ${size}px Archivo, sans-serif`;
    const lines: string[] = [];
    let line = "";
    for (const part of parts) {
      const next = line ? `${line} ${part}` : part;
      if (line && g.measureText(next).width > w) {
        lines.push(line);
        line = part;
      } else line = next;
    }
    lines.push(line);
    const fits =
      lines.length <= rows &&
      lines.length * size * 0.98 <= h &&
      lines.every((l) => g.measureText(l).width <= w);
    if (fits || size < 20) return { lines, size };
  }
};

const spine = (g: CanvasRenderingContext2D, book: Book) => {
  const { w, h } = SPINE;
  // The picture is stretched onto the spine, so draw it in the spine's own shape.
  const tall = (book.size.t / book.size.l) * w;
  g.scale(1, h / tall);
  g.fillStyle = INK;
  for (const x of [26, 40, w - 46, w - 32]) g.fillRect(x, 0, 6, tall);
  // The title is in the second color, so that it can come and go.
  g.fillStyle = ACCENT;
  const { lines, size } = setType(g, book.name, w - 140, tall * 0.8, 64, 2);
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  lines.forEach((line, i) =>
    g.fillText(
      line,
      w / 2,
      tall / 2 + size * (0.355 + (i - (lines.length - 1) / 2) * 0.98),
    ),
  );
};

type Art = (g: CanvasRenderingContext2D, w: number, h: number) => void;
/** A drawing for each cover, in the space under its title. */
const ART: Record<string, Art> = {
  // Panels of a page
  "syllabus-analyzer": (g, w, h) => {
    const gap = 16;
    const half = (w - gap) / 2;
    const row = (h - gap * 2) / 4;
    g.fillStyle = ACCENT;
    g.fillRect(0, 0, w, row);
    g.fillRect(half + gap, row + gap, half, row * 2);
    g.fillStyle = INK;
    g.fillRect(0, row + gap, half, row * 2);
    g.fillStyle = ACCENT;
    g.fillRect(0, row * 3 + gap * 2, w, row);
  },
  // The 21 years of songs from the paper
  "tiktok-song-duration": (g, w, h) => {
    const step = w / SECONDS.length;
    SECONDS.forEach((s, i) => {
      const tall = ((s - 150) / 100) * h;
      g.fillStyle = i > 14 ? INK : ACCENT;
      g.fillRect(i * step, h - tall, step * 0.66, tall);
    });
  },
  // A cloud of runners, and the line through it
  "ncaa-performance-analysis": (g, w, h) => {
    g.fillStyle = ACCENT;
    for (let i = 1; i < 190; i++) {
      const a = (i * 0.754877) % 1;
      const b = (i * 0.569841) % 1;
      const y = h * (0.62 - a * 0.26 + (b - 0.5) * 0.72 * (1 - (a - 0.5) ** 2));
      g.beginPath();
      g.arc(8 + a * (w - 16), y, 6.5, 0, 7);
      g.fill();
    }
    g.strokeStyle = INK;
    g.lineWidth = 11;
    g.beginPath();
    g.moveTo(0, h * 0.62);
    g.lineTo(w, h * 0.36);
    g.stroke();
  },
  // Counties that give more and less
  "resource-allocation-model": (g, w, h) => {
    const across = 9;
    const step = w / across;
    const down = Math.floor(h / step);
    for (let y = 0; y < down; y++)
      for (let x = 0; x < across; x++) {
        const much =
          0.5 +
          0.5 * Math.sin(x * 0.9 + y * 0.35) * Math.cos(y * 0.75 - x * 0.2);
        const r = step * (0.12 + 0.36 * much);
        g.fillStyle = much > 0.72 ? INK : ACCENT;
        g.beginPath();
        g.arc((x + 0.5) * step, h - (y + 0.5) * step, r, 0, 7);
        g.fill();
      }
  },
  // A church door
  "medieval-history-capstone": (g, w, h) => {
    for (let i = 0; i < 6; i++) {
      const r = (w / 2) * (1 - i * 0.155);
      const top = h - (w / 2) * 1.02;
      g.fillStyle = i % 2 ? "#000" : i === 4 ? INK : ACCENT;
      g.beginPath();
      g.moveTo(w / 2 - r, h);
      g.lineTo(w / 2 - r, top);
      // Two arcs that meet in a point
      g.arc(w / 2 + r * 0.25, top, r * 1.25, Math.PI, Math.PI + 1.3694);
      g.arc(w / 2 - r * 0.25, top, r * 1.25, -1.3694, 0);
      g.lineTo(w / 2 + r, h);
      g.fill();
    }
  },
};

const cover = (g: CanvasRenderingContext2D, book: Book, i: number) => {
  const { w, h } = COVER;
  const tall = (book.size.l / book.size.d) * w;
  g.scale(1, h / tall);
  // The flat of the cover starts after the round of the spine.
  const left = (roundOf(book.size) / book.size.d) * w + 24;
  const wide = w - left - 30;
  const mine = i >= OLD;
  const { lines, size } = setType(
    g,
    book.name,
    wide,
    tall * (mine ? 0.7 : 0.4),
    mine ? 104 : 86,
    5,
  );
  g.fillStyle = INK;
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  lines.forEach((line, row) =>
    g.fillText(line, left, 44 + size * (0.74 + row * 0.98)),
  );
  if (!book.slug) {
    g.fillStyle = ACCENT;
    g.fillRect(left, tall - 74, wide, 30);
    return;
  }
  const from = 44 + size * (lines.length + 0.3);
  const room = Math.min(tall - from - 44, wide * 0.94);
  g.translate(left, tall - 44 - room);
  ART[book.slug](g, wide, room);
};

export const printBooks = () => {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#000";
  g.fillRect(0, 0, WIDTH, HEIGHT);
  const within = (box: Box, draw: () => void) => {
    g.save();
    g.beginPath();
    g.rect(...box);
    g.clip();
    g.translate(box[0], box[1]);
    draw();
    g.restore();
  };
  BOOKS.forEach((book, i) => {
    within(spineBox(i), () => spine(g, book));
    const box = coverBox(i);
    if (box) within(box, () => cover(g, book, i));
  });
  return canvas;
};
