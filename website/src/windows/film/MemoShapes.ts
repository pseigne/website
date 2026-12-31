// Solid shapes for the Senate chamber. Each point is x, y, z, its normal, and one extra
// number: how dark that part is, or for the tiers which row it is in.
import { ANGLE, ROWS, WEDGES } from "./MemoSeats";

export type Shape = number[];
type Triple = [number, number, number];

/** A box with round edges. `bend` curves its ends toward the front, as the back of a chair. */
const box = (
  out: Shape,
  size: Triple,
  at: Triple,
  round: number,
  { extra = 0, smooth = 2, across = 1, bend = 0, taper = 0 } = {},
) => {
  const half = size.map((s) => s / 2);
  // Across a face: around one corner, over the flat part, and around the other.
  const line = (flat: number) => {
    const steps: [number, number][] = [];
    for (let i = smooth; i > 0; i--)
      steps.push([-Math.tan((i / smooth) * (Math.PI / 4)), -1]);
    for (let i = 0; i <= flat; i++) steps.push([0, (i / flat) * 2 - 1]);
    for (let i = 1; i <= smooth; i++)
      steps.push([Math.tan((i / smooth) * (Math.PI / 4)), 1]);
    return steps;
  };
  for (let axis = 0; axis < 3; axis++)
    for (const side of [-1, 1]) {
      const u = (axis + 1) % 3;
      const v = (axis + 2) % 3;
      const us = line(u === 0 ? across : 1);
      const vs = line(v === 0 ? across : 1);
      const point = (
        [cu, su]: [number, number],
        [cv, sv]: [number, number],
      ) => {
        const n = [0, 0, 0];
        n[axis] = side;
        n[u] = cu;
        n[v] = cv;
        const long = Math.hypot(...n);
        const p = [0, 0, 0];
        p[axis] = side * (half[axis] - round);
        p[u] = su * (half[u] - round);
        p[v] = sv * (half[v] - round);
        for (let i = 0; i < 3; i++) p[i] += (n[i] / long) * round;
        const thin = 1 - taper * (0.5 - p[1] / size[1]);
        const x = p[0] * thin;
        const slope = 2 * bend * x;
        const m = [n[0] - slope * n[2], n[1], n[2]];
        const l = Math.hypot(...m);
        return [
          x + at[0],
          p[1] + at[1],
          p[2] + bend * x * x + at[2],
          m[0] / l,
          m[1] / l,
          m[2] / l,
          extra,
        ];
      };
      for (let i = 0; i < us.length - 1; i++)
        for (let j = 0; j < vs.length - 1; j++) {
          const a = point(us[i], vs[j]);
          const b = point(us[i + 1], vs[j]);
          const c = point(us[i + 1], vs[j + 1]);
          const d = point(us[i], vs[j + 1]);
          out.push(
            ...(side > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]).flat(),
          );
        }
    }
};

/** Faces +z and is about one unit wide. `fine` is for when it is seen up close. */
export const chair = (fine: boolean) => {
  const s: Shape = [];
  const smooth = fine ? 2 : 1;
  const back = { smooth, across: fine ? 7 : 3, bend: 0.42, taper: 0.12 };
  box(s, [0.86, 0.24, 0.8], [0, 0.53, 0.03], 0.1, { smooth });
  box(s, [0.94, 1.02, 0.17], [0, 1.02, -0.42], 0.08, back);
  box(s, [0.74, 0.76, 0.12], [0, 1.06, -0.36], 0.055, {
    ...back,
    extra: -0.04,
  });
  for (const x of [-0.46, 0.46]) {
    box(s, [0.13, 0.11, 0.72], [x, 0.86, 0.03], 0.05, { smooth });
    box(s, [0.09, 0.44, 0.1], [x, 0.63, 0.3], 0.04, { smooth: 1, extra: 0.15 });
    for (const z of [-0.33, 0.34])
      box(s, [0.09, 0.46, 0.09], [x * 0.8, 0.22, z], 0.035, {
        smooth: 1,
        extra: 0.8,
      });
  }
  return s;
};
/** The House has 435 of these, so they are simpler. */
export const bench = () => {
  const s: Shape = [];
  box(s, [0.92, 0.3, 0.8], [0, 0.42, 0.04], 0.1, { smooth: 1 });
  box(s, [0.96, 0.98, 0.2], [0, 0.9, -0.4], 0.09, {
    smooth: 1,
    across: 3,
    bend: 0.3,
  });
  box(s, [0.5, 0.34, 0.4], [0, 0.17, 0], 0.03, { smooth: 1, extra: 0.6 });
  return s;
};
export const DESK_TOP = 0.86;
export const desk = () => {
  const s: Shape = [];
  box(s, [1.16, 0.07, 0.68], [0, DESK_TOP - 0.035, 0], 0.03, {
    smooth: 1,
  });
  box(s, [1.04, 0.2, 0.54], [0, DESK_TOP - 0.16, 0], 0.03, {
    smooth: 1,
    extra: 0.1,
  });
  for (const x of [-0.46, 0.46])
    for (const z of [-0.22, 0.22])
      box(s, [0.07, 0.68, 0.07], [x, 0.32, z], 0.025, {
        smooth: 1,
        extra: 0.2,
      });
  return s;
};

