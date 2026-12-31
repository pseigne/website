// The books in the education window: what they are, and every place they stand.
import { CLASS_PROJECTS, uva, wisconsin } from "../content";
import { BLOCK_COLORS } from "./scenes";

/** Short class names, in the order of data/coursework.ts. A course of two classes is two books. */
const NAMES = [
  ["Programming\u00a0I"],
  ["Programming\u00a0II"],
  ["Programming\u00a0III"],
  ["Computer Engineering"],
  ["Human-Computer Interaction"],
  ["Building User Interfaces"],
  ["Microeconomics", "Macroeconomics"],
  ["Intermediate Micro", "Intermediate Macro"],
  ["Statistics in\u00a0Economics"],
  ["Programming for Data"],
  ["Applied Econometrics"],
  ["Econometrics with AI"],
  ["Data Analysis & Big Data"],
  ["Digital Globe: GIS"],
  ["Calculus\u00a0I", "Calculus\u00a0II"],
  ["Linear Algebra"],
  ["Weimar & the Rise of Nazism"],
  ["Western Christianity"],
  ["First World War"],
  ["Early Medieval England"],
  ["Crime & Punishment"],
];
const CLASSES = wisconsin.groups
  .flatMap((group) => group.courses)
  .flatMap((course, i) => NAMES[i].map((name) => ({ name, course })));
export const OLD = CLASSES.length;

/** Along the spine, through the pages, and from the spine to the open side. */
export type Size = { l: number; t: number; d: number };
/** How deep the round of the spine is. */
export const roundOf = ({ t }: Size) => Math.min(0.13, t * 0.3);
export type Book = {
  name: string;
  size: Size;
  slug?: string;
  /** Hex colors of the cloth, the print and the second print color. */
  cloth: string;
  ink: string;
  accent: string;
};

const wobble = (i: number) => {
  const x = Math.sin(i * 91.7 + 4) * 43758.5453;
  return x - Math.floor(x);
};
/** Each stroke of the W is a pile of six. */
const EACH = 6;
const PILE = 4.1;
const LONG = 1.4;
const DEEP = 0.96;
const LEAN = 0.3;
const STEP = 1.32;
/** Stroke, thickness and height up the pile of each book. */
const PLACES = CLASSES.map((_, i) => {
  const stroke = Math.floor(i / EACH);
  const thick = (k: number) => 0.86 + 0.28 * wobble(k);
  let all = 0;
  let below = 0;
  for (let k = stroke * EACH; k < (stroke + 1) * EACH; k++) {
    all += thick(k);
    if (k < i) below += thick(k);
  }
  const t = (thick(i) / all) * PILE;
  return { stroke, t, up: (below / all) * PILE + t / 2 };
});

const ACCENTS: Record<string, string> = {
  "syllabus-analyzer": "#8fe0d2",
  "tiktok-song-duration": "#8fc1ff",
  "ncaa-performance-analysis": "#5d7a10",
  "resource-allocation-model": "#c4501b",
  "medieval-history-capstone": "#f0a6c8",
};
export const BOOKS: Book[] = [
  ...CLASSES.map(({ name, course }, i): Book => {
    const slug = CLASS_PROJECTS.find((made) => made.course === course)?.project
      .slug;
    return {
      name,
      size: { l: LONG, t: PLACES[i].t - 0.012, d: DEEP },
      slug,
      cloth: slug ? BLOCK_COLORS[slug][0] : "#fffaf2",
      ink: slug ? BLOCK_COLORS[slug][1] : "#b8050b",
      accent: slug ? ACCENTS[slug] : "#b8050b",
    };
  }),
  ...uva.groups[0].courses.map(({ title }, i): Book => ({
    name: title.replace(/ I$/, "\u00a0I"),
    size: { l: 2.16, t: 0.44, d: 1.46 },
    cloth: ["#e57200", "#fffaf2", "#fffaf2", "#e57200"][i],
    ink: ["#ffffff", "#232d4b", "#232d4b", "#ffffff"][i],
    accent: ["#232d4b", "#e57200", "#e57200", "#232d4b"][i],
  })),
];
export const PROJECT_BOOKS = BOOKS.flatMap(({ slug }, i) => (slug ? [i] : []));

/** Where a book is: x, y, z, a quaternion, and its scale. */
export type Pose = Float32Array;
type V3 = [number, number, number];
export const pose = () => new Float32Array([0, 0, 0, 0, 0, 0, 1, 1]);

