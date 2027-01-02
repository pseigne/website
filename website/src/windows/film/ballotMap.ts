// Every county as a piece of its own: its outline, its numbers, and how to draw
// thousands of them at once, on the map or on the way to somewhere else.
import file from "../../data/counties.json?url";
import { clamp, mix } from "./engine";

export type Rgb = [number, number, number];
/** A place on the map to a place in the window, as canvas transforms have it. */
export type Matrix = [number, number, number, number, number, number];
export type Counties = {
  n: number;
  name: string[];
  pop: Float32Array;
  votes: Float32Array;
  gives: Float32Array;
  dem: Float32Array;
  rep: Float32Array;
  /** 0 votes, 1 gives, 2 both, 3 neither. */
  group: Uint8Array;
  /** The middle of each county, on the map. */
  x: Float32Array;
  y: Float32Array;
  /** All outlines, as x, y from the county's middle. */
  points: Float32Array;
  /** Where each outline starts in `points`, and each county's first outline. */
  rings: Uint32Array;
  first: Uint32Array;
  /** Its main outline in a few even steps, and the circle those steps turn into. */
  shape: Float32Array;
  round: Float32Array;
  steps: Uint32Array;
};
/** The part of the map that has counties on it. */
export const MAP = { x: 14, y: 8, w: 948, h: 602 };
const MIDDLE = [MAP.x + MAP.w / 2, MAP.y + MAP.h / 2];

type Row = [
  name: string,
  group: number,
  pop: number,
  votes: number,
  gives: number,
  dem: number,
  rep: number,
  outline: string,
];
/** Points are stored as steps from the one before, in tenths. */
const decode = (text: string) => {
  const points: number[] = [];
  const at = [0, 0];
  let value = 0;
  let shift = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i) - 63;
    value |= (code & 31) << shift;
    shift += 5;
    if (code >= 32) continue;
    const axis = points.length % 2;
    at[axis] += value & 1 ? ~(value >> 1) : value >> 1;
    points.push(at[axis] / 10);
    value = shift = 0;
  }
  return points;
};
const middleOf = (p: number[]) => {
  let area = 0;
  let x = 0;
  let y = 0;
  for (let i = 0; i < p.length; i += 2) {
    const j = (i + 2) % p.length;
    const cross = p[i] * p[j + 1] - p[j] * p[i + 1];
    area += cross;
    x += (p[i] + p[j]) * cross;
    y += (p[i + 1] + p[j + 1]) * cross;
  }
  return [x / (3 * area), y / (3 * area), Math.sign(area)];
};
/** `count` points, evenly spaced along an outline. */
const evenly = (p: number[], count: number) => {
  const size = p.length / 2;
  const far = [0];
  for (let i = 0; i < size; i++) {
    const j = (i + 1) % size;
    far.push(
      far[i] + Math.hypot(p[j * 2] - p[i * 2], p[j * 2 + 1] - p[i * 2 + 1]),
    );
  }
  let i = 0;
  return Array.from({ length: count }, (_, k) => {
    const want = (k / count) * far[size];
    while (far[i + 1] < want) i++;
    const j = (i + 1) % size;
    const t = (want - far[i]) / (far[i + 1] - far[i] || 1);
    return [mix(p[i * 2], p[j * 2], t), mix(p[i * 2 + 1], p[j * 2 + 1], t)];
  });
};
let loading: Promise<Counties> | undefined;
export const loadCounties = () =>
  (loading ??= fetch(file)
    .then((response) => response.json())
    .then(unpack));
