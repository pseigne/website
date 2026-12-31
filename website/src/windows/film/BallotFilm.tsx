// The map of counties all the way through, each county a piece of its own. The pieces
// come apart into the data behind them, stack into bars, grow spikes, become circles
// in a chart that sorts them, and fly home with the color of their group.
import { useEffect, useRef, type RefObject } from "react";
import {
  batches,
  alongGives,
  alongVotes,
  blend,
  css,
  flight,
  grow,
  hash,
  lay,
  levels,
  loadCounties,
  MAP,
  MIDDLES,
  rgb,
  scatter,
  stack,
  trace,
  type Batch,
  type Counties,
  type Matrix,
  type Rgb,
  type Spots,
} from "./ballotMap";
import { clamp, mix, out, seg, still, useDraw, type Draw } from "./engine";
import "./ballot.css";

const BG = rgb("#1c2442");
const INK = rgb("#ffffff");
const GOLD = rgb("#ffc14d");
const QUIET = rgb("#303b68");
const INCOME = rgb("#8b96c4");
const PARTIES = [
  { name: "Democrats", driver: "education", color: rgb("#7ab5ff") },
  { name: "Republicans", driver: "owning a home", color: rgb("#ff7f69") },
];
const GROUPS = [
  { name: "Vote, don’t give", ask: "Build trust first", color: "#d39aff" },
  { name: "Give, don’t vote", ask: "Get them to the polls", color: "#ffc14d" },
  { name: "Vote and give", ask: "Give them a voice", color: "#58d6a7" },
  { name: "Neither", ask: "Show a path to win", color: "#6f7fc2" },
].map((group) => ({ ...group, color: rgb(group.color) }));
/** From the least to the most, in the eight shades of one color. */
const shades = (low: string, high: string) =>
  Array.from({ length: 8 }, (_, i) =>
    blend(rgb(low), rgb(high), (i / 7) ** 1.15),
  );
const GIVES = shades("#3a3f63", "#ffcf6b");
/** Small circles need more light than whole counties do. */
const circle = (level: number) => blend(GIVES[level], GIVES[7], 0.4);
const PEOPLE = shades("#4b3c66", "#ff9fb4");
const VOTES = shades("#383f78", "#bfa6ff");
const SHEETS = [
  { name: "Small donations", color: GIVES[7] },
  { name: "Census", color: PEOPLE[7] },
  { name: "ZIP codes to counties", color: rgb("#dfe3f6") },
  { name: "2024 turnout", color: VOTES[7] },
];
/** The one to follow through all four sheets, home of UW–Madison. */
const DANE = "Dane, WI";

type Stage = {
  w: number;
  h: number;
  dpr: number;
  wide: boolean;
  /** The part of the window the picture has to itself. */
  box: { x: number; y: number; w: number; h: number };
  bars: Spots & { left: number; right: number; width: number; base: number };
  chart: { x: number; y: number; w: number; h: number };
  together: Spots;
  apart: Spots;
  now: Spots;
  /** The map in the colors of each set of data, painted when first asked for. */
  sheet: (i: number) => HTMLCanvasElement;
  /** How many of them are painted. */
  ready: number;
  toBars: Batch[];
  toChart: Batch[];
  sorted: Batch[];
  /** When each county comes in, on opening and when its group does. */
  arrive: Float32Array;
  arriving: Batch[];
  light: Float32Array;
  groups: Batch[];
};
const GAP = [24, 14];

