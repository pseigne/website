// Where everyone stands in each scene, worked out once for a window size.
import { LAND, SPAIN } from "../../data/iberia";
import { clamp, mix } from "./engine";
import { hash, SHADES } from "./historyPeople";

/** 830 people, 170 who convert in 1391, and 70 more who don't. */
const OLD = 830;
export const THOUSAND = 1000;
export const ALL = 1070;
export const converted = (i: number) => i >= OLD && i < THOUSAND;
export const BARCELONA = 993;
export const VALENCIA = 916;

/** One place to stand for each person, and how tall and dim they are there. */
export type Pose = {
  x: Float32Array;
  y: Float32Array;
  tall: Float32Array;
  shade: Float32Array;
};
const pose = (): Pose => ({
  x: new Float32Array(ALL),
  y: new Float32Array(ALL),
  tall: new Float32Array(ALL),
  shade: new Float32Array(ALL),
});
const put = (
  to: Pose,
  i: number,
  x: number,
  y: number,
  tall: number,
  shade: number,
) => {
  to.x[i] = x;
  to.y[i] = y;
  to.tall[i] = tall;
  to.shade[i] = clamp(shade, 0, SHADES - 1);
};

type Row = { y: number; tall: number; far: number };
/** Rows of a crowd seen from a little above: the far ones are smaller and closer together. */
const rowsOf = (w: number, top: number, bottom: number) => {
  const far = 0.4;
  const make = (tall: number) => {
    const back = top + tall * far;
    const rows: Row[] = [];
    let room = 0;
    for (let y = bottom; y >= back;) {
      const at = (y - back) / (bottom - back);
      const size = tall * mix(far, 1, at);
      rows.push({ y, tall: size, far: 1 - at });
      room += w / size;
      y -= size * 0.3;
    }
    return { rows, room };
  };
  let lo = 8;
  let hi = 300;
  for (let k = 0; k < 30; k++) {
    const tall = (lo + hi) / 2;
    // People stand about a third of their height apart.
    if (make(tall).room / 0.36 > ALL) lo = tall;
    else hi = tall;
  }
  return make(lo);
};
const shuffled = (list: number[], salt: number) =>
  [...list].sort((a, b) => hash(a, salt) - hash(b, salt));
/** Deals people out over the rows, so that a wider row gets more of them. */
const deal = (people: number[], rows: Row[], room: number) => {
  let from = 0;
  let sum = 0;
  return rows.map((row) => {
    sum += 1 / row.tall / room;
    const to = Math.round(sum * people.length);
    const part = people.slice(from, to);
    from = to;
    return part;
  });
};
const range = (from: number, to: number) =>
  Array.from({ length: to - from }, (_, i) => from + i);

const crowds = (w: number, top: number, bottom: number, endTop: number) => {
  const { rows, room } = rowsOf(w, top, bottom);
  const share = room / w;
  const [old, conv, stay] = [
    range(0, OLD),
    range(OLD, THOUSAND),
    range(THOUSAND, ALL),
  ].map((group, i) => deal(shuffled(group, i + 1), rows, share));
  const [apart, joined, whole, gone] = [pose(), pose(), pose(), pose()];
  const wide = w > 820;
  const line = (
    to: Pose,
    row: Row,
    people: number[],
    a: number,
    b: number,
    top2 = top,
  ) => {
    const step = (b - a) / people.length;
    people.forEach((i, k) => {
      const x = a + (k + 0.5 + (hash(i, 4) - 0.5) * 0.7) * step + step * 0.01;
      const y = row.y + (hash(i, 5) - 0.5) * row.tall * 0.22;
      const tall = row.tall * mix(0.86, 1.04, hash(i, 6));
      put(
        to,
        i,
        x,
        bottom - ((bottom - y) * (bottom - top2)) / (bottom - top),
        tall,
        row.far * 5 + (hash(i, 7) - 0.5) * 1.6,
      );
    });
  };
  rows.forEach((row, r) => {
    const edge = row.tall * 0.12;
    // The gap runs at a slant, like a street seen from above.
    const slant = (row.far - 0.5) * w * 0.05;
    const ragged = (hash(r, 8) - 0.5) * row.tall * 0.4;
    const [a, b, c, d] = wide
      ? [0.7, 0.775, 0.85, 0.915]
      : [0.68, 0.79, 0.8, 0.89];
    line(apart, row, old[r], -edge, a * w + slant + ragged);
    line(
      apart,
      row,
      [...conv[r], ...stay[r]],
      b * w + slant - ragged,
      w + edge,
    );
    const mixed = shuffled([...old[r], ...conv[r]], 20);
    line(joined, row, mixed, -edge, c * w + slant + ragged);
    line(joined, row, stay[r], d * w + slant - ragged, w + edge);
    line(
      whole,
      row,
      shuffled([...mixed, ...stay[r]], 21),
      -edge,
      w + edge,
      endTop,
    );
  });
  for (let i = 0; i < ALL; i++) {
    const off = i < THOUSAND ? 0 : w * (wide ? 0.16 : 0.3);
    put(
      gone,
      i,
      joined.x[i] + off,
      joined.y[i],
      joined.tall[i],
      joined.shade[i],
    );
  }
  return { apart, joined, whole, gone };
};