const unpack = (states: [string, Row[]][]): Counties => {
  const rows = states.flatMap(([, list]) => list);
  const column = (at: 2 | 3 | 4 | 5 | 6, scale: number) =>
    Float32Array.from(rows, (row) => row[at] / scale);
  const points: number[] = [];
  const rings: number[] = [];
  const first: number[] = [];
  const shape: number[] = [];
  const round: number[] = [];
  const steps: number[] = [];
  const xs: number[] = [];
  const ys: number[] = [];
  for (const row of rows) {
    const outlines = row[7].split(" ").map(decode);
    const [x, y, turn] = middleOf(outlines[0]);
    xs.push(x);
    ys.push(y);
    first.push(rings.length);
    for (const outline of outlines) {
      rings.push(points.length);
      outline.forEach((v, i) => points.push(v - (i % 2 ? y : x)));
    }
    steps.push(shape.length);
    // Counties with more people become bigger circles, which need more steps.
    const count = row[2] > 400000 ? 24 : row[2] > 90000 ? 12 : 8;
    const even = evenly(outlines[0], count);
    const start = Math.atan2(even[0][1] - y, even[0][0] - x);
    even.forEach(([px, py], k) => {
      const angle = start + (turn * k * Math.PI * 2) / count;
      shape.push(px - x, py - y);
      round.push(Math.cos(angle), Math.sin(angle));
    });
  }
  rings.push(points.length);
  first.push(rings.length - 1);
  steps.push(shape.length);
  return {
    n: rows.length,
    name: states.flatMap(([state, list]) =>
      list.map(([name]) => `${name}, ${state}`),
    ),
    group: Uint8Array.from(rows, (row) => row[1]),
    pop: column(2, 1),
    votes: column(3, 1000),
    gives: column(4, 100),
    dem: column(5, 100),
    rep: column(6, 100),
    x: Float32Array.from(xs),
    y: Float32Array.from(ys),
    points: Float32Array.from(points),
    rings: Uint32Array.from(rings),
    first: Uint32Array.from(first),
    shape: Float32Array.from(shape),
    round: Float32Array.from(round),
    steps: Uint32Array.from(steps),
  };
};

/** Puts the map's middle at x, y. `tilt` lays it down, seen from above at an angle. */
export const lay = (
  x: number,
  y: number,
  scale: number,
  tilt = 0,
  low = 0.5,
): Matrix => {
  const turn = tilt * -0.3;
  const flat = mix(1, low, tilt);
  const a = Math.cos(turn) * scale;
  const b = Math.sin(turn) * scale * flat;
  const c = -Math.sin(turn) * scale;
  const d = Math.cos(turn) * scale * flat;
  const [mx, my] = MIDDLE;
  return [a, b, c, d, x - a * mx - c * my, y - b * mx - d * my];
};
export const rgb = (hex: string): Rgb => {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
export const blend = (a: Rgb, b: Rgb, t: number): Rgb => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
];
export const css = (c: Rgb, alpha = 1) =>
  `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${alpha})`;
/** The same few numbers for the same county every time. */
export const hash = (i: number) => {
  const x = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Eight equal parts of the counties, from the least to the most. */
export const levels = (values: Float32Array) => {
  const order = Array.from(values.keys()).sort((a, b) => values[a] - values[b]);
  const level = new Uint8Array(values.length);
  order.forEach((id, i) => {
    level[id] = Math.floor((i / values.length) * 8);
  });
  return level;
};
/** Neighbors in time: a few counties of one color that move at about the same moment. */
type Chunk = { ids: number[]; low: number; high: number; home?: Path2D };
/** Counties that are the same color, so they can be filled together. */
export type Batch = { from: number; to: number; chunks: Chunk[] };
/** Groups the counties by two colors. `wait` is when each one moves, from 0 to 1. */
export const batches = (
  from: Uint8Array,
  to: Uint8Array,
  wait: Float32Array,
): Batch[] => {
  const found = new Map<number, number[]>();
  from.forEach((a, i) => {
    const key = a * 16 + to[i];
    if (!found.has(key)) found.set(key, []);
    found.get(key)!.push(i);
  });
  return [...found].map(([key, ids]) => {
    ids.sort((a, b) => wait[a] - wait[b]);
    const chunks: Chunk[] = [];
    for (let i = 0; i < ids.length; i += 48) {
      const some = ids.slice(i, i + 48);
      chunks.push({ ids: some, low: wait[some[0]], high: wait[some.at(-1)!] });
    }
    return { from: key >> 4, to: key & 15, chunks };
  });
};
const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];
/** Fills counties that are in their place, from a path made once. */
const fillHome = (
  g: CanvasRenderingContext2D,
  all: Counties,
  chunk: Chunk,
  m: Matrix,
  line: number,
) => {
  if (!chunk.home) {
    chunk.home = new Path2D();
    for (const id of chunk.ids) trace(chunk.home, all, id, IDENTITY);
  }
  g.save();
  g.transform(...m);
  g.fill(chunk.home);
  g.lineWidth = line / Math.hypot(m[0], m[1]);
  g.stroke(chunk.home);
  g.restore();
};
/**
 * Draws a batch in the colors set on the canvas, each county as big as `sizeOf` says
 * for its wait. `drop` is how far above its place a county of no size is.
 */
