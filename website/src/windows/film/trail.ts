// The trail of early Coder Cards. The newest version is large, every version before it
// stays in a row above, and an arrow points from each one to the next.
import { clamp, mix, seg } from "./engine";

/** A middle, and a size. */
export type Rect = [x: number, y: number, width: number, height: number];
/** Every version before the launched card, oldest first, and how round its corners are. */
export const TRAIL: [
  src: string,
  width: number,
  height: number,
  round: number,
][] = [
  ["wireframe-v0.1-sketch.webp", 1200, 1228, 24],
  ["card01-jul22.webp", 844, 1630, 60],
  ["card02.webp", 866, 1585, 30],
  ["card03.webp", 1000, 1933, 48],
  ["grid-aug13.webp", 1108, 848, 26],
  ["wireframe-tile-grid-sketch.webp", 902, 566, 18],
];
const RATIOS = [...TRAIL.map(([, width, height]) => width / height), 4 / 3];
/** The scenes between the first version and the launched card. */
export const HOPS = TRAIL.length - 2;

/** Where each version is, once for every version that joins. The last one is the newest. */
export function layTrail(w: number, h: number, wide: boolean): Rect[][] {
  const [left, right, bottom] = wide
    ? [w * 0.45, w - 78, h - 44]
    : [20, w - 20, h - 40];
  const aw = right - left;
  const gap = wide ? 40 : 24;
  const under = wide ? 62 : 34;
  const mid = (left + right) / 2;
  return RATIOS.map((ratio, last) => {
    // The launched card has the most to read, which a short phone needs more room for.
    const long = last === TRAIL.length && h < 640;
    const top = wide ? 44 : h * (long ? 0.53 : 0.43);
    const ah = bottom - top;
    const before = RATIOS.slice(0, last);
    const fit = (row: number[]) =>
      row.length
        ? (aw - gap * (row.length - 1)) / row.reduce((a, b) => a + b)
        : Infinity;
    let rows = last ? [before] : [];
    // On a tall window one row would be tiny, so it takes two, the second one going back.
    if (last > 3 && fit(before) < ah * 0.12) {
      const half = Math.ceil(last / 2) + (last > 5 ? 0 : 1);
      rows = [before.slice(0, half), before.slice(half)];
    }
    const high = Math.min(
      ah * (rows.length > 1 ? 0.18 : 0.27),
      ...rows.map(fit),
    );
    const head = rows.length ? rows.length * high + (rows.length - 1) * gap : 0;
    const room = ah - head - (last ? under : 0);
    const width = Math.min(aw, room * ratio);
    const height = width / ratio;
    let y = top + (room - height) / 2 + high / 2;
    const rects: Rect[] = [];
    rows.forEach((row, n) => {
      const span = high * row.reduce((a, b) => a + b) + gap * (row.length - 1);
      const way = n ? -1 : 1;
      let x = mid - (way * span) / 2;
      row.forEach((each) => {
        rects.push([x + (way * each * high) / 2, y, each * high, high]);
        x += way * (each * high + gap);
      });
      y += high + gap;
    });
    rects.push([
      mid,
      top + (room - height) / 2 + (last ? head + under : 0) + height / 2,
      width,
      height,
    ]);
    return rects;
  });
}

/** An arrow between two versions, sideways if they are in the same row. */
function arrow(from: Rect, to: Rect) {
  const [ax, ay, aw, ah] = from;
  const [bx, by, bw, bh] = to;
  let sx, sy, cx, cy, ex, ey;
  if (Math.abs(ay - by) < 2) {
    const way = Math.sign(bx - ax);
    sx = ax + way * (aw / 2 + 6);
    ex = bx - way * (bw / 2 + 7);
    sy = ey = ay;
    cx = (sx + ex) / 2;
    cy = ay - 9;
  } else {
    sx = ax;
    sy = ay + ah / 2 + 7;
    const inside = clamp(ax, bx - bw * 0.42, bx + bw * 0.42);
    if (Math.abs(inside - ax) < 60) {
      ex = inside;
      ey = by - bh / 2 - 9;
      cx = (sx + ex) / 2 + (ax > bx ? 16 : -16);
      cy = (sy + ey) / 2;
    } else {
      // The new version is not under the last one, so the arrow turns into its side.
      ex = bx + Math.sign(ax - bx) * (bw / 2 + 11);
      ey = by - bh / 2 + Math.min(bh * 0.2, 90);
      cx = ax;
      cy = ey;
    }
  }
  const turn = Math.atan2(ey - cy, ex - cx);
  const size = Math.min(12, Math.hypot(ex - sx, ey - sy) * 0.42);
  const barb = (by: number) =>
    `${ex - Math.cos(turn + by) * size} ${ey - Math.sin(turn + by) * size}`;
  return [
    `M${sx} ${sy}Q${cx} ${cy} ${ex} ${ey}`,
    `M${barb(0.6)}L${ex} ${ey}L${barb(-0.6)}`,
  ];
}