/** Matches people to spots so that they cross each other as little as possible. */
const match = (from: Pose, spots: [number, number][], columns: number) => {
  const order = (
    n: number,
    x: (i: number) => number,
    y: (i: number) => number,
  ) => {
    const all = range(0, n).sort((a, b) => x(a) - x(b));
    const size = Math.ceil(n / columns);
    return range(0, columns).flatMap((c) =>
      all.slice(c * size, (c + 1) * size).sort((a, b) => y(a) - y(b)),
    );
  };
  const people = order(
    spots.length,
    (i) => from.x[i],
    (i) => from.y[i],
  );
  const places = order(
    spots.length,
    (i) => spots[i][0],
    (i) => spots[i][1],
  );
  const out: [number, number][] = [];
  people.forEach((who, k) => (out[who] = spots[places[k]]));
  return out;
};

/** The cities the paper names, with where their names go. */
const CITIES: [string, number, number, 1 | -1][] = [
  ["Seville", -5.99, 37.39, 1],
  ["Córdoba", -4.78, 37.89, 1],
  ["Toledo", -4.02, 39.86, 1],
  ["Valencia", -0.38, 39.47, 1],
  ["Saragossa", -0.88, 41.65, 1],
  ["Barcelona", 2.17, 41.39, 1],
];
const inside = (ring: number[], x: number, y: number) => {
  let is = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2)
    if (
      ring[i + 1] > y !== ring[j + 1] > y &&
      x <
        ((ring[j] - ring[i]) * (y - ring[i + 1])) /
          (ring[j + 1] - ring[i + 1]) +
          ring[i]
    )
      is = !is;
  return is;
};
const mapOf = (w: number, h: number, top: number, from: Pose) => {
  const wide = w > 820;
  const tilt = (wide ? 0.86 : 1) / Math.cos((40 * Math.PI) / 180);
  const k = wide
    ? Math.min((w - 200) / 21.8, (h - top - 34) / (7.9 * tilt))
    : (w - 58) / 21.8;
  const ox = wide ? 64 + 9.3 * k : 14 + 9.3 * k;
  const oy = wide
    ? top + (h - top - 34 - 7.9 * tilt * k) / 2 + 44 * tilt * k
    : top + 24 + Math.max(0, (h - top - 330) * 0.42) + 44 * tilt * k;
  const at = (lon: number, lat: number): [number, number] => [
    ox + lon * k,
    oy - lat * tilt * k,
  ];
  const pathOf = (rings: number[][]) => {
    const path = new Path2D();
    for (const ring of rings) {
      for (let i = 0; i < ring.length; i += 2)
        path[i ? "lineTo" : "moveTo"](...at(ring[i] / 100, ring[i + 1] / 100));
      path.closePath();
    }
    return path;
  };
  const crown = at(-4.3, 41.95);
  const rome = at(12.5, 41.9);
  const cities = CITIES.filter(
    ([name]) => wide || name === "Seville" || name === "Barcelona",
  ).map(([name, lon, lat, side]) => {
    const [x, y] = at(lon, lat);
    const wideAs = name.length * (wide ? 8 : 6.6);
    // Above its dot, out of the way of the line to Rome
    const drop = name === "Saragossa" ? -13 : 0;
    // On a phone, Seville's name goes over Portugal to leave Spain its people.
    return {
      name,
      x,
      y,
      side: wide || name !== "Seville" ? side : -1,
      wideAs,
      drop,
    };
  });
  /** Keeps people from standing on the names. */
  const blocked = (x: number, y: number) =>
    cities.some(
      (c) =>
        y > c.y - 11 + c.drop &&
        y < c.y + 28 &&
        (x - c.x) * c.side > -13 &&
        (x - c.x) * c.side < c.wideAs + 22,
    ) || Math.hypot(x - crown[0], (y - crown[1]) * 1.1) < (wide ? 32 : 14);
  const [x0, y0] = at(-9.4, 43.9);
  const [x1, y1] = at(3.4, 35.9);
  const fill = (step: number) => {
    const spots: [number, number][] = [];
    const rise = step * 1.25;
    for (let r = 0; y0 + r * rise < y1; r++)
      for (let c = 0; x0 + c * step < x1; c++) {
        const n = r * 300 + c;
        const x = x0 + (c + (r % 2) / 2 + (hash(n, 11) - 0.5) * 0.5) * step;
        const y = y0 + (r + (hash(n, 12) - 0.5) * 0.4) * rise;
        const lon = ((x - ox) / k) * 100;
        const lat = ((oy - y) / tilt / k) * 100;
        if (!blocked(x, y) && inside(SPAIN, lon, lat)) spots.push([x, y]);
      }
    return spots;
  };
  let lo = 1;
  let hi = 60;
  for (let i = 0; i < 11; i++) {
    const step = (lo + hi) / 2;
    if (((x1 - x0) * (y1 - y0) * 0.55) / (step * step * 1.25) > 6000) lo = step;
    else if (fill(step).length >= ALL) lo = step;
    else hi = step;
  }
  const spots = fill(lo)
    .map((spot, i) => ({ spot, i }))
    .sort((a, b) => hash(a.i, 13) - hash(b.i, 13))
    .slice(0, ALL)
    .map(({ spot }) => spot);
  const people = pose();
  match(from, spots, 34).forEach(([x, y], i) =>
    put(
      people,
      i,
      x,
      y,
      lo * (wide ? 2.1 : 3) * mix(0.88, 1.08, hash(i, 6)),
      0.6 + hash(i, 7) * 2,
    ),
  );
  return {
    people,
    land: pathOf(LAND),
    spain: pathOf([SPAIN]),
    cities,
    crown,
    rome,
    k,
    top,
    note: wide
      ? at(4.7, 38.1)
      : ([20, Math.min(h - 84, y1 + 74)] as [number, number]),
  };
};

