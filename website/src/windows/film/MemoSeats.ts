// Where every seat is, and what it does when. Time runs from 0 to 11, one for each
// place the film rests: see REST.
import { mix, seg } from "./engine";

export const SENATE = 100;
export const HOUSE = 435;
/** The room is cut into five equal parts, so 60 votes end exactly at an aisle. */
export const WEDGES = 5;
/** How far around the room goes. */
export const ANGLE = 2.72;
export const REST = {
  welch: 0,
  genius: 1,
  democrats: 2,
  house: 3,
  house2: 4,
  clarity: 5,
  short: 6,
  letters: 7,
  token: 8,
  senators: 9,
  middle: 10,
  memo: 11,
};
/** Seats in each row of one part, front to back. The Senate has 5 rows and the House 6. */
const SEATS = [3, 3, 4, 5, 5, 12, 13, 14, 15, 16, 17];
export const SENATE_ROWS = 5;
const HOUSE_SIZE = 0.66;
const middleOf = (row: number) =>
  row < SENATE_ROWS ? 6.6 + row * 1.95 : 17.1 + (row - SENATE_ROWS) * 1.32;
const highOf = (row: number) =>
  row < SENATE_ROWS ? 0.14 + row * 0.36 : 2 + (row - SENATE_ROWS) * 0.42;
export const ROWS = SEATS.map((_, row) => {
  const r = middleOf(row);
  const [front, behind] = row < SENATE_ROWS ? [1.3, 0.6] : [0.62, 0.62];
  return { inner: r - front, outer: r + behind, high: highOf(row) };
});

export type Seat = {
  x: number;
  y: number;
  z: number;
  turn: number;
  row: number;
};
/** Seats from left to right, which is the order the votes are counted in. */
const seatsOf = (from: number, to: number) => {
  const seats: (Seat & { a: number })[] = [];
  for (let wedge = 0; wedge < WEDGES; wedge++) {
    const part: typeof seats = [];
    for (let row = from; row < to; row++) {
      const r = middleOf(row);
      const aisle = 0.42 / r;
      const wide = ANGLE / WEDGES - aisle * 2;
      for (let i = 0; i < SEATS[row]; i++) {
        const a =
          (wedge / WEDGES - 0.5) * ANGLE +
          aisle +
          ((i + 0.5) / SEATS[row]) * wide;
        part.push({
          x: r * Math.sin(a),
          y: highOf(row),
          z: -r * Math.cos(a),
          turn: -a,
          row,
          a,
        });
      }
    }
    seats.push(...part.sort((p, q) => p.a - q.a));
  }
  return seats;
};
export const SENATORS: Seat[] = seatsOf(0, SENATE_ROWS);
export const MEMBERS: Seat[] = seatsOf(SENATE_ROWS, SEATS.length);
export const MEMBER_SIZE = HOUSE_SIZE;
/** Seats picked for the story. Nobody's real place in the room. */
export const WELCH = SENATORS.findIndex(({ row }, i) => i > 84 && !row);
export const LUMMIS = 20;
export const WARREN = 95;

/** The floor under a seat's own desk, which stands in front of it. */
export const deskOf = ({ x, y, z, turn }: Seat) => ({
  x: x + Math.sin(turn) * 0.86,
  y,
  z: z + Math.cos(turn) * 0.86,
});
/** A point on Senator Welch's desk, as the person sitting there sees it. */
export const onDesk = (right: number, near: number) => {
  const { x, z } = deskOf(SENATORS[WELCH]);
  const turn = SENATORS[WELCH].turn + Math.PI;
  return {
    x: x + right * Math.cos(turn) + near * Math.sin(turn),
    z: z - right * Math.sin(turn) + near * Math.cos(turn),
  };
};
/** The first two pages. The second covers the empty part of the first. */
export const PAGES = [
  { ...onDesk(-0.32, -0.08), turn: 0.02 },
  { ...onDesk(-0.235, 0.085), turn: -0.035 },
];
/** The aisle the 60th vote reaches. */
const SIXTY = (3 / WEDGES - 0.5) * ANGLE;
export const LINE = [4.6, 15.6].flatMap((r) => [
  r * Math.sin(SIXTY),
  -r * Math.cos(SIXTY),
]);

// The agencies' names, one chair for each mark. The T is the chair that changes agency.
const SEC = [
  ".###. ##### .####",
  "#...# #.... #....",
  "#.... #.... #....",
  ".###. ####T #....",
  "....# #.... #....",
  "#...# #.... #....",
  ".###. ##### .####",
];
const CFTC = [
  ".#### ##### ##### .####",
  "#.... #.... ..#.. #....",
  "#.... #.... ..#.. #....",
  "#.... ####T ..#.. #....",
  "#.... #.... ..#.. #....",
  "#.... #.... ..#.. #....",
  ".#### #.... ..#.. .####",
];
const STEP = 1.12;
export const DEEP = 1.22;
/** How far apart the two names are, from top row to top row. */
export const APART = 11.4;
const marks = (name: string[], z: number) =>
  name.flatMap((line, row) =>
    [...line].flatMap((mark, i) =>
      mark === "#" || mark === "T"
        ? [
            {
              x: (i + Math.floor(i / 6) * 0.45 - 11.7) * STEP,
              z: z + row * DEEP,
              token: mark === "T",
            },
          ]
        : [],
    ),
  );