const stageOf = (all: Counties, w: number, h: number): Stage => {
  const wide = w > 820;
  const dpr = Math.min(2, devicePixelRatio);
  const left = wide ? 64 + Math.min(w * 0.25, 350) + 34 : 14;
  const top = wide ? 34 : h * (h < 620 ? 0.42 : 0.36);
  const box = {
    x: left,
    y: top,
    w: (wide ? w - 58 : w - 14) - left,
    h: h - (wide ? 34 : 26) - top,
  };
  const width = Math.min(box.w * 0.36, 300);
  const tall = box.h * (wide ? 0.82 : 0.8);
  const middle = box.x + box.w / 2;
  const between = Math.min(box.w * 0.1, 70);
  const base = box.y + box.h - (wide ? 24 : 4);
  const place: [number, number] = [
    middle - between / 2 - width,
    middle + between / 2,
  ];
  const bars = {
    ...stack(all, place, base, width, tall),
    left: place[0],
    right: place[1],
    width,
    base,
  };
  const chart = wide
    ? { x: box.x + 72, y: box.y + 64, w: box.w - 106, h: box.h - 130 }
    : { x: box.x + 36, y: box.y + 36, w: box.w - 52, h: box.h - 72 };
  const together = scatter(
    all,
    chart,
    wide ? Math.min(34, box.w * 0.04) : 16,
    wide ? 1.8 : 1.3,
  );
  const gap = GAP[wide ? 0 : 1];
  const push = (values: Float32Array, side: (group: number) => boolean) =>
    values.map((v, id) => v + (side(all.group[id]) ? gap : -gap));
  const apart = {
    ...together,
    x: push(together.x, (group) => group === 0 || group === 2),
    y: push(together.y, (group) => group === 0 || group === 3),
  };
  const gives = levels(all.gives);
  const each = (value: (id: number) => number) =>
    Float32Array.from({ length: all.n }, (_, id) => value(id));
  const arrive = each((id) => (1 - all.x[id] / 975) * 0.45 + hash(id) * 0.2);
  const light = each((id) => (all.x[id] / 975) * 0.5 + hash(id) * 0.15);
  const none = new Uint8Array(all.n);
  const bar = Uint8Array.from(bars.x, (x) => (x > middle ? 1 : 0));

  const scale = Math.min(box.w / MAP.w, box.h / MAP.h) * dpr;
  const paint = (level: Uint8Array | null, colors: Rgb[]) => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(MAP.w * scale);
    canvas.height = Math.ceil(MAP.h * scale);
    const g = canvas.getContext("2d")!;
    const m: Matrix = [scale, 0, 0, scale, -MAP.x * scale, -MAP.y * scale];
    colors.forEach((color, i) => {
      g.beginPath();
      for (let id = 0; id < all.n; id++)
        if (!level || level[id] === i) trace(g, all, id, m);
      g.fillStyle = css(color);
      g.fill();
      g.lineWidth = level ? 0.7 * dpr : 1.1 * dpr;
      g.strokeStyle = css(level ? BG : blend(BG, INK, 0.62));
      g.stroke();
    });
    return canvas;
  };
  const looks: (() => [Uint8Array | null, Rgb[]])[] = [
    () => [gives, GIVES],
    () => [levels(all.pop), PEOPLE],
    () => [null, [blend(BG, INK, 0.1)]],
    () => [levels(all.votes), VOTES],
    () => [none, [QUIET]],
  ];
  const painted: HTMLCanvasElement[] = [];
  return {
    w,
    h,
    dpr,
    wide,
    box,
    bars,
    chart,
    together,
    apart,
    now: { ...together, x: together.x.slice(), y: together.y.slice() },
    ready: 0,
    sheet: (i) => (painted[i] ??= paint(...looks[i]())),
    toBars: batches(gives, bar, bars.wait),
    toChart: batches(none, gives, together.wait),
    sorted: batches(gives, all.group, together.wait),
    arrive,
    arriving: batches(gives, none, arrive),
    light,
    groups: batches(none, all.group, light),
  };
};