/** The accused, one thousand of them in ranks, 100 to a row on a wide window. */
const ranksOf = (w: number, h: number, top: number, from: Pose) => {
  const wide = w > 820;
  const [left, right] = wide ? [64, w - 74] : [20, w - 20];
  const deep = wide ? 10 : 20;
  const across = THOUSAND / deep;
  const head = wide ? 74 : 58;
  const gap = wide ? 26 : 14;
  const y0 = top + head;
  const y1 = h - (wide ? 44 : 22);
  const step = (right - left - gap) / across;
  const rise = (y1 - y0) / deep;
  const tall = Math.min(rise * (wide ? 1.12 : 1.5), step * 3.5);
  const old = range(0, OLD).sort((a, b) => from.x[b] - from.x[a]);
  const others = old.slice(0, THOUSAND - VALENCIA);
  const rest = [...old.slice(THOUSAND - VALENCIA), ...range(OLD, THOUSAND)];
  const size = deep * 4;
  rest.sort((a, b) => from.x[a] - from.x[b]);
  const line = [
    ...range(0, Math.ceil(rest.length / size)).flatMap((c) =>
      rest
        .slice(c * size, (c + 1) * size)
        .sort((a, b) => from.y[a] - from.y[b])
        .map((who, k, all) => ({
          who,
          k: Math.floor(k / 4) + (k % 4) * Math.ceil(all.length / 4),
        }))
        .sort((a, b) => a.k - b.k)
        .map(({ who }) => who),
    ),
    ...others,
  ];
  const slot = new Int16Array(ALL).fill(-1);
  line.forEach((who, k) => (slot[who] = k));
  const stand = (reds: number) => {
    const to = pose();
    for (let i = 0; i < ALL; i++) {
      const k = slot[i];
      if (k < 0) {
        put(to, i, from.x[i], from.y[i], from.tall[i] * 0.6, SHADES);
        continue;
      }
      const x =
        left + (Math.floor(k / deep) + 0.5) * step + (k >= reds ? gap : 0);
      put(
        to,
        i,
        x,
        y0 + ((k % deep) + 1) * rise,
        tall * mix(0.95, 1.02, hash(i, 6)),
        hash(i, 7),
      );
    }
    return to;
  };
  return {
    slot,
    left,
    right,
    head: top,
    barcelona: stand(BARCELONA),
    valencia: stand(VALENCIA),
  };
};