export const grow = (
  g: CanvasRenderingContext2D,
  all: Counties,
  { chunks }: Batch,
  m: Matrix,
  wait: Float32Array,
  sizeOf: (wait: number) => number,
  drop = 0,
) => {
  g.beginPath();
  for (const chunk of chunks) {
    const low = sizeOf(chunk.low);
    const high = sizeOf(chunk.high);
    if (low === 0 && high === 0) continue;
    if (low === 1 && high === 1) continue;
    for (const id of chunk.ids) {
      const size = sizeOf(wait[id]);
      if (size > 0)
        sketch(g, all, id, m, size, (size - 1) * drop * (0.4 + hash(id) * 0.6));
    }
  }
  g.fill();
  g.lineWidth = 0.7;
  g.stroke();
  for (const chunk of chunks)
    if (sizeOf(chunk.low) === 1 && sizeOf(chunk.high) === 1)
      fillHome(g, all, chunk, m, 0.7);
};
/** Draws a batch on its way from the map (t is 0) to its spots (t is 1). */
export const flight = (
  g: CanvasRenderingContext2D,
  all: Counties,
  { chunks }: Batch,
  m: Matrix,
  spots: Spots,
  t: number,
  lift: number,
) => {
  const line = spots.square ? mix(0.7, 0, t) : 0.6;
  g.beginPath();
  for (const chunk of chunks) {
    if (t <= chunk.low * WAIT) fillHome(g, all, chunk, m, 0.7);
    else for (const id of chunk.ids) fly(g, all, id, m, spots, t, lift);
  }
  g.fill();
  if (!line) return;
  g.lineWidth = line;
  g.stroke();
};
/**
 * Adds a county at its place on the map to the path, at `size` of its full size.
 * Outlines end with a line to their start, since closePath is slow on long paths.
 */
export const trace = (
  g: CanvasPath,
  all: Counties,
  id: number,
  m: Matrix,
  size = 1,
) => {
  const { points, rings, first } = all;
  const x = m[0] * all.x[id] + m[2] * all.y[id] + m[4];
  const y = m[1] * all.x[id] + m[3] * all.y[id] + m[5];
  const a = m[0] * size;
  const b = m[1] * size;
  const c = m[2] * size;
  const d = m[3] * size;
  for (let ring = first[id]; ring < first[id + 1]; ring++) {
    let startX = 0;
    let startY = 0;
    for (let i = rings[ring]; i < rings[ring + 1]; i += 2) {
      const px = x + a * points[i] + c * points[i + 1];
      const py = y + b * points[i] + d * points[i + 1];
      if (i === rings[ring]) g.moveTo((startX = px), (startY = py));
      else g.lineTo(px, py);
    }
    g.lineTo(startX, startY);
  }
};

/** The same in fewer steps, for counties that are moving. */
const sketch = (
  g: CanvasPath,
  all: Counties,
  id: number,
  m: Matrix,
  size: number,
  dy: number,
) => {
  const { shape, steps } = all;
  const x = m[0] * all.x[id] + m[2] * all.y[id] + m[4];
  const y = m[1] * all.x[id] + m[3] * all.y[id] + m[5] + dy;
  let startX = 0;
  let startY = 0;
  for (let i = steps[id]; i < steps[id + 1]; i += 2) {
    const px = x + (m[0] * shape[i] + m[2] * shape[i + 1]) * size;
    const py = y + (m[1] * shape[i] + m[3] * shape[i + 1]) * size;
    if (i === steps[id]) g.moveTo((startX = px), (startY = py));
    else g.lineTo(px, py);
  }
  g.lineTo(startX, startY);
};

/** How much of a flight is spent on counties leaving one after another. */
const WAIT = 0.55;
/** Somewhere else for the counties to be: a spot, a size and a turn to leave for each. */
export type Spots = {
  x: Float32Array;
  y: Float32Array;
  r: Float32Array;
  wait: Float32Array;
  square?: boolean;
};
/**
 * Adds a county to the path, on its way from the map (t is 0) to its spot (t is 1).
 * Its outline turns into a circle or a square as it goes.
 */
