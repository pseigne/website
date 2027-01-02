// Where each runner in the study goes, scene by scene, and the lines fitted to them.
import { FIRST, GAIN, SCHOOL, SCHOOLS } from "../../data/runners";
import { clamp, mix } from "./engine";

export const COUNT = FIRST.length;
export const hash = (i: number) => {
  const x = Math.sin(i * 127.1 + 3.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Seconds behind the winner of the 2025 NCAA 1500m final, for the first 11. */
export const GAPS = [
  0, 0.07, 0.16, 0.24, 0.32, 0.35, 0.38, 0.48, 0.62, 0.66, 0.68,
];
export const LAST_NAMES = [
  "Green",
  "Strand",
  "Kovacs",
  "Spencer",
  "Martin",
  "Crull",
  "Birnbaum",
  "Hackett",
  "Herger",
  "Witt",
  "McFarland",
];
/** Where each of them is across the track, 0 to 1. */
export const LANE = [
  0.42, 0.62, 0.24, 0.84, 0.5, 0.1, 0.7, 0.33, 0.93, 0.17, 0.57,
];
/** Roughly how fast a 1500m finishes, in meters per second. */
export const SPEED = 7.3;
/** Meters from the finish when the fastest runner's first 5k ends. The times are whole
 *  seconds, so they are spread out a little to not line up. */
export const TO_GO = FIRST.map(
  (time, i) => 5000 * (1 - FIRST[0] / (time + (i ? hash(i) : 0))),
);

const line = (x: number[], y: number[]) => {
  const mean = (list: number[]) => list.reduce((a, b) => a + b) / list.length;
  const [a, b] = [mean(x), mean(y)];
  const slope =
    x.reduce((sum, v, i) => sum + (v - a) * (y[i] - b), 0) /
    x.reduce((sum, v) => sum + (v - a) ** 2, 0);
  return (at: number) => b + slope * (at - a);
};
const degrees = (v: number) => `${v < 0 ? "−" : ""}${Math.abs(v)}°C`;
const minutes = (v: number) => `${v / 60}:00`;
/** What the runners get sorted by. `at` spreads out values that were rounded. */
const factor = (
  name: string,
  value: number[],
  from: number,
  to: number,
  ticks: number[],
  say: (v: number) => string,
  rounded = 0,
) => ({
  name,
  from,
  to,
  ticks,
  say,
  at: value.map((v, i) => v + (hash(i + 0.4) - 0.5) * rounded),
  /** The least squares line through all 4,720. */
  fit: line(value, GAIN),
});
const school = (column: number) => SCHOOL.map((i) => SCHOOLS[i][column]);
export const FACTORS = [
  factor("Winter temperature", school(0), -7, 22, [-5, 5, 15], degrees, 1),
  factor(
    "Elevation",
    school(1),
    -40,
    2320,
    [0, 1000, 2000],
    (v) => `${v.toLocaleString("en-US")} m`,
    16,
  ),
  factor("Acceptance rate", school(2), 1, 102, [25, 50, 75], (v) => `${v}%`, 1),
  factor("First 5k", FIRST, 780, 1330, [840, 960, 1080, 1200], minutes, 1),
];
export const START = FACTORS[3];

/** A small sample to learn from, no two with the same time, and another to be tested on,
 *  both picked at random. */
const picked = FIRST.map((_, i) => i)
  .filter((i) => FIRST[i] < 1320)
  .sort((a, b) => hash(a * 3 + 11) - hash(b * 3 + 11));
const times = new Set<number>();
export const LEARN = picked
  .filter((i) => {
    const known = times.has(FIRST[i]);
    times.add(FIRST[i]);
    return !known;
  })
  .slice(0, 120)
  .sort((a, b) => a - b);
export const NEW = picked.filter((i) => !LEARN.includes(i)).slice(0, 120);
/** A regression tree on the first 5k, split until every runner has their own leaf. With
 *  one factor that always ends in the same steps, halfway between neighboring times. */
export const TREE = LEARN.map((i) => ({ time: FIRST[i], gain: GAIN[i] }));
/** The straight line, fitted to the same 120. */
export const STRAIGHT = line(
  LEARN.map((i) => FIRST[i]),
  LEARN.map((i) => GAIN[i]),
);
export const treeAt = (time: number) =>
  TREE.reduce((best, leaf) =>
    Math.abs(leaf.time - time) < Math.abs(best.time - time) ? leaf : best,
  ).gain;

/** Test R² of each model, from the paper. */
export const MODELS: [name: string, share: number][] = [
  ["LASSO", 0.095],
  ["Best subset", 0.094],
  ["Gradient boosting", 0.084],
  ["Random forest", -0.065],
];
export const PER_LANE = COUNT / MODELS.length;

export type Layout = {
  x: Float32Array;
  y: Float32Array;
  /** When each dot sets off, 0 to 1. */
  wait: Float32Array;
  size: number;
};
export type Area = {
  wide: boolean;
  left: number;
  right: number;
  top: number;
  base: number;
};
/** Where the pictures go, under the words. */
export const areaOf = (w: number, h: number): Area => {
  const wide = w > 820;
  return {
    wide,
    left: wide ? 64 : 18,
    right: w - (wide ? 84 : 20),
    top: Math.max(h * 0.36, wide ? 236 : 252),
    base: h - (wide ? 62 : 46),
  };
};
/** The rest each scene starts at, counting the extra stops. */
const FROM = [0, 3, 5, 6, 7, 8, 9, 12, 13, 15, 17];
/** Where the story is, counted in rests. */
export const restAt = (p: number, stop: (scene: number) => number) => {
  const scene = Math.min(FROM.length - 1, Math.floor(p));
  return FROM[scene] + stop(scene) + p - scene;
};
/** The results of the race, and where the row of each runner is. */
export const resultsAt = ({ wide, left, right, top, base }: Area) => {
  const y = top - (wide ? 6 : 0);
  const row = Math.min(wide ? 42 : 34, (base + (wide ? 34 : 22) - y - 16) / 11);
  return { x: left, y, row, width: wide ? 620 : right - left };
};
/** The photo finish, turned so that the line in it stands on the finish line. */
export const finishPrint = ({ wide, left, right, top, base }: Area) => {
  const room = right - left;
  const height = Math.min(
    base - top - (wide ? 4 : 60),
    (room * (wide ? 0.6 : 1)) / (900 / 590),
  );
  const width = height * (900 / 590);
  const x = right - width - (wide ? 10 : 0);
  const y = base - height - (wide ? 0 : 8);
  return { x, y, width, height, turn: -3.35, line: x + width * 0.849 };
};
const LOW = -100;
const HIGH = 130;
const BIN = 5;
export const gainX = ({ left, right }: Area, gain: number) =>
  mix(left, right, (gain - LOW) / (HIGH - LOW));
export const gainY = ({ top, base }: Area, gain: number) =>
  mix(base, top, (gain + 100) / 240);
export const factorX = (
  { left, right, wide }: Area,
  { from, to }: { from: number; to: number },
  value: number,
) => mix(left + (wide ? 60 : 30), right, (value - from) / (to - from));
export const laneY = ({ top, base, wide }: Area, lane: number) => {
  const gap = wide ? clamp((base - top) * 0.075, 26, 34) : 24;
  const high = (base - top - gap * 4) / 4;
  return { from: top + gap + lane * (high + gap), high };
};
const empty = (size: number): Layout => ({
  x: new Float32Array(COUNT),
  y: new Float32Array(COUNT),
  wait: new Float32Array(COUNT),
  size,
});

/** Stacked by how much faster they got each year. */
export const pile = (area: Area): Layout => {
  const bins = GAIN.map((gain) => Math.floor(gain / BIN));
  const counts = new Map<number, number>();
  for (const bin of bins) counts.set(bin, (counts.get(bin) ?? 0) + 1);
  const most = Math.max(...counts.values());
  const width = gainX(area, BIN) - gainX(area, 0);
  const high = area.base - area.top;
  // As many next to each other as makes the dots sit evenly both ways.
  const uneven = (n: number) =>
    Math.abs(Math.log((width * 0.9) / n / (high / Math.ceil(most / n))));
  const across = [1, 2, 3, 4, 5, 6, 7].reduce((best, n) =>
    uneven(n) < uneven(best) ? n : best,
  );
  const part = (width * 0.9) / across;
  const row = high / Math.ceil(most / across);
  const layout = empty(Math.min(part, row) * 0.45);
  const filled = new Map<number, number>();
  for (let i = 0; i < COUNT; i++) {
    // Mixed up, so a pile isn't sorted from fast to slow.
    const k = (i * 1777) % COUNT;
    const n = filled.get(bins[k]) ?? 0;
    filled.set(bins[k], n + 1);
    layout.x[k] =
      gainX(area, bins[k] * BIN) + width * 0.05 + ((n % across) + 0.5) * part;
    const level = Math.floor(n / across);
    layout.y[k] = area.base - (level + 0.5) * row;
    layout.wait[k] = ((level * row) / high) * 0.7 + hash(k) * 0.3;
  }
  return layout;
};
/** Sorted by one factor, with improvement going up. */
export const cloud = (area: Area, index: number): Layout => {
  const layout = empty(area.wide ? 2.7 : 1.5);
  const chosen = FACTORS[index];
  for (let i = 0; i < COUNT; i++) {
    layout.x[i] = factorX(area, chosen, chosen.at[i]);
    layout.y[i] = gainY(area, GAIN[i] + hash(i + 0.7) - 0.5);
    layout.wait[i] = hash(i);
  }
  return layout;
};
/** Every runner from the start to the finish, all together or in a lane for each model. */
export const lanes = (area: Area, split: boolean): Layout => {
  const width = area.right - area.left;
  const { high, from: whole } = laneY(area, 0);
  const tall = (high + (area.base - whole) / 4) / 2;
  const rows = [5, 7, 8, 10, 14, 20].reduce((best, n) => {
    const off = (r: number) =>
      Math.abs(Math.log(tall / r / (width / (PER_LANE / r))));
    return off(n) < off(best) ? n : best;
  });
  const columns = Math.ceil(PER_LANE / rows);
  const from = area.left + width * 0.075;
  const step = (area.right - from) / columns;
  const layout = empty(Math.min(step, high / rows) * 0.4);
  for (let i = 0; i < COUNT; i++) {
    const place = Math.floor(i / MODELS.length);
    const lane = i % MODELS.length;
    const column = Math.floor(place / rows);
    const back = split ? Math.min(0, MODELS[lane][1]) : 0;
    layout.x[i] = from + (column + 0.5) * step + back * (area.right - from);
    const row = (place % rows) + 0.5;
    layout.y[i] = split
      ? laneY(area, lane).from + (row / rows) * high
      : whole + ((lane * rows + row) / rows / 4) * (area.base - whole);
    // The perfect score is taken back from the finish to the start.
    layout.wait[i] = split ? 1 - column / columns : hash(i);
  }
  return layout;
};
export const lanesFrom = ({ left, right }: Area) =>
  left + (right - left) * 0.075;

/** The runners at the line in the last picture. */
export const FEW = Math.round(COUNT / 100);
/** 99 percent of the runners as "99%", and the rest at the line. */
export const ninetyNine = (area: Area): Layout => {
  const zone = area.wide ? 74 : 34;
  const width = area.right - area.left - zone;
  const high = area.base - area.top;
  const g = document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true })!;
  // On a phone the narrow letters of the titles fill more of the window.
  const set = (size: number) => {
    g.font = area.wide
      ? `800 ${size}px Gabarito, sans-serif`
      : `800 ${size}px Archivo, sans-serif`;
    if (!area.wide) g.fontStretch = "extra-condensed";
  };
  set(100);
  const box = g.measureText("99%");
  const size =
    100 * Math.min(width / box.width, high / box.actualBoundingBoxAscent);
  g.canvas.width = Math.ceil(width);
  g.canvas.height = Math.ceil(high);
  set(size);
  // And they are drawn taller there.
  const tall = (box.actualBoundingBoxAscent * size) / 100;
  g.translate(0, high - 2);
  g.scale(1, area.wide ? 1 : Math.min(1.7, (high - 4) / tall));
  g.fillText("99%", 0, 0);
  const {
    data,
    width: w,
    height: h,
  } = g.getImageData(0, 0, g.canvas.width, g.canvas.height);
  const spots = (step: number) => {
    const found: [number, number][] = [];
    for (let x = step / 2; x < w; x += step)
      for (let y = step / 2; y < h; y += step)
        if (data[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 127)
          found.push([x, y]);
    return found;
  };
  let [small, big] = [1, 30];
  for (let i = 0; i < 14; i++) {
    const middle = (small + big) / 2;
    if (spots(middle).length >= COUNT - FEW) small = middle;
    else big = middle;
  }
  // Slightly fewer places than runners, so that none stays empty.
  const found = spots(big);
  const layout = empty(big * 0.41);
  const across = area.wide ? 3 : 2;
  const rows = Math.ceil(FEW / across);
  for (let i = 0; i < COUNT; i++) {
    layout.wait[i] = hash(i);
    if (i < FEW) {
      layout.x[i] =
        area.right - (Math.floor(i / rows) + 0.9) * (area.wide ? 13 : 8);
      layout.y[i] = area.top + (((i % rows) + 0.5) / rows) * high;
    } else {
      const spot =
        found[Math.floor(((i - FEW) / (COUNT - FEW)) * found.length)];
      layout.x[i] = area.left + spot[0];
      layout.y[i] = area.top + spot[1];
    }
  }
  return layout;
};
