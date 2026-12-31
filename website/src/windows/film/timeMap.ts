// Where every day of the millennium sits. One day is one unit wide. Days make a month,
// months a year, and so on, each one nested in the next.

export const DAY = 864e5;
export type Box = { x: number; y: number; w: number; h: number };
/** How many go across, and the space between them. */
type Grid = { across: number; gapX: number; gapY: number };
type Grids = { year: Grid; decade: Grid; century: Grid; millennium: Grid };
const WIDE: Grids = {
  year: { across: 3, gapX: 1.4, gapY: 1.2 },
  decade: { across: 5, gapX: 3, gapY: 6 },
  century: { across: 2, gapX: 11, gapY: 13 },
  millennium: { across: 5, gapX: 72, gapY: 42 },
};
/** Closer to square, for a phone. */
const PHONE: Grids = {
  year: { across: 3, gapX: 1.4, gapY: 2 },
  decade: { across: 4, gapX: 3, gapY: 6 },
  century: { across: 3, gapX: 14, gapY: 19 },
  millennium: { across: 4, gapX: 40, gapY: 70 },
};
const leap = (year: number) =>
  (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
const LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
/** The weekday of January 1. */
const firstOf = (year: number) => new Date(year, 0, 1).getDay();
export const kindOf = (year: number) => firstOf(year) * 2 + +leap(year);

/** `room` is the shape of the space for the millennium, whose centuries spread to fill it. */
export const mapOf = (wide: boolean, room: number) => {
  const base = wide ? WIDE : PHONE;
  const grids = { ...base, millennium: { ...base.millennium } };
  const size = (w: number, h: number, count: number, grid: Grid) => {
    const down = Math.ceil(count / grid.across);
    return {
      w: w * grid.across + grid.gapX * (grid.across - 1),
      h: h * down + grid.gapY * (down - 1),
    };
  };
  const month = { w: 7, h: 6 };
  const year = size(7, 6, 12, grids.year);
  const decade = size(year.w, year.h, 10, grids.decade);
  const century = size(decade.w, decade.h, 10, grids.century);
  if (wide) {
    const { gapY } = grids.millennium;
    const spare = room * (century.h * 2 + gapY) - century.w * 5;
    grids.millennium.gapX = Math.max(26, Math.min(190, spare / 4));
  }
  const millennium = size(century.w, century.h, 10, grids.millennium);
  const at = (i: number, part: { w: number; h: number }, grid: Grid) => ({
    x: (i % grid.across) * (part.w + grid.gapX),
    y: Math.floor(i / grid.across) * (part.h + grid.gapY),
  });
  /** The box of a century, decade or year, counted from the start of the millennium. */
  const centuryBox = (i: number): Box => ({
    ...at(i, century, grids.millennium),
    ...century,
  });
  const decadeBox = (i: number): Box => {
    const outer = centuryBox(Math.floor(i / 10));
    const { x, y } = at(i % 10, decade, grids.century);
    return { x: outer.x + x, y: outer.y + y, ...decade };
  };
  const yearBox = (i: number): Box => {
    const outer = decadeBox(Math.floor(i / 10));
    const { x, y } = at(i % 10, year, grids.decade);
    return { x: outer.x + x, y: outer.y + y, ...year };
  };
  /** The days of a kind of year, laid out as twelve calendar pages. */
  const days = (kind: number) => {
    let weekday = Math.floor(kind / 2);
    return LENGTHS.flatMap((length, m) => {
      const { x, y } = at(m, month, grids.year);
      const count = m === 1 && kind % 2 ? 29 : length;
      const first = weekday;
      weekday = (weekday + count) % 7;
      return Array.from({ length: count }, (_, d) => ({
        month: m,
        date: d + 1,
        x: x + ((first + d) % 7),
        y: y + Math.floor((first + d) / 7),
      }));
    });
  };
  const kinds = Array.from({ length: 14 }, (_, kind) => days(kind));
  return {
    grids,
    year,
    centuryBox,
    decadeBox,
    yearBox,
    monthAt: (m: number) => at(m, month, grids.year),
    kinds,
    millennium: { x: 0, y: 0, ...millennium },
  };
};
export type Map = ReturnType<typeof mapOf>;

/** Today, and the boxes it is in: day, month, year, decade, century, millennium. */
export const todayIn = (map: Map, now: Date) => {
  const full = now.getFullYear();
  const start = Math.floor(full / 1000) * 1000;
  const year = full - start;
  const days = map.kinds[kindOf(full)];
  const index = days.findIndex(
    ({ month, date }) => month === now.getMonth() && date === now.getDate(),
  );
  const box = map.yearBox(year);
  const inMonth = days.filter(({ month }) => month === now.getMonth());
  const day = days[index];
  const page = map.monthAt(day.month);
  const boxes: Box[] = [
    { x: box.x + day.x, y: box.y + day.y, w: 1, h: 1 },
    {
      x: box.x + page.x,
      y: box.y + page.y,
      w: 7,
      h: inMonth.at(-1)!.y - page.y + 1,
    },
    box,
    map.decadeBox(Math.floor(year / 10)),
    map.centuryBox(Math.floor(year / 100)),
    map.millennium,
  ];
  return { start, year, days, index, day, boxes };
};
/** When today, this month, this year and so on start and end, and what to call them. */
export const stretchesOf = (now: Date) => {
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  const years = (length: number): [number, number] => {
    const from = Math.floor(y / length) * length;
    return [+new Date(from, 0, 1), +new Date(from + length, 0, 1)];
  };
  return [
    {
      span: [+new Date(y, m, d), +new Date(y, m, d + 1)],
      name: "today",
      digits: 5,
    },
    {
      span: [+new Date(y, m, 1), +new Date(y, m + 1, 1)],
      name: now.toLocaleString("en-US", { month: "long" }),
      digits: 7,
    },
    { span: years(1), name: String(y), digits: 8 },
    { span: years(10), name: `the ${y - (y % 10)}s`, digits: 9 },
    { span: years(100), name: "this century", digits: 10 },
    { span: years(1000), name: "this millennium", digits: 11 },
  ];
};

/** The 1,440 minutes of a day as rings of dots, in the order a clock hand passes them. */
const RINGS = Array.from({ length: 17 }, (_, i) => i + 7);
export const RIM = 23.6;
export const MINUTES = (() => {
  const total = RINGS.reduce((sum, ring) => sum + ring, 0);
  let given = 0;
  let sum = 0;
  return RINGS.flatMap((ring) => {
    sum += ring;
    const count = Math.round((1440 * sum) / total) - given;
    given += count;
    return Array.from({ length: count }, (_, i) => {
      const turn = (i + 0.5) / count;
      return {
        turn,
        x: (Math.sin(turn * Math.PI * 2) * ring) / RIM,
        y: (-Math.cos(turn * Math.PI * 2) * ring) / RIM,
      };
    });
  }).sort((a, b) => a.turn - b.turn);
})();

/** The dots in the screenshot of the site, in its own pixels. */
export const SHOT = {
  w: 1024,
  h: 775,
  /** How many days were over when I took it. */
  over: 150,
  dot: (i: number) => [
    64.5 + (i % 32) * 28.79,
    152 + Math.floor(i / 32) * 28.8,
  ],
  radius: 9,
};