const TOP = -APART;
const upper = marks(SEC, TOP);
const lower = marks(CFTC, 0);
export const TOKEN_FROM = upper.find(({ token }) => token)!;
export const TOKEN_TO = lower.find(({ token }) => token)!;
/** Which mark each senator's chair goes to: the back rows make the upper name. */
export const LETTER = (() => {
  const to = Array.from({ length: SENATE }, () => ({
    x: 0,
    z: 0,
    sec: false,
    token: false,
    used: false,
  }));
  const byRow = SENATORS.map((seat, i) => ({ ...seat, i })).sort(
    (p, q) => p.z - q.z,
  );
  const place = (group: typeof byRow, spots: typeof upper, sec: boolean) => {
    group.sort((p, q) => p.x - q.x);
    [...spots]
      .sort((p, q) => p.x - q.x)
      .forEach(({ x, z, token }, n) => {
        to[group[n].i] = { x, z, sec, token, used: true };
      });
  };
  place(byRow.slice(0, upper.length), upper, true);
  place(
    byRow.slice(upper.length),
    lower.filter(({ token }) => !token),
    false,
  );
  return to;
})();

/** One change of a seat: when it starts and ends, its new color, and whether it is glass. */
type Change = {
  from: number;
  to: number;
  color: number[];
  glass: number;
  spin: number;
};
export type Paint = {
  white: number[];
  yes: number[];
  no: number[];
  blue: number[];
  sec: number[];
  cftc: number[];
};
/** How far the count has come, 0 to 1, for the vote that rests at `rest`. */
const START = 0.34;
export const counted = (t: number, rest: number) =>
  Math.min(1, Math.max(0, (t - rest + 1 - START) / (0.94 - START)));

export const senatorChanges = (c: Paint): Change[][] =>
  SENATORS.map((_, k) => {
    const list: Change[] = [];
    const add = (
      from: number,
      long: number,
      color: number[],
      { glass = 0, spin = 0 } = {},
    ) => list.push({ from, to: from + long, color, glass, spin });
    const wave = (k / SENATE) * 0.2;
    const vote = (rest: number, yes: number, no: number) => {
      const start = rest - 1 + START;
      const each = 0.94 - START;
      if (k < yes)
        add(start + (k / yes) * each - 0.05, 0.12, c.yes, { spin: 1 });
      else if (k >= SENATE - no)
        add(start + ((SENATE - 1 - k) / no) * each - 0.05, 0.12, c.no, {});
    };
    if (k === WELCH) add(0.08, 0.2, c.white);
    vote(REST.genius, 68, 30);
    if (k >= 50 && k < 68)
      add(REST.genius + 0.15 + (k - 50) * 0.025, 0.25, c.blue, { spin: 1 });
    add(REST.democrats + 0.05 + wave, 0.2, c.white);
    vote(REST.clarity, 49, 50);
    if (k >= 49 && k < 60)
      add(REST.clarity + 0.12 + (k - 49) * 0.035, 0.3, c.yes, { glass: 1 });
    const { sec, token } = LETTER[k];
    add(REST.short + 0.2 + wave, 0.4, token ? c.blue : sec ? c.sec : c.cftc);
    add(
      REST.token + 0.1 + (k === WARREN ? 0 : wave),
      0.4,
      k === LUMMIS ? c.yes : k === WARREN ? c.no : c.white,
    );
    add(REST.senators + 0.3 + wave, 0.3, k < 49 ? c.yes : c.white);
    if (k >= 49 && k < 60)
      add(REST.middle - 0.46 + (k - 49) * 0.025, 0.15, c.blue, { spin: 1 });
    if (k === WELCH) add(REST.middle + 0.05, 0.2, c.blue);
    else add(REST.middle + 0.15, 0.35, c.white);
    return list.sort((p, q) => p.from - q.from);
  });
export const memberChanges = (c: Paint): Change[][] =>
  MEMBERS.map((_, k) => {
    const wave = (k / HOUSE) * 0.18;
    const vote = (rest: number, yes: number, no: number, start: number) => {
      const each = 0.94 - start;
      if (k < yes)
        return [
          {
            from: rest - 1 + start + (k / yes) * each - 0.04,
            to: rest - 1 + start + (k / yes) * each + 0.06,
            color: c.yes,
            glass: 0,
            spin: 1,
          },
        ];
      if (k < HOUSE - no) return [];
      const at = rest - 1 + start + ((HOUSE - 1 - k) / no) * each - 0.04;
      return [{ from: at, to: at + 0.1, color: c.no, glass: 0, spin: 0 }];
    };
    return [
      ...vote(REST.house, 308, 122, START),
      {
        from: REST.house + 0.04 + wave,
        to: REST.house + 0.16 + wave,
        color: c.white,
        glass: 0,
        spin: 0,
      },
      ...vote(REST.house2, 294, 134, START),
    ];
  });

/** A seat's look at a moment, written into `to` as red, green, blue, glass, spin, hop. */
export const lookAt = (
  first: number[],
  changes: Change[],
  t: number,
  to: number[],
) => {
  let [r, g, b] = first;
  let glass = 0;
  let spin = 0;
  let hop = 0;
  for (const change of changes) {
    if (t <= change.from) break;
    const by = seg(t, change.from, change.to);
    // Pale halfway, since yellow and navy would make brown.
    const pale = by * (1 - by) * 2.4;
    r = mix(mix(r, change.color[0], by), 0.94, pale);
    g = mix(mix(g, change.color[1], by), 0.95, pale);
    b = mix(mix(b, change.color[2], by), 0.98, pale);
    glass = mix(glass, change.glass, by);
    if (change.spin && by < 1) {
      spin = by;
      hop = by * (1 - by) * 4;
    }
  }
  to[0] = r;
  to[1] = g;
  to[2] = b;
  to[3] = glass;
  to[4] = spin;
  to[5] = hop;
};