type Ancestor = {
  x: number;
  y: number;
  tall: number;
  shade: number;
  red: boolean;
  look: number;
};
/** The crowd pushed back into a band, with three generations under it. */
const rootsOf = (w: number, h: number, top: number, from: Pose) => {
  const people = pose();
  let y0 = Infinity;
  let y1 = -Infinity;
  for (const y of from.y) {
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  const deep = h - top;
  const big = Math.min(58, deep * 0.105);
  const end = top + deep * 0.33;
  for (let i = 0; i < ALL; i++) {
    const near = (from.y[i] - y0) / (y1 - y0);
    put(
      people,
      i,
      from.x[i],
      mix(top + big * 0.62, end, near),
      big * mix(0.55, 1, near) * mix(0.88, 1.04, hash(i, 6)),
      from.shade[i],
    );
  }
  const levels = [0.52, 0.73, 0.94].map((at) => top + deep * at);
  const tall = Math.min(34, deep * 0.062);
  const ancestors: Ancestor[] = [];
  const plain = new Path2D();
  const red = new Path2D();
  const link = (
    path: Path2D,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
  ) => {
    const bend = (y1 - y0) * 0.55;
    path.moveTo(x0, y0);
    path.bezierCurveTo(x0, y0 + bend, x1, y1 - bend, x1, y1);
  };
  const by = (list: number[]) => list.sort((a, b) => people.x[a] - people.x[b]);
  const grow = (
    who: number[],
    counts: number[],
    isRed: boolean,
    bounds: [number, number][],
  ) => {
    const path = isRed ? red : plain;
    let below = who.map((i) => ({ x: people.x[i], y: people.y[i] }));
    counts.forEach((n, level) => {
      const [a, b] = bounds[level];
      const nodes = range(0, n).map((k) => {
        const seed = 5000 + level * 1000 + k + (isRed ? 500 : 0);
        // Under their own children at first, then drawn to where the family came from.
        const own = below[Math.floor(((k + 0.5) / n) * below.length)].x;
        const home = a + ((k + 0.5) / n) * (b - a);
        return {
          x:
            mix(own, home, isRed ? [0.25, 0.7, 1][level] : 0.7) +
            (hash(seed) - 0.5) * 8,
          y: levels[level] + (((k * 2) % 3) - 1) * tall * 0.34,
          seed,
        };
      });
      below.forEach((child, c) => {
        const k = (c / below.length) * n;
        const first = Math.min(n - 1, Math.floor(k));
        link(path, child.x, child.y, nodes[first].x, nodes[first].y - tall);
        // Two parents, except where the picture would only get crowded.
        if (level || c % 3 === 0) {
          const second = clamp(first + (k % 1 > 0.5 ? 1 : -1), 0, n - 1);
          link(path, child.x, child.y, nodes[second].x, nodes[second].y - tall);
        }
      });
      for (const { x, y, seed } of nodes)
        ancestors.push({
          x,
          y,
          tall: tall * mix(0.9, 1.08, hash(seed, 2)),
          shade: isRed ? 1 : 3 + level * 0.8,
          red: isRed,
          look: seed,
        });
      below = nodes;
    });
    // And on, past what the picture shows
    for (const { x, y } of below)
      link(path, x, y, x + (hash(x) - 0.5) * 30, h + 30);
  };
  const some = (n: number) => Math.round(n * clamp(w / 1412, 0.36, 1));
  const line = by(range(0, OLD));
  const conv = by(range(OLD, THOUSAND));
  const stay = by(range(THOUSAND, ALL));
  grow(line, [some(120), some(84), some(60)], false, [
    [0, w * 0.86],
    [0, w * 0.8],
    [0, w * 0.64],
  ]);
  grow(conv, [some(48), some(28), some(18)], true, [
    [0, w * 0.86],
    [w * 0.4, w * 0.96],
    [w * 0.68, w * 0.955],
  ]);
  // Those who didn't convert have the same ancestors.
  const homes = ancestors.filter((a) => a.red).slice(-some(18));
  stay.forEach((i, k) => {
    const home = homes[Math.floor((k / stay.length) * homes.length)];
    link(plain, people.x[i], people.y[i], home.x, home.y - tall);
  });
  ancestors.sort((a, b) => a.y - b.y);
  return { people, plain, red, ancestors, levels, tall, end };
};

export const placesOf = (w: number, h: number, tops: number[]) => {
  const wide = w > 820;
  const air = wide ? 22 : 10;
  const bottom = h - (wide ? 52 : 40);
  const top = Math.max(tops[0], tops[1], tops[5]) + air;
  const { apart, joined, whole, gone } = crowds(w, top, bottom, tops[6] + air);
  const roots = rootsOf(w, h, tops[2] + air, joined);
  const map = mapOf(w, h, tops[3] + air, roots.people);
  const ranks = ranksOf(w, h, tops[4] + (wide ? 20 : 14), map.people);
  return {
    /** Where the words over the ancestry end. */
    top: tops[2] + air,
    poses: [
      apart,
      joined,
      roots.people,
      map.people,
      ranks.barcelona,
      ranks.valencia,
      joined,
      gone,
      whole,
    ],
    roots,
    map,
    ranks,
  };
};
export type Places = ReturnType<typeof placesOf>;