/** The turn that takes a book's own axes to these. */
const axes = (x: V3, y: V3, z: V3): number[] => {
  const trace = x[0] + y[1] + z[2];
  if (trace > -0.99) {
    const w = Math.sqrt(1 + trace) / 2;
    return [
      (y[2] - z[1]) / (4 * w),
      (z[0] - x[2]) / (4 * w),
      (x[1] - y[0]) / (4 * w),
      w,
    ];
  }
  return [0, 0, 1, 0];
};
/** Turns `out` by an angle around an axis of the world. */
export const spin = (
  out: Pose,
  ax: number,
  ay: number,
  az: number,
  angle: number,
) => {
  const s = Math.sin(angle / 2);
  const w = Math.cos(angle / 2);
  const [x, y, z] = [ax * s, ay * s, az * s];
  const [, , , bx, by, bz, bw] = out;
  out[3] = w * bx + x * bw + y * bz - z * by;
  out[4] = w * by - x * bz + y * bw + z * bx;
  out[5] = w * bz + x * by - y * bx + z * bw;
  out[6] = w * bw - x * bx - y * by - z * bz;
};
/** Moves `out` part of the way to another place, turning the short way round. */
export const toward = (out: Pose, to: Pose, t: number) => {
  if (t <= 0) return;
  for (const i of [0, 1, 2, 7]) out[i] += (to[i] - out[i]) * t;
  const dot = out[3] * to[3] + out[4] * to[4] + out[5] * to[5] + out[6] * to[6];
  const sign = dot < 0 ? -1 : 1;
  let length = 0;
  for (let i = 3; i < 7; i++) {
    out[i] += (to[i] * sign - out[i]) * t;
    length += out[i] * out[i];
  }
  length = Math.sqrt(length);
  for (let i = 3; i < 7; i++) out[i] /= length;
};
const make = (at: V3, turn: number[], tilt = 0, scale = 1) => {
  const p = pose();
  p.set(at);
  p.set(turn, 3);
  p[7] = scale;
  if (tilt) spin(p, 0, 0, 1, tilt);
  return p;
};
const FLAT = [0, 0, 0, 1];
/** Front cover to the camera, the right way up. */
const COVER = axes([0, -1, 0], [0, 0, 1], [-1, 0, 0]);
/** Standing on a shelf, spine to the camera. */
const SHELVED = axes([0, -1, 0], [1, 0, 0], [0, 0, 1]);

const FOOT = (PILE / 2) * Math.cos(LEAN) + (LONG / 2) * Math.sin(LEAN);
export const W_SIZE = {
  w: 3 * STEP + PILE * Math.sin(LEAN) + LONG * Math.cos(LEAN),
  h: FOOT * 2,
};
/** The W: four leaning piles, the ones that lean right standing behind the others. */
export const LETTER = PLACES.map(({ stroke, up }, i) => {
  const lean = stroke % 2 ? -LEAN : LEAN;
  const along = up - PILE / 2;
  // Nobody piles books perfectly.
  const slip = (wobble(i + 50) - 0.5) * 0.07;
  return make(
    [
      (stroke - 1.5) * STEP - Math.sin(lean) * along + Math.cos(lean) * slip,
      FOOT + Math.cos(lean) * along + Math.sin(lean) * slip,
      (stroke % 2 ? -0.5 : 0.5) + (wobble(i + 80) - 0.5) * 0.06,
    ],
    FLAT,
    lean,
  );
});
/** The five that led to projects, pulled out of the W. */
export const PULLED = LETTER.map((from) => {
  const p = from.slice();
  p[2] = 1.35;
  return p;
});

/** The finished shelf: one row, or two shorter ones on a phone. */
const shelfOf = (rows: number, scale: number) => {
  const each = OLD / rows;
  const tall = LONG * scale;
  const wide = (from: number, to: number) =>
    BOOKS.slice(from, to).reduce((a, { size }) => a + size.t + 0.012, 0) *
    scale;
  return {
    w: wide(0, each),
    h: tall * rows,
    poses: BOOKS.slice(0, OLD).map(({ size }, i) => {
      const row = Math.floor(i / each);
      // Every row is as wide as the first
      const fill = wide(0, each) / wide(row * each, (row + 1) * each);
      return make(
        [
          (wide(row * each, i) + (size.t * scale) / 2) * fill -
            wide(0, each) / 2,
          tall * (rows - row - 0.5),
          0,
        ],
        SHELVED,
        0,
        scale,
      );
    }),
  };
};
export const SHELF = shelfOf(1, 0.36);
export const SHORT_SHELF = shelfOf(2, 0.5);

/** The V, from two books for each stroke, standing on the shelf, which is at 0. */
const V_LEAN = 0.34;
const V_PILE = 2 * 2.18;
const V_WIDE = 1.46;
const V_FOOT =
  (V_PILE / 2) * Math.cos(V_LEAN) + (V_WIDE / 2) * Math.sin(V_LEAN);
const V_STEP = V_PILE * Math.sin(V_LEAN) + 0.62;
export const V_SIZE = {
  w: V_STEP + V_PILE * Math.sin(V_LEAN) + V_WIDE * Math.cos(V_LEAN),
  h: V_FOOT * 2,
};
export const VIRGINIA = [0, 1, 2, 3].map((i) => {
  const right = i > 1;
  const lean = right ? -V_LEAN : V_LEAN;
  const along = (i % 2 ? -1 : 1) * (V_PILE / 4);
  return make(
    [
      (right ? 0.5 : -0.5) * V_STEP - Math.sin(lean) * along,
      V_FOOT + Math.cos(lean) * along,
      right ? 0.02 : -0.44,
    ],
    COVER,
    lean,
  );
});

/** The five covers, two rows on a wide window and on a phone. */
const COVER_W = DEEP + 0.3;
const COVER_H = LONG + 0.28;
export const COVERS_SIZE = { w: COVER_W * 3 - 0.3, h: COVER_H * 2 - 0.28 };
export const COVERS = PROJECT_BOOKS.map((_, i) => {
  const top = i < 3;
  return make(
    [
      (top ? i - 1 : i - 3.5) * COVER_W,
      FOOT + (top ? 0.5 : -0.5) * COVER_H,
      3.4,
    ],
    COVER,
  );
});
export const MIDDLE = FOOT;