export default function BallotFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const counties = useRef<Counties | null>(null);
  const stage = useRef<Stage | null>(null);
  const began = useRef(0);
  const pointer = useRef<[number, number] | null>(null);

  const wake = () =>
    canvas.current?.dispatchEvent(new Event("film-wake", { bubbles: true }));
  useEffect(() => {
    let here = true;
    void loadCounties().then((all) => {
      if (!here) return;
      counties.current = all;
      wake();
    });
    return () => void (here = false);
  }, []);

  useDraw(draws, ({ p, w, h, stop, time, hero, whole, under }) => {
    const all = counties.current;
    const element = canvas.current!;
    if (!all || !w) return;
    if (stage.current?.w !== w || stage.current.h !== h) {
      stage.current = stageOf(all, w, h);
      element.width = Math.round(w * stage.current.dpr);
      element.height = Math.round(h * stage.current.dpr);
    }
    began.current ||= time;
    const s = stage.current;
    const { box, wide, dpr } = s;
    const g = element.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    g.lineJoin = "round";
    g.strokeStyle = css(BG);
    const small = wide ? 16 : 13;
    const text = (
      words: string,
      x: number,
      y: number,
      {
        size = small,
        weight = 650,
        align = "left" as CanvasTextAlign,
        color = INK,
        alpha = 1,
      } = {},
    ) => {
      if (alpha <= 0) return;
      g.font = `${weight} ${size}px Gabarito, sans-serif`;
      g.textAlign = align;
      g.textBaseline = "alphabetic";
      g.fillStyle = css(color, alpha);
      g.fillText(words, x, y);
    };
    const sheet = (i: number, m: Matrix, alpha = 1) => {
      g.save();
      g.globalAlpha = alpha;
      g.transform(...m);
      g.drawImage(s.sheet(i), MAP.x, MAP.y, MAP.w, MAP.h);
      g.restore();
    };
    const middle = [box.x + box.w / 2, box.y + box.h / 2];
    // The key goes on one line if it fits, and on two if not.
    const line = box.w > 700;
    const legend = line ? 74 : wide ? 120 : h < 620 ? 48 : 86;
    /** The map lying flat on the page, with `room` left over and under it. */
    const flat = (room = wide ? 0 : legend) => {
      // A phone's map sits right under the words, wherever they end.
      if (!wide) {
        const top = under + 26;
        const high = h - 20 - room - top;
        const scale = Math.min(box.w / MAP.w, high / MAP.h);
        const spare = high - MAP.h * scale;
        const y = top + spare * 0.4 + (MAP.h * scale) / 2;
        return lay(middle[0], y, scale);
      }
      const high = box.h - room;
      const scale = Math.min(box.w / MAP.w, high / MAP.h);
      return lay(middle[0], box.y + high / 2, scale);
    };
    const ending = flat(legend);
    const between = (a: Matrix, b: Matrix, t: number) =>
      a.map((v, i) => mix(v, b[i], t)) as Matrix;
    const at = (m: Matrix, x: number, y: number) => [
      m[0] * x + m[2] * y + m[4],
      m[1] * x + m[3] * y + m[5],
    ];

    // Opening: the counties drop in one by one, from the East to the West.
    const came = still()
      ? 1
      : Math.max(clamp((time - began.current) / 2.1), clamp(whole.p * 6));
    const first = between(flat(54), flat(legend), hero);
    if (came < 1) {
      const sizeOf = (wait: number) => out(came, wait, wait + 0.35);
      for (const batch of s.arriving) {
        g.fillStyle = css(GIVES[batch.from]);
        grow(g, all, batch, first, s.arrive, sizeOf, h * 0.6);
      }
    }

    // Four sheets, one for each set of data
    const colored = still()
      ? 1
      : Math.max(clamp((time - began.current - 1.7) / 1.8), 1 - hero);
    const tilt = seg(p, 0.05, 0.75) * (1 - seg(p, 1.12, 1.5));
    const open = seg(p, 0.25, 0.95) * (1 - seg(p, 1.03, 1.42));
    const full = Math.min(box.w / 1085, (box.h - 30) / 900);
    const step = full * 192;
    if (came === 1 && p < 1.43) {
      const m = p < 1 ? first : flat();
      const scale = mix(m[0], full, tilt);
      const [, from] = at(m, MAP.x + MAP.w / 2, MAP.y + MAP.h / 2);
      const y = mix(from, middle[1] + (wide ? 14 : 8), tilt);
      // On a phone the names hang off the left side.
      const aside = wide ? 0 : Math.max(0, (box.w - full * 1010) / 2);
      const center = middle[0] + aside * tilt;
      const sheetAt = (i: number) =>
        lay(center, y + (i - 1.5) * step * open, scale, tilt, 0.36);
      const said = seg(p, 0.7, 1) * (1 - seg(p, 1, 1.2));
      for (let i = 3; i >= 0; i--) {
        if (i && open < 0.002) continue;
        sheet(i, sheetAt(i));
      }
      // The summary shows where it ends up: the four groups, over the first map.
      if (hero > 0.001 && colored > 0) {
        const size = (wait: number) =>
          out(colored, wait, wait + 0.35) *
          (1 - seg(1 - hero, wait * 0.8, wait * 0.8 + 0.45));
        for (const batch of s.groups) {
          g.fillStyle = css(GROUPS[batch.to].color);
          grow(g, all, batch, first, s.light, size);
        }
        key(first, seg(colored, 0.6, 1) * seg(hero, 0.6, 1));
      }
      if (said > 0) {
        // One county, found in all four
        const dane = all.name.indexOf(DANE);
        const spots = SHEETS.map((_, i) =>
          at(sheetAt(i), all.x[dane], all.y[dane]),
        );
        const top = spots[0][1] - (wide ? 64 : 34);
        g.fillStyle = css(INK, said);
        g.fillRect(spots[0][0] - 1, top, 2, (spots[3][1] - top) * said);
        g.beginPath();
        SHEETS.forEach((_, i) =>
          trace(g, all, dane, sheetAt(i), 1 + said * (wide ? 1.2 : 2)),
        );
        g.fill();
        text("Dane County, Wisconsin", spots[0][0], top - 8, {
          align: "center",
          weight: 700,
          alpha: said,
        });
        SHEETS.forEach(({ name, color }, i) => {
          const [left, y] = at(sheetAt(i), 2, 330);
          const x = wide ? left : box.x;
          const size = wide ? 18 : 13;
          g.font = `750 ${size}px Gabarito, sans-serif`;
          const long = g.measureText(name).width + size * 1.3;
          g.fillStyle = css(color, said);
          g.beginPath();
          g.roundRect(x, y - size, long, size * 1.8, size * 0.9);
          g.fill();
          text(name, x + size * 0.65, y + size * 0.24, {
            size,
            weight: 750,
            color: BG,
            alpha: said,
          });
        });
      }
    }

    // The map drains into two bars, and the bars go back up into the map
    const drain = seg(p, 1.42, 1.98);
    const flatter = lay(
      middle[0],
      middle[1] + box.h * (wide ? 0.16 : 0.22),
      Math.min(box.w / 965, (box.h * 0.8) / 440),
      1,
    );
    const back = seg(p, 2.04, 2.66);
    if (p >= 1.43 && p < 2.66) {
      const t = back > 0 ? 1 - back : clamp((p - 1.42) / 0.56);
      const m = back > 0 ? flatter : flat();
      for (const batch of s.toBars) {
        const { from, to } = batch;
        // Each block keeps a little of the shade it had on the map.
        const block = blend(BG, to ? INCOME : GOLD, 0.68 + (from / 7) * 0.32);
        g.fillStyle = css(
          back > 0
            ? blend(QUIET, block, clamp(t * 7))
            : blend(GIVES[from], block, drain),
        );
        flight(g, all, batch, m, s.bars, t, h * 0.05);
      }
      const said = seg(p, 1.86, 2) * (1 - seg(p, 2, 2.12));
      const { left, right, width, base } = s.bars;
      const tops = [
        base - box.h * (wide ? 0.82 : 0.8),
        base - box.h * (wide ? 0.82 : 0.8) * 0.53,
      ];
      const size = wide ? 24 : 16;
      text("Education", left + width / 2, tops[0] - 16, {
        size,
        weight: 750,
        align: "center",
        color: GOLD,
        alpha: said,
      });
      text(
        wide ? "Household income" : "Income",
        right + width / 2,
        tops[1] - 16,
        {
          size,
          weight: 750,
          align: "center",
          color: blend(INCOME, INK, 0.5),
          alpha: said,
        },
      );
    }

    // Spikes: what a county gives each party, for each person in it
    const rise = seg(p, 2.7, 3) * (1 - seg(p, 3.02, 3.3));
    if (p >= 2.4 && p < 3.3) {
      if (p >= 2.66 && p < 3.2) sheet(4, flatter);
      const turn = stop(3);
      const highest = Math.min(
        box.h * (wide ? 0.5 : 0.42),
        flatter[0] * (wide ? 330 : 560),
      );
      [all.dem, all.rep].forEach((values, party) => {
        if (party ? turn === 0 : turn === 1) return;
        const { name, driver, color } = PARTIES[party];
        // Short ones first and darker, so the tall ones stand out.
        [0, 0.09, 0.22].forEach((least, i, all3) => {
          g.beginPath();
          for (let id = 0; id < all.n; id++) {
            const share = clamp(values[id] / 20) ** 0.8;
            if (share < least || share >= (all3[i + 1] ?? 2)) continue;
            const wait = (all.x[id] / 975) * 0.6;
            const t = seg(turn, wait, wait + 0.4);
            // The North lands first, so its spikes start first.
            const north = 2.4 + (all.y[id] / 610) * 0.25;
            const west = 3.02 + (all.x[id] / 975) * 0.08;
            const up =
              seg(p, north, north + 0.35) * (1 - seg(p, west, west + 0.2));
            const tall = share * highest * up * (party ? t : 1 - t);
            if (tall < 0.6) continue;
            const x =
              flatter[0] * all.x[id] + flatter[2] * all.y[id] + flatter[4];
            const y =
              flatter[1] * all.x[id] + flatter[3] * all.y[id] + flatter[5];
            const half = (wide ? 1.5 : 1) + i * 0.4;
            g.moveTo(x - half, y);
            g.lineTo(x, y - tall);
            g.lineTo(x + half, y);
          }
          g.fillStyle = css(blend(BG, color, [0.55, 0.8, 1][i]));
          g.fill();
        });
        const alpha = rise * clamp((party ? turn : 1 - turn) * 2 - 1);
        text(name, box.x + 10, box.y + (wide ? 34 : 16), {
          size: wide ? 34 : 20,
          weight: 800,
          color,
          alpha,
        });
        text(
          `Strongest driver: ${driver}`,
          box.x + 10,
          box.y + (wide ? 62 : 36),
          { size: wide ? 18 : 14, alpha },
        );
      });
    }

    // Every county as a circle, by how many vote and how much they give
    const leave = clamp((p - 3.2) / 0.75);
    const home = clamp((p - 4.06) / 0.8);
    const sort = stop(4);
    if (p >= 3.2 && p < 4.86) {
      const { x, y, w: cw, h: ch } = s.chart;
      const shown = seg(p, 3.75, 4) * (1 - seg(p, 4, 4.18));
      const apart = seg(sort, 0.35, 1);
      const gap = GAP[wide ? 0 : 1] * apart;
      const mx = x + alongVotes(MIDDLES[0]) * cw;
      const my = y + ch - alongGives(MIDDLES[1]) * ch;
      const drawn = seg(sort, 0, 0.4);
      g.fillStyle = css(INK, 0.55 * shown);
      g.fillRect(
        mx - 1,
        my - (my - y + gap) * drawn,
        2,
        (ch + gap * 2) * drawn,
      );
      g.fillRect(mx - (mx - x + 24) * drawn, my - 1, (cw + 48) * drawn, 2);
      for (let id = 0; id < all.n; id++) {
        s.now.x[id] = mix(s.together.x[id], s.apart.x[id], apart);
        s.now.y[id] = mix(s.together.y[id], s.apart.y[id], apart);
      }
      const t = home > 0 ? 1 - home : leave;
      const colored = seg(sort, 0.25, 0.8);
      const m = home > 0 ? flat() : flatter;
      const list = home > 0 || sort > 0 ? s.sorted : s.toChart;
      for (const batch of list) {
        const { from, to } = batch;
        let color: Rgb;
        if (list === s.toChart)
          color = blend(QUIET, circle(to), seg(p, 3.12, 3.46));
        else {
          const group = GROUPS[to].color;
          color = blend(circle(from), group, colored);
          if (home > 0 && to) color = blend(group, QUIET, seg(p, 4.4, 4.8));
        }
        g.fillStyle = css(color);
        flight(g, all, batch, m, s.now, t, h * 0.1);
      }
      const under = y + ch + (wide ? 50 : 30);
      text("More people vote →", wide ? mx : mx - 14, under, {
        align: "center",
        alpha: shown,
      });
      g.save();
      g.translate(x - (wide ? 34 : 18) - gap, y - gap);
      g.rotate(-Math.PI / 2);
      text("More donations per person →", 0, 0, {
        align: "right",
        alpha: shown,
      });
      g.restore();
      const named = seg(sort, 0.6, 1) * shown;
      GROUPS.forEach(({ name, color }, i) => {
        const right = i === 0 || i === 2;
        const low = i === 0 || i === 3;
        const across = right ? x + cw + gap : x - gap;
        const down = low ? under : y - gap - 10;
        text(name, across, down, {
          size: wide ? 21 : 14,
          weight: 800,
          align: right ? "right" : "left",
          color: i === 3 ? blend(color, INK, 0.35) : color,
          alpha: named,
        });
      });
    }

    // Home again, one group at a time and then all of them
    if (p >= 4.86) {
      const last = seg(p, 8.05, 8.7);
      const m = between(flat(), ending, last);
      sheet(4, m);
      // A phone has room for what the colors mean from the start.
      if (!wide) key(m, seg(p, 4.75, 5), 8.9 - p);
      const again = clamp((p - 8.1) / 0.75);
      for (const batch of s.groups) {
        const i = batch.to;
        const on = i ? clamp((p - 4.3 - i) / 0.62) : 1;
        const off = i < 3 ? clamp((p - 5.05 - i) / 0.55) : 0;
        g.fillStyle = css(GROUPS[i].color);
        grow(g, all, batch, m, s.light, (wait) =>
          Math.max(
            out(on, wait, wait + 0.35) * (1 - seg(off, wait, wait + 0.35)),
            i < 3 ? out(again, wait, wait + 0.35) : 0,
          ),
        );
      }
      const said = seg(p, 8.7, 9);
      if (wide && said > 0) key(m, said);
    }
    /** What each color means. `alone` is how much one group stands out over the others. */
    function key(m: Matrix, full: number, alone = 0) {
      const bottom = m[3] * (MAP.y + MAP.h) + m[5];
      const cell = box.w / (line ? 4 : 2);
      const row = wide ? 52 : h < 620 ? 20 : 42;
      GROUPS.forEach(({ name, ask, color }, i) => {
        const away = Math.min(1, Math.abs(p - 5 - i)) * clamp(alone);
        const alpha = full * mix(1, 0.4, away);
        const x = box.x + (line ? i : i % 2) * cell + 4;
        const y =
          bottom + (wide ? 34 : 24) + (line ? 0 : Math.floor(i / 2) * row);
        g.fillStyle = css(color, alpha);
        g.beginPath();
        g.roundRect(x, y - 13, 15, 15, 4);
        g.fill();
        text(name, x + 23, y, { size: wide ? 18 : 14, weight: 750, alpha });
        if (h >= 620 || wide)
          text(ask, x + 23, y + (wide ? 23 : 18), {
            size: wide ? 16 : 13,
            weight: 500,
            alpha: alpha * 0.85,
          });
      });
    }

    // What this map is
    const note = seg(p, 8.7, 9);
    if (note > 0)
      text(
        wide
          ? "Rebuilt from public records. Alaska isn’t in the data."
          : "Rebuilt from public records, without Alaska",
        wide ? box.x + 4 : w / 2,
        h - (wide ? 20 : 10),
        {
          size: wide ? 15 : 12,
          weight: 500,
          align: wide ? "left" : "center",
          alpha: note * 0.75,
        },
      );

    // What the shades of the first map mean
    const start =
      seg(came, 0.7, 1) * (1 - seg(p, 0.05, 0.25)) * (1 - seg(hero, 0, 0.4));
    if (start > 0) {
      const each = wide ? Math.min(34, box.w / 24) : 18;
      const x = middle[0] - each * 4;
      const y = first[3] * (MAP.y + MAP.h) + first[5] + (wide ? 38 : 28);
      GIVES.forEach((color, i) => {
        g.fillStyle = css(color, start);
        g.fillRect(x + i * each, y - 12, each - 1, 12);
      });
      text("Gives less", x - 10, y, { align: "right", alpha: start });
      text(wide ? "Gives more per person" : "Gives more", x + each * 8 + 8, y, {
        alpha: start,
      });
    }

    // Point at a county to read it
    const spot = pointer.current;
    const m = p >= 4.9 ? (p > 8.9 ? ending : flat()) : p < 0.03 ? first : null;
    if (spot && m && came === 1) {
      const mx = (spot[0] - m[4]) / m[0];
      const my = (spot[1] - m[5]) / m[3];
      for (let id = 0; id < all.n; id++) {
        if (Math.abs(all.x[id] - mx) > 60 || Math.abs(all.y[id] - my) > 60)
          continue;
        g.beginPath();
        trace(g, all, id, m);
        if (!g.isPointInPath(spot[0] * dpr, spot[1] * dpr)) continue;
        g.lineWidth = 2.5;
        g.strokeStyle = css(INK);
        g.stroke();
        const words =
          p < 1
            ? all.name[id]
            : `${all.name[id]}: ${GROUPS[all.group[id]].name.toLowerCase()}`;
        g.font = `700 16px Gabarito, sans-serif`;
        const wideLabel = g.measureText(words).width + 24;
        const x = clamp(spot[0] - wideLabel / 2, box.x, w - 60 - wideLabel);
        const y = Math.max(spot[1] - 50, 10);
        g.fillStyle = css(INK);
        g.beginPath();
        g.roundRect(x, y, wideLabel, 32, 16);
        g.fill();
        text(words, x + 12, y + 21, { weight: 700, size: 16, color: BG });
        break;
      }
    }
    // While nothing moves, paint the next sheets, one a frame.
    if (came === 1 && s.ready < 5) s.sheet(s.ready++);
    return came < 1 || colored < 1 || s.ready < 5;
  });
  const point = (to: [number, number] | null) => {
    pointer.current = to;
    wake();
  };
  return (
    <canvas
      ref={canvas}
      className="f-canvas"
      role="img"
      aria-label="A map of 3,112 U.S. counties. The counties leave the map to become bars, spikes and circles in a chart of voting against giving, and come back colored by four groups: vote but don’t give, give but don’t vote, both, and neither."
      onPointerMove={(event) => {
        if (event.pointerType === "touch") return;
        const { left, top } = event.currentTarget.getBoundingClientRect();
        point([event.clientX - left, event.clientY - top]);
      }}
      onPointerLeave={() => point(null)}
    />
  );
}