const fly = (
  g: CanvasPath,
  all: Counties,
  id: number,
  m: Matrix,
  spots: Spots,
  t: number,
  lift: number,
) => {
  const wait = spots.wait[id] * WAIT;
  const k = clamp((t - wait) / (1 - WAIT));
  if (k <= 0) return trace(g, all, id, m);
  const r = spots.r[id];
  const { square } = spots;
  if (k >= 1) {
    const x = spots.x[id];
    const y = spots.y[id];
    if (square) g.rect(x - r, y - r, r * 2, r * 2);
    else {
      g.moveTo(x + r, y);
      g.arc(x, y, r, 0, 7);
    }
    return;
  }
  const e = k * k * (3 - 2 * k);
  const { shape, round, steps } = all;
  const arc = Math.sin(e * Math.PI) * lift;
  const sway = arc * (hash(id) - 0.5) * 0.9;
  const x =
    mix(m[0] * all.x[id] + m[2] * all.y[id] + m[4], spots.x[id], e) + sway;
  const y =
    mix(m[1] * all.x[id] + m[3] * all.y[id] + m[5], spots.y[id], e) - arc;
  // It becomes small first and then travels, so the crowd stays light.
  const s = Math.min(1, e * 1.7);
  const a = m[0] * (1 - s);
  const b = m[1] * (1 - s);
  const c = m[2] * (1 - s);
  const d = m[3] * (1 - s);
  let startX = 0;
  let startY = 0;
  for (let i = steps[id]; i < steps[id + 1]; i += 2) {
    const ux = round[i];
    const uy = round[i + 1];
    const reach =
      s * r * (square ? 1 / Math.max(Math.abs(ux), Math.abs(uy)) : 1);
    const px = x + a * shape[i] + c * shape[i + 1] + ux * reach;
    const py = y + b * shape[i] + d * shape[i + 1] + uy * reach;
    if (i === steps[id]) g.moveTo((startX = px), (startY = py));
    else g.lineTo(px, py);
  }
  g.lineTo(startX, startY);
};

/** Two bars built from every county, the second 0.53 as tall as the first. */
export const stack = (
  all: Counties,
  [left, right]: [number, number],
  base: number,
  width: number,
  height: number,
): Spots => {
  const n = all.n;
  const tall = Math.round(n / 1.53);
  const across = Math.max(8, Math.round(Math.sqrt((tall * width) / height)));
  const first = Math.round(tall / across) * across;
  const cell = width / across;
  const spots: Spots = {
    x: new Float32Array(n),
    y: new Float32Array(n),
    r: new Float32Array(n).fill(cell * 0.43),
    wait: new Float32Array(n),
    square: true,
  };
  const west = Array.from({ length: n }, (_, i) => i).sort(
    (a, b) => all.x[a] - all.x[b],
  );
  const rows = Math.ceil(first / across);
  [west.slice(0, first), west.slice(first)].forEach((ids, bar) => {
    // The south drops first and ends up at the bottom.
    ids.sort((a, b) => all.y[b] - all.y[a]);
    for (let row = 0; row * across < ids.length; row++)
      ids
        .slice(row * across, (row + 1) * across)
        .sort((a, b) => all.x[a] - all.x[b])
        .forEach((id, i) => {
          spots.x[id] = (bar ? right : left) + (i + 0.5) * cell;
          spots.y[id] = base - (row + 0.5) * cell * (height / (rows * cell));
          spots.wait[id] = clamp(
            (row / rows) * (bar ? 1.5 : 0.85) + hash(id) * 0.15,
          );
        });
  });
  return spots;
};
/** How far along the picture a county's votes and donations are, from 0 to 1. */
const LEAST = Math.log(0.07);
const MOST = Math.log(45);
export const alongVotes = (votes: number) => clamp((votes - 0.14) / 0.7);
export const alongGives = (gives: number) =>
  clamp((Math.log(Math.max(gives, 0.07)) - LEAST) / (MOST - LEAST));
/** Half the counties are on each side of these. */
export const MIDDLES = [0.492, 1.181];
/** Votes across, donations up, and circles sized by the people who live there. */
export const scatter = (
  all: Counties,
  box: { x: number; y: number; w: number; h: number },
  most: number,
  least: number,
): Spots => {
  const make = (value: (id: number) => number) =>
    Float32Array.from({ length: all.n }, (_, id) => value(id));
  return {
    x: make((id) => box.x + alongVotes(all.votes[id]) * box.w),
    // Counties that gave nothing sit near the bottom instead of on one line.
    y: make(
      (id) =>
        box.y +
        box.h -
        alongGives(all.gives[id]) * box.h -
        (all.gives[id] < 0.08 ? hash(id) * box.h * 0.05 : 0),
    ),
    r: make((id) => Math.max(least, Math.sqrt(all.pop[id] / 1e7) * most)),
    wait: make((id) => (all.x[id] / 975) * 0.75 + hash(id) * 0.25),
  };
};