/** The steps the seats stand on, with an aisle between each fifth of the room. */
export const tiers = () => {
  const s: Shape = [];
  ROWS.forEach(({ inner, outer, high }, row) => {
    for (let wedge = 0; wedge < WEDGES; wedge++) {
      const CUTS = 14;
      const at = (i: number, r: number) => {
        // The aisle is as wide at the back as at the front.
        const gap = 0.36 / r;
        const from = (wedge / WEDGES - 0.5) * ANGLE + gap;
        const to = ((wedge + 1) / WEDGES - 0.5) * ANGLE - gap;
        const a = from + ((to - from) * i) / CUTS;
        return [r * Math.sin(a), -r * Math.cos(a), a] as const;
      };
      const quad = (points: Triple[], normals: Triple[]) => {
        for (const i of [0, 1, 2, 0, 2, 3])
          s.push(...points[i], ...normals[i], row);
      };
      for (let i = 0; i < CUTS; i++) {
        const [a, b] = [at(i, inner), at(i + 1, inner)];
        const [c, d] = [at(i + 1, outer), at(i, outer)];
        const up: Triple = [0, 1, 0];
        quad(
          [
            [a[0], high, a[1]],
            [b[0], high, b[1]],
            [c[0], high, c[1]],
            [d[0], high, d[1]],
          ],
          [up, up, up, up],
        );
        for (const [p, q, way] of [
          [a, b, -1],
          [d, c, 1],
        ] as const) {
          const np: Triple = [way * Math.sin(p[2]), 0, -way * Math.cos(p[2])];
          const nq: Triple = [way * Math.sin(q[2]), 0, -way * Math.cos(q[2])];
          quad(
            [
              [p[0], 0, p[1]],
              [q[0], 0, q[1]],
              [q[0], high, q[1]],
              [p[0], high, p[1]],
            ],
            [np, nq, nq, np],
          );
        }
      }
      for (const i of [0, CUTS]) {
        const [a, b] = [at(i, inner), at(i, outer)];
        const way = i ? 1 : -1;
        const n: Triple = [way * Math.cos(a[2]), 0, way * Math.sin(a[2])];
        quad(
          [
            [a[0], 0, a[1]],
            [b[0], 0, b[1]],
            [b[0], high, b[1]],
            [a[0], high, a[1]],
          ],
          [n, n, n, n],
        );
      }
    }
  });
  return s;
};
/** A flat square from -1 to 1, cut into a grid so it can bend. */
export const sheet = (cuts: number) => {
  const s: Shape = [];
  for (let i = 0; i < cuts; i++)
    for (let j = 0; j < cuts; j++)
      for (const [a, b] of [
        [0, 0],
        [0, 1],
        [1, 1],
        [0, 0],
        [1, 1],
        [1, 0],
      ])
        s.push(
          ((i + a) / cuts) * 2 - 1,
          0,
          ((j + b) / cuts) * 2 - 1,
          0,
          1,
          0,
          0,
        );
  return s;
};