/** `at` is 1 when the first version is at rest, 2 for the second and so on. */
export function drawTrail(
  pictures: HTMLElement,
  arrows: SVGElement,
  steps: Rect[][],
  at: number,
  w: number,
  h: number,
) {
  const last = steps.length - 1;
  const now = clamp(at - 1, 0, last);
  const step = Math.min(last - 1, Math.floor(now));
  const t = now - step;
  const joining = step + 1;
  // The launched card is built on top of the last sketch, so that one waits a moment.
  const final = joining === last;
  const move = final ? seg(t, 0.4, 0.85) : seg(t, 0.06, 0.62);
  const come = seg(t, 0.34, 0.9);
  // They all go once the launched card has been seen.
  const off = seg(at, last + 1.03, last + 1.36);
  const sx = seg(at, 0.35, 1);
  const seen = clamp(sx * 1.6) * (1 - off);
  const shown = seen > 0.004;
  const lift = -off * h * 0.12;
  const visible = shown ? "visible" : "hidden";
  pictures.style.visibility = visible;
  arrows.style.visibility = visible;
  if (!shown) return;
  pictures.style.opacity = arrows.style.opacity = String(seen);
  pictures.style.transform = arrows.style.transform = `translateY(${lift}px)`;
  [...pictures.children].forEach((child, i) => {
    const image = child as HTMLElement;
    const [, width, , round] = TRAIL[i];
    const there = i <= step ? 1 : i === joining ? come : 0;
    image.style.visibility = there > 0.004 ? "inherit" : "hidden";
    if (!there) return;
    const a = steps[Math.max(step, i)][i];
    const b = steps[Math.max(joining, i)][i];
    let [x, y, size] = a.map((n, k) => mix(n, b[k], move));
    let turn = 0;
    if (i === joining) {
      // It comes up from the last one's place.
      x += (1 - come) * w * 0.05;
      y += (1 - come) * h * 0.16;
      size *= mix(0.82, 1, come);
      turn = (1 - come) * 5;
    }
    if (i === 0 && at < 1) {
      // The sketch comes out from behind the card's pieces.
      size *= mix(0.55, 1, sx);
      turn = (1 - sx) * 10;
    }
    image.style.opacity = String(clamp(there * 1.8));
    image.style.borderRadius = `${round}px`;
    image.style.transform = `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${size / width}) translate(-50%, -50%)`;
  });
  [...arrows.children].forEach((child, i) => {
    const group = child as SVGElement;
    // Arrow i goes from version i to the next one.
    let ends = steps[Math.max(joining, i + 1)];
    let drawn: number;
    if (i === step)
      // The new version's own arrow is drawn once it has nearly arrived.
      drawn = seg(t, 0.62, 0.98);
    else if (i > step) drawn = 0;
    else if (t < 0.3) {
      ends = steps[step];
      drawn = 1 - seg(t, 0, 0.12);
    } else drawn = seg(t, final ? 0.8 : 0.6, 0.94);
    group.style.visibility = drawn > 0.01 ? "inherit" : "hidden";
    if (drawn <= 0.01) return;
    const [line, tip] = group.children;
    const [path, head] = arrow(ends[i], ends[i + 1]);
    line.setAttribute("d", path);
    (line as SVGElement).style.strokeDashoffset = String(1 - drawn);
    tip.setAttribute("d", head);
    (tip as SVGElement).style.opacity = String(seg(drawn, 0.8, 1));
  });
}
