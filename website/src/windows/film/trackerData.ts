// What the tracker's film draws. Places are in the pixels of the page's own drawing of
// the race, so that the film's race can land exactly on the one in the screenshot.
export const SHOT = { w: 1200, h: 806 };
export const TRACK = { x: 866, w: 162, middle: 947 };
/** Where 16th place is, and how far a meter goes. */
export const LINE = 343.5;
export const METER = 14.2;
const LANE_X = [874.5, 895.5, 915.5, 936, 956.5, 976.5, 997.5, 1017.5];

/** The 50 fastest men's milers of 2026, as 16th place reaches the line. */
export const RUNNERS = (
  [
    [3, 129.5], [4, 158.5], [3, 186.5], [4, 188.5], [2, 193.5], [5, 200], [1, 205],
    [6, 217.5], [0, 228.5], [7, 239.5], [0, 250.5], [7, 260.5], [3, 305.5], [4, 319.5],
    [3, 339.5], [4, 343.5], [3, 388], [4, 390], [2, 395], [5, 408], [1, 416], [0, 427],
    [6, 427], [7, 438], [1, 439], [2, 441], [0, 449], [3, 477], [3, 511], [4, 521],
    [2, 526], [5, 533], [1, 535.5], [0, 538.5], [6, 538], [7, 552], [0, 560], [1, 560],
    [6, 564], [7, 572], [2, 575], [5, 575], [3, 613.5], [4, 616], [2, 620], [5, 621],
    [1, 625], [6, 631], [0, 639], [7, 643],
  ] as [lane: number, y: number][]
).map(([lane, y]) => ({ x: LANE_X[lane], y })); // prettier-ignore
/** Places in that list, counted from 0. */
export const CUTOFF = 15;
export const SCRATCHED = 2;
export const REPLACED_BY = 16;

/** The mark of the 16th person on each season's final indoor list. */
export const FIRST = 2013;
export const CANCELLED = 2020 - FIRST;
export const JUMP = 2022 - FIRST;
const EVENTS: [name: string, marks: string][] = [
  [
    "Men’s mile",
    "3:58.66 3:59.12 3:58.25 3:58.22 3:58.53 3:57.64 3:58.55 3:58.09 3:57.78 3:55.89 3:55.58 3:54.62 3:53.82 3:53.90",
  ],
  [
    "Women’s mile",
    "4:36.59 4:36.22 4:38.00 4:37.29 4:35.76 4:36.30 4:35.15 4:36.35 4:37.53 4:34.89 4:33.14 4:30.87 4:28.33 4:28.30",
  ],
  [
    "Women’s 5000m",
    "15:56.42 16:00.15 16:01.51 15:52.94 15:55.91 15:46.85 15:42.13 15:52.54 16:01.26 15:41.51 15:40.41 15:33.98 15:27.86 15:14.76",
  ],
  [
    "Men’s 5000m",
    "13:45.43 13:44.85 13:47.22 13:48.18 13:49.00 13:46.28 13:41.21 13:40.99 13:43.72 13:26.44 13:26.11 13:27.43 13:20.76 13:22.28",
  ],
];
/** How far behind the men's mile's fastest season its slowest one finishes. */
export const SPREAD = 36.6;
/** How far their streaks reach behind that. */
export const BEHIND = 3.4;
const seconds = (mark: string) => {
  const [m, s] = mark.split(":");
  return Number(m) * 60 + Number(s);
};
export const CUTOFFS = EVENTS.map(([name, marks]) => {
  const times = marks.split(" ").map(seconds);
  const best = Math.min(...times);
  const range = Math.max(...times) - best;
  return {
    name,
    times,
    /** Meters behind the fastest season. Other events are stretched to fill as much. */
    behind: times.map((t) => ((t - best) / range) * SPREAD),
  };
});
export const SEASONS = CUTOFFS[0].times.length;
export const clockOf = (time: number) => {
  const hundredths = Math.round(time * 100);
  const rest = hundredths % 6000;
  return `${Math.floor(hundredths / 6000)}:${String(Math.floor(rest / 100)).padStart(2, "0")}.${String(rest % 100).padStart(2, "0")}`;
};

/** Which season each of the 50 dots turns into. 16th place becomes 2026. */
export const BECOMES = (() => {
  const seasons = new Array<number>(RUNNERS.length).fill(-1);
  seasons[CUTOFF] = SEASONS - 1;
  for (let k = 0; k < SEASONS - 1; k++) {
    const x = TRACK.x + ((k + 0.5) / SEASONS) * TRACK.w;
    const cost = (i: number) =>
      Math.abs(RUNNERS[i].x - x) * 4 + Math.abs(RUNNERS[i].y - LINE);
    let near = -1;
    RUNNERS.forEach((_, i) => {
      if (seasons[i] < 0 && (near < 0 || cost(i) < cost(near))) near = i;
    });
    seasons[near] = k;
  }
  return seasons;
})();
