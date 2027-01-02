// Every dot is a college runner. The camera pulls back from a finish to all 4,720 of them,
// and the finish line stays: it becomes the zero they are sorted around, then the line
// fitted to them, then the finish the models don't get to.
import { byMouse } from "../../library/live";
import { useEffect, useRef, type RefObject } from "react";
import { FIRST, GAIN } from "../../data/runners";
import { clock } from "../../data/songs";
import { clamp, mix, out, seg, setFloor, useDraw, type Draw } from "./engine";
import {
  COUNT,
  FACTORS,
  factorX,
  FEW,
  gainX,
  gainY,
  GAPS,
  hash,
  LANE,
  laneY,
  lanes,
  lanesFrom,
  LEARN,
  MODELS,
  NEW,
  ninetyNine,
  PER_LANE,
  pile,
  cloud,
  SPEED,
  START,
  STRAIGHT,
  TO_GO,
  TREE,
  treeAt,
  areaOf,
  finishPrint,
  LAST_NAMES,
  resultsAt,
  restAt,
  type Area,
  type Layout,
} from "./study";
import StudyPhotos from "./StudyPhotos";
import "./study.css";

type Rgb = [number, number, number];
const blend = (a: Rgb, b: Rgb, t: number): Rgb => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
];
const css = (c: Rgb, alpha = 1) =>
  `rgba(${c.map(Math.round).join(",")},${alpha})`;
const BLACK: Rgb = [13, 13, 15];
const SLOWER: Rgb = [255, 158, 107];

const HEROES = GAPS.length;
/** A team, for the theory about its engineers. Not from the data. */
const TEAM = Array.from({ length: 14 }, (_, i) => ({
  along: 0.6 + ((i * 5) % 14) * 0.026,
  lane: i / 13,
  engineer: i % 4 === 2,
}));

const PLAIN = 0;
const FASTER = 1;
const LESS = 2;
const DIM = 3;
/** The color of a dot at each rest. */
const toneAt = (rest: number, i: number) => {
  if (rest < 4) return PLAIN;
  if (rest < 9) return GAIN[i] > 0 ? FASTER : GAIN[i] < 0 ? LESS : PLAIN;
  if (rest < 11) return DIM;
  if (rest === 11) return FASTER;
  if (rest === 12) {
    const share = MODELS[i % 4][1];
    const place = Math.floor(i / 4) / PER_LANE;
    return place < Math.abs(share) ? (share > 0 ? FASTER : LESS) : DIM;
  }
  return i < FEW ? FASTER : PLAIN;
};
const TONES = Array.from({ length: 14 }, (_, rest) =>
  Uint8Array.from({ length: COUNT }, (_, i) => toneAt(rest, i)),
);
/** How far each of the pack is from the middle of the track, on a bell curve. */
const SPREAD = Float32Array.from(
  { length: COUNT },
  (_, i) =>
    (hash(i + 0.1) + hash(i + 0.2) + hash(i + 0.3) + hash(i + 0.5) - 2) / 2,
);
/** How many runners are around each one, which is how wide the pack is there. */
const CROWD = (() => {
  const counts = new Float32Array(40);
  const slot = (m: number) => clamp(m / 75, 0, 38.99);
  for (const m of TO_GO) counts[Math.floor(slot(m))]++;
  const most = Math.max(...counts);
  return Float32Array.from(TO_GO, (m) => {
    const s = Math.max(0, slot(m) - 0.5);
    const at = Math.floor(s);
    return Math.sqrt(mix(counts[at], counts[at + 1], s - at) / most);
  });
})();
const STEPS = 8;
/** Every pair of colors at every step between them, and again for the few at the end. */
const KINDS = 16 * (STEPS + 1);
/** The dots of each kind, chained together, so that a kind is drawn in one go. */
const first = new Int32Array(KINDS * 2);
const after = new Int32Array(COUNT);
const MISSES = NEW.map((i) => treeAt(FIRST[i]));

export default function StudyFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const paints = useRef<{
    bg: Rgb;
    ink: Rgb;
    accent: Rgb;
    dots: string[];
  } | null>(null);
  const layouts = useRef<{ key: string; made: Layout[]; now: Float32Array }>({
    key: "",
    made: [],
    now: new Float32Array(COUNT * 2),
  });
  const pointer = useRef<[number, number] | null>(null);

  useEffect(() => {
    // Any CSS color, read back as numbers.
    const probe = document.createElement("canvas").getContext("2d", {
      willReadFrequently: true,
    })!;
    // The window's own color. The stage has another one under the photos.
    const style = getComputedStyle(canvas.current!.closest(".w-sheet")!);
    const read = (name: string): Rgb => {
      probe.fillStyle = style.getPropertyValue(name).trim();
      probe.fillRect(0, 0, 1, 1);
      const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
      return [r, g, b];
    };
    const bg = read("--hero");
    const ink = read("--hero-ink");
    const accent = read("--hero-accent");
    // The colors of the dots, and the steps between each two of them.
    const tones = [blend(bg, ink, 0.88), accent, SLOWER, blend(bg, ink, 0.24)];
    const dots = Array.from({ length: KINDS }, (_, kind) => {
      const pair = Math.floor(kind / (STEPS + 1));
      const step = (kind % (STEPS + 1)) / STEPS;
      return css(blend(tones[pair >> 2], tones[pair & 3], step));
    });
    paints.current = { bg, ink, accent, dots };
  }, []);

  useDraw(draws, ({ p, stop, w, h, open }) => {
    const element = canvas.current!;
    if (!paints.current || !w) return;
    const { bg: green, ink, accent, dots } = paints.current;
    const dpr = Math.min(2, devicePixelRatio);
    if (
      element.width !== Math.round(w * dpr) ||
      element.height !== Math.round(h * dpr)
    ) {
      element.width = Math.round(w * dpr);
      element.height = Math.round(h * dpr);
    }
    const g = element.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);

    const area = areaOf(w, h);
    const { wide } = area;
    const { left, right, top, base } = area;
    const last: Area = {
      ...area,
      top: wide ? Math.max(h * 0.42, 296) : Math.max(h * 0.44, 296),
    };
    /** Which rest it is at. The photos take up the first few. */
    const u = restAt(p, stop);
    // Black under the photos, and green once it is about everyone.
    const bg = blend(BLACK, green, seg(u, 4.1, 4.8));
    const hero = css(bg);
    const stage = element.closest<HTMLElement>(".f-stage")!.style;
    if (stage.getPropertyValue("--hero") !== hero) {
      stage.setProperty("--hero", hero);
      setFloor(element, hero);
    }
    /** The same for the dots, which wait under the photos. */
    const q = u < 5 ? clamp(u - 3, 0, 2) : Math.max(2, u - 4);
    /** The team, between the last five meters and everyone. */
    const team = seg(u, 5.1, 5.6) * (1 - seg(u, 6.1, 6.5));
    const print = finishPrint(area);
    const printed = seg(u, 2.88, 3.02) * (1 - seg(u, 4.35, 4.7));
    const text = (size: number, weight = 700) => {
      g.font = `${weight} ${size}px Gabarito, sans-serif`;
    };
    const small = wide ? 17 : 13;
    const large = wide ? 38 : 24;
    const write = (
      words: string,
      x: number,
      y: number,
      alpha: number,
      align: CanvasTextAlign = "left",
      color = ink,
    ) => {
      if (alpha <= 0.01) return;
      g.fillStyle = css(color, alpha);
      g.textAlign = align;
      g.fillText(words, x, y);
    };
    g.textBaseline = "alphabetic";

    // The camera: pixels to a meter, and where the finish is.
    const width = right - left;
    const zooms = [
      (width * 0.76) / (GAPS[10] * SPEED),
      (width * (wide ? 0.27 : 0.42)) / (0.03 * SPEED),
      width / 100,
      width / 2560,
    ];
    const at = Math.min(2, Math.floor(q));
    const move = q >= 3 ? 1 : seg(q, at, at + 1);
    const zoom = Math.exp(
      mix(Math.log(zooms[at]), Math.log(zooms[at + 1]), move),
    );
    const finishes = [left + width * 0.93, print.line, right, right];
    const finish = mix(finishes[at], finishes[at + 1], move);
    const track = 1 - seg(q, 3.05, 3.5);
    const band = h - top;
    if (track > 0) {
      g.fillStyle = css(ink, 0.06 * track);
      g.fillRect(0, top, w, band);
      g.fillStyle = css(ink, 0.2 * track);
      for (let lane = 0; lane <= 6; lane++)
        g.fillRect(0, top + (lane / 6) * band - 1, w, 2);
      // A mark every meter, ten meters and so on, whichever fit.
      for (const every of [0.1, 1, 10, 100, 1000]) {
        const gap = every * zoom;
        const shown = clamp((gap - 60) / 120) * clamp((w * 1.2 - gap) / 300);
        if (shown <= 0) continue;
        g.fillStyle = css(ink, 0.13 * shown * track);
        for (let x = finish - gap; x > 0; x -= gap)
          g.fillRect(x - 1, top, 2, band);
        for (let x = finish + gap; x < w; x += gap)
          g.fillRect(x - 1, top, 2, band);
      }
    }

    // The last five meters of the straight
    const straight = seg(q, 1.6, 1.98) * (1 - seg(u, 5.05, 5.4));
    if (straight > 0) {
      const five = 5 * zoom;
      g.fillStyle = css(accent, 0.4 * straight);
      g.fillRect(finish - five, top, five, band);
      const huge = Math.min(band * 0.42, width * 0.3);
      const y = top + band * (wide ? 0.55 : 0.5);
      text(huge, 800);
      write("95%", left - huge * 0.03, y, straight);
      text(wide ? 26 : 16, 700);
      write("Training, diet and sleep", left, y + (wide ? 44 : 28), straight);
      text(large * 1.5, 800);
      write("5%", finish - five - 40, y, straight, "right", accent);
      text(wide ? 26 : 16, 700);
      const under = y + (wide ? 44 : 28);
      write("The rest", finish - five - 40, under, straight, "right");
    }

    // The eleven at the line, with their speed behind them
    const pair = seg(q, 0, 1) * (1 - seg(q, 1, 2));
    const radius =
      q < 1
        ? mix(wide ? 19 : 8, Math.min(band * 0.16, width * 0.09), seg(q, 0, 1))
        : q < 2
          ? mix(Math.min(band * 0.16, width * 0.09), wide ? 8 : 4, seg(q, 1, 2))
          : mix(wide ? 8 : 4, wide ? 2.6 : 1.5, seg(q, 2, 3));
    const packed = seg(q, 2, 3);
    const floor = wide ? 48 : 40;
    // They set off from their row in the results.
    const list = resultsAt(area);
    const away = (i: number) => seg(u, 1.3 + i * 0.012, 1.8 + i * 0.012);
    const heroes =
      (1 - printed) * (1 - seg(u, 5.1, 5.5) + seg(u, 6.4, 6.8)) * clamp(u);
    const heroX = (i: number) => {
      let gap = GAPS[i];
      if (i === 1) gap = mix(gap, 0.03, pair);
      else if (i > 1) gap += pair * 1.1;
      const meters = mix(gap * SPEED, TO_GO[i], packed);
      const x = finish - meters * zoom - radius;
      return mix(list.x + list.row * 0.55, x, away(i));
    };
    const middle = top + band * 0.5;
    const packY = (i: number) =>
      middle + SPREAD[i] * band * 0.5 * mix(0.12, 0.92, CROWD[i]);
    const heroY = (i: number) => {
      const spread = top + 66 + LANE[i] * (band - 66 - floor - radius);
      const y = mix(
        mix(spread, middle + (i ? 1 : -1) * band * 0.26, i < 2 ? pair : 0),
        packY(i),
        packed,
      );
      return mix(list.y + 8 + (i + 0.5) * list.row, y, away(i));
    };
    const trail = 1 - seg(q, 1.7, 2.6);
    if (trail > 0)
      for (let i = 0; i < HEROES; i++) {
        const [x, y] = [heroX(i), heroY(i)];
        const long = radius * mix(9, 3, seg(q, 1, 1.9));
        if (x < -radius) continue;
        const fade = g.createLinearGradient(x - long, 0, x, 0);
        fade.addColorStop(0, css(accent, 0));
        fade.addColorStop(1, css(accent, 0.5 * trail * heroes * away(i)));
        g.fillStyle = fade;
        g.beginPath();
        g.moveTo(x - long, y);
        g.lineTo(x, y - radius);
        g.lineTo(x, y + radius);
        g.fill();
      }

    // Axes for the piles and the clouds
    const piled = seg(q, 3.6, 3.95) * (1 - seg(q, 4.05, 4.3));
    if (piled > 0) {
      text(small, 650);
      for (const gain of [-60, 60])
        write(
          `${Math.abs(gain)} s ${gain < 0 ? "slower" : "faster"}`,
          gainX(area, gain),
          base + 26,
          piled * 0.9,
          "center",
        );
      write("No change", gainX(area, 0), base + 26, piled * 0.9, "center");
      const count = (words: string, name: string, x: number, color: Rgb) => {
        text(wide ? 64 : 30, 800);
        write(words, x, top + band * 0.3, piled, "center", color);
        text(wide ? 22 : 14, 700);
        write(
          name,
          x,
          top + band * 0.3 + (wide ? 30 : 19),
          piled,
          "center",
          color,
        );
      };
      count("1,187", "got slower", gainX(area, wide ? -62 : -58), SLOWER);
      count("3,465", "got faster", gainX(area, wide ? 86 : 90), accent);
    }
    const axes = seg(q, 4.5, 4.95) * (1 - seg(q, 10.05, 10.4));
    if (axes > 0) {
      text(small, 650);
      for (const gain of [-60, 0, 60, 120]) {
        const y = gainY(area, gain);
        g.fillStyle = css(ink, (gain ? 0.12 : 0.3) * axes);
        g.fillRect(left, y - 0.5, right - left, 1);
      }
    }
    const factorOn = (k: number) => {
      const rest = 5 + k;
      const end = k === 3 ? 10 : rest;
      return (
        seg(q, rest - 0.5, rest - 0.1) * (1 - seg(q, end + 0.1, end + 0.45))
      );
    };

    // Everyone
    const key = `${w} ${h}`;
    const made = layouts.current;
    if (made.key !== key) {
      made.key = key;
      made.made = [];
    }
    const makeOne = [
      () => pile(area),
      () => cloud(area, 0),
      () => cloud(area, 1),
      () => cloud(area, 2),
      () => cloud(area, 3),
      () => lanes(area, false),
      () => lanes(area, true),
      () => ninetyNine(last),
    ];
    const layoutAt = (rest: number) => {
      const index = [0, 1, 2, 3, 4, 4, 4, 5, 6, 7][rest - 4];
      return (made.made[index] ??= makeOne[index]());
    };
    const { now } = made;
    first.fill(-1);
    now.fill(-99);
    const dot = (i: number, x: number, y: number, kind: number) => {
      now[i * 2] = x;
      now[i * 2 + 1] = y;
      if (x < -9 || x > w + 9 || y > h + 9) return;
      after[i] = first[kind];
      first[kind] = i;
    };
    const drawDots = (from: number, to: number, bigger: number) => {
      g.lineCap = "round";
      for (let kind = 0; kind < KINDS * 2; kind++) {
        if (first[kind] < 0) continue;
        const step = (kind % (STEPS + 1)) / STEPS;
        // A line with no length and round ends is a dot, and quick to draw.
        g.beginPath();
        for (let i = first[kind]; i >= 0; i = after[i]) {
          g.moveTo(now[i * 2], now[i * 2 + 1]);
          g.lineTo(now[i * 2] + 0.01, now[i * 2 + 1]);
        }
        g.strokeStyle = dots[kind % KINDS];
        g.lineWidth =
          mix(from, to, step) * 2 * (kind < KINDS ? 1 : 1 + step * bigger);
        g.stroke();
      }
      g.lineCap = "butt";
    };
    const tiny = wide ? 2.6 : 1.5;
    const rest = Math.min(13, Math.floor(q));
    const part = q - rest;
    if (rest < 3 || (rest === 3 && !part)) {
      if (q > 1.5)
        for (let i = COUNT - 1; i >= HEROES; i--) {
          const x = finish - TO_GO[i] * zoom - tiny;
          if (x > -tiny) dot(i, x, packY(i), PLAIN);
        }
      drawDots(tiny, tiny, 0);
    } else {
      const to = part ? layoutAt(rest + 1) : layoutAt(rest);
      const from = rest === 3 ? null : layoutAt(rest);
      const colors = TONES[rest];
      const next = TONES[part ? rest + 1 : rest];
      const r0 = from ? from.size : tiny;
      // The runners fall into their piles.
      const fall = rest === 3;
      const ends = q > 12;
      const late = rest === 11 ? 0.66 : 0.38;
      for (let i = 0; i < COUNT; i++) {
        const t = clamp((part - 0.06 - to.wait[i] * late) / (0.88 - late));
        const e = t * t * (3 - 2 * t);
        const x0 = from ? from.x[i] : finish - TO_GO[i] * zoom - tiny;
        const y0 = from ? from.y[i] : packY(i);
        const tone = colors[i] * 4 + next[i];
        const y = mix(y0, to.y[i], fall ? t * t * t : e);
        // A few improved by more than the picture has room for.
        if ((y < top - 6 || y > base + 4) && rest > 3 && rest < 11) continue;
        const x = mix(x0, to.x[i], fall ? 1 - (1 - t) ** 2 : e);
        if (x > right + 8 && rest > 4 && rest < 11) continue;
        // At the last rest everyone has arrived.
        const step = rest === 13 ? STEPS : Math.round(e * STEPS);
        const few = ends && i < FEW ? KINDS : 0;
        dot(i, x, y, tone * (STEPS + 1) + step + few);
      }
      drawDots(r0, to.size, wide ? 1 : 1.6);
    }
    if (q < 3)
      for (let i = HEROES - 1; i >= 0; i--) {
        const [x, y] = [heroX(i), heroY(i)];
        g.fillStyle = css(blend(blend(bg, ink, 0.88), ink, trail), heroes);
        g.beginPath();
        g.arc(x, y, radius, 0, 7);
        g.fill();
      }

    // Their names, as they cross the line
    const named = seg(u, 1.82, 1.98) * (1 - seg(u, 2.05, 2.3));
    if (named > 0) {
      text(wide ? 18 : 12, 700);
      for (let i = 0; i < HEROES; i++) {
        const gap = radius + (wide ? 9 : 5);
        const y = heroY(i) + (wide ? 6 : 4);
        // On a phone the last one has no room behind it.
        if (heroX(i) - gap - g.measureText(LAST_NAMES[i]).width < 8)
          write(LAST_NAMES[i], heroX(i) + gap, y, named);
        else write(LAST_NAMES[i], heroX(i) - gap, y, named, "right");
      }
    }
    // The team, with the engineers falling behind
    if (team > 0) {
      const back = seg(u, 5.5, 5.95);
      const size = wide ? 15 : 7;
      for (let i = 0; i < TEAM.length; i++) {
        const { along, lane, engineer } = TEAM[i];
        const start = mix(-0.75, 0, out(u, 5.1, 5.6));
        const x = left + width * (along + start - (engineer ? back * 0.5 : 0));
        const y = top + band * (0.12 + lane * 0.72);
        const color = engineer ? blend(ink, SLOWER, back) : ink;
        const long = size * (engineer ? mix(9, 2, back) : 9);
        const fade = g.createLinearGradient(x - long, 0, x, 0);
        fade.addColorStop(0, css(engineer ? color : accent, 0));
        fade.addColorStop(1, css(engineer ? color : accent, 0.5 * team));
        g.fillStyle = fade;
        g.beginPath();
        g.moveTo(x - long, y);
        g.lineTo(x, y - size);
        g.lineTo(x, y + size);
        g.fill();
        g.fillStyle = css(color, team);
        g.beginPath();
        g.arc(x, y, size, 0, 7);
        g.fill();
      }
      text(large, 800);
      write(
        "Engineers",
        left + width * (wide ? 0.13 : 0.02),
        top + band * (wide ? 0.2 : 0.16),
        seg(u, 5.8, 5.97) * team,
        "left",
        SLOWER,
      );
    }

    // A straight line and a deep tree, both from the same 120 runners
    const learning = seg(q, 8.1, 8.45) * (1 - seg(q, 10.1, 10.4));
    if (learning > 0) {
      const tested = seg(q, 9.1, 9.5);
      const r = wide ? 6 : 3.4;
      const x = (i: number) => factorX(area, START, FIRST[i]);
      const spots = (list: number[], color: string, size: number) => {
        g.fillStyle = color;
        g.beginPath();
        for (const i of list) {
          g.moveTo(x(i) + size, gainY(area, GAIN[i]));
          g.arc(x(i), gainY(area, GAIN[i]), size, 0, 7);
        }
        g.fill();
      };
      const reach = mix(left, right + 4, seg(q, 8.4, 8.95));
      g.save();
      g.beginPath();
      g.rect(0, 0, reach, h);
      g.clip();
      g.strokeStyle = css(SLOWER, learning * mix(1, 0.75, tested));
      g.lineWidth = wide ? 3 : 1.8;
      g.lineJoin = "round";
      g.beginPath();
      TREE.forEach(({ time, gain }, i) => {
        const before = i ? (TREE[i - 1].time + time) / 2 : START.from + 14;
        const after =
          i < TREE.length - 1 ? (TREE[i + 1].time + time) / 2 : START.to;
        g.lineTo(factorX(area, START, before), gainY(area, gain));
        g.lineTo(factorX(area, START, after), gainY(area, gain));
      });
      g.stroke();
      g.restore();
      spots(LEARN, css(ink, learning * mix(1, 0.22, tested)), r);
      // The new runners drop in, and how far the tree was off is drawn for each.
      if (tested > 0) {
        const miss = seg(q, 9.55, 9.95);
        g.strokeStyle = css(accent, 0.75 * learning);
        g.lineWidth = wide ? 2 : 1.2;
        g.beginPath();
        NEW.forEach((i, k) => {
          const y = gainY(area, GAIN[i]);
          g.moveTo(x(i), y);
          g.lineTo(x(i), mix(y, gainY(area, MISSES[k]), miss));
        });
        g.stroke();
        spots(NEW, css(accent, learning * tested), r * mix(2.4, 1, tested));
      }
    }

    // The lanes of the four models
    const lined = seg(q, 10.55, 10.95) * (1 - seg(q, 12.05, 12.35));
    const start = lanesFrom(area);
    if (lined > 0) {
      const bottom = laneY(area, 3);
      const end = bottom.from + bottom.high;
      const split = seg(q, 11.5, 11.95);
      g.fillStyle = css(ink, 0.85 * lined);
      g.fillRect(start - 2, top + 12, 2, end - top - 6);
      text(wide ? 21 : 14, 750);
      MODELS.forEach(([name, share], lane) => {
        const { from } = laneY(area, lane);
        const color = share > 0 ? accent : SLOWER;
        const y = from - (wide ? 9 : 6);
        write(name, start + 8, y, split * lined);
        const past = start + 16 + g.measureText(name).width;
        write(
          `${share < 0 ? "−" : ""}${Math.abs(share * 100).toFixed(1)}%`,
          past,
          y,
          split * lined,
          "left",
          color,
        );
      });
      text(large, 800);
      write(
        "100%",
        right - 12,
        top + (wide ? 22 : 16),
        lined * (1 - seg(q, 11.1, 11.4)),
        "right",
        accent,
      );
    }

    // The finish line, and everything it turns into
    const upright = (x: number, from: number, to: number, thick: number) => [
      x,
      (from + to) / 2,
      to - from,
      Math.PI / 2,
      thick,
    ];
    const across = (chosen: (typeof FACTORS)[number], fit = chosen.fit) => {
      const [x0, x1] = [factorX(area, chosen, chosen.from), right];
      const [y0, y1] = [
        gainY(area, fit(chosen.from)),
        gainY(area, fit(chosen.to)),
      ];
      return [
        (x0 + x1) / 2,
        (y0 + y1) / 2,
        Math.hypot(x1 - x0, y1 - y0),
        Math.atan2(y1 - y0, x1 - x0),
        wide ? 5 : 3,
      ];
    };
    const thin = wide ? 5 : 3;
    const lineAt = (n: number) => {
      if (n < 4)
        return upright(
          finish + thin / 2,
          top,
          h,
          [wide ? 10 : 5, wide ? 22 : 10, thin, thin][n],
        );
      if (n === 4) return upright(gainX(area, 0), top, base, thin);
      if (n < 9) return across(FACTORS[n - 5]);
      if (n < 11) return across(START, STRAIGHT);
      if (n < 13) return upright(right + thin, top + 6, base, thin);
      return upright(right + thin, last.top - 8, base + 8, thin);
    };
    const a = lineAt(rest);
    const b = part ? lineAt(rest + 1) : a;
    const turn = rest === 3 ? seg(part, 0.05, 0.6) : seg(part, 0.12, 0.88);
    const [lx, ly, long, angle, thick] = a.map((v, i) => mix(v, b[i], turn));
    g.save();
    g.translate(lx, ly);
    g.rotate(angle);
    if (q > 4.5 && q < 10.5) {
      // Keeps the line apart from the dots under it.
      g.fillStyle = css(bg, 0.55);
      g.fillRect(-long / 2, -thick / 2 - 3, long, thick + 6);
    }
    g.fillStyle = css(ink, clamp(open * 3));
    g.fillRect(-long / 2, -thick / 2, long, thick);
    g.restore();

    // How far apart they finished
    const gaps = 1 - seg(q, 1.05, 1.3);
    if (gaps > 0) {
      const bracket = (
        seconds: number,
        y: number,
        size: number,
        alpha: number,
      ) => {
        const from = finish - seconds * SPEED * zoom;
        g.fillStyle = css(accent, alpha);
        g.fillRect(from, y - 1.5, finish - from, 3);
        g.fillRect(from - 1.5, y - 10, 3, 20);
        text(size, 800);
        const words = `${seconds.toFixed(2)} s`;
        const wideWords = g.measureText(words).width + 24;
        const x = clamp((from + finish) / 2, left + wideWords / 2, w);
        g.fillStyle = css(bg, alpha);
        g.beginPath();
        g.roundRect(
          x - wideWords / 2,
          y - size * 0.62,
          wideWords,
          size * 1.24,
          10,
        );
        g.fill();
        write(words, x, y + size * 0.35, alpha, "center", accent);
      };
      bracket(
        GAPS[10],
        top + (wide ? 34 : 24),
        large,
        seg(u, 1.8, 1.97) * (1 - seg(u, 2.05, 2.3)),
      );
    }
    // The photo finish
    const close = seg(u, 3.65, 3.95) * (1 - seg(u, 4.05, 4.25));
    if (close > 0) {
      text(100, 800);
      const room = wide ? print.x - left - 56 : width * 0.5;
      const size = Math.min(
        (room / g.measureText("0.03 s").width) * 100,
        band * 0.4,
      );
      const y = wide ? top + band * 0.5 : print.y - 22;
      text(size, 800);
      write("0.03 s", left, y, close, "left", accent);
      text(wide ? 26 : 15, 700);
      if (wide) write("Closer than the 100m", left + 4, y + 44, close);
    }
    // How far there is to go in the 5k
    const togo = seg(q, 2.75, 3) * (1 - seg(q, 3.05, 3.3));
    if (togo > 0) {
      text(small, 700);
      for (const meters of wide ? [2000, 1000] : [1000])
        write(
          `${meters.toLocaleString("en-US")} m to go`,
          finish - meters * zoom + 8,
          top + 24,
          togo,
        );
      if (wide) write("Finish", finish - 10, top + 24, togo, "right");
    }

    if (axes > 0) {
      text(small, 650);
      for (const gain of [-60, 0, 60, 120]) {
        const words =
          gain === 120
            ? "+120 s a year"
            : gain > 0
              ? `+${gain} s`
              : gain
                ? `−${-gain} s`
                : "0";
        const y = gainY(area, gain);
        g.fillStyle = css(bg, 0.8 * axes);
        g.beginPath();
        g.roundRect(
          left - 5,
          y - small - 7,
          g.measureText(words).width + 10,
          small + 6,
          5,
        );
        g.fill();
        write(words, left, y - 6, axes * 0.9);
      }
    }
    // What the cloud is sorted by
    FACTORS.forEach((chosen, k) => {
      const shown = factorOn(k);
      if (shown <= 0) return;
      text(small, 650);
      for (const tick of chosen.ticks)
        write(
          chosen.say(tick),
          factorX(area, chosen, tick),
          base + (wide ? 24 : 18),
          shown * 0.9,
          "center",
        );
      text(wide ? 30 : 18, 800);
      const words = g.measureText(chosen.name).width;
      g.fillStyle = css(bg, 0.85 * shown);
      g.beginPath();
      g.roundRect(right - words - 24, top - 4, words + 24, wide ? 44 : 28, 10);
      g.fill();
      write(chosen.name, right - 12, top + (wide ? 28 : 16), shown, "right");
    });

    // Point at a runner to read them.
    if (pointer.current && q > 3.95 && q < 8.05) {
      let best = -1;
      let near = 14 ** 2;
      for (let i = 0; i < COUNT; i++) {
        const far =
          (now[i * 2] - pointer.current[0]) ** 2 +
          (now[i * 2 + 1] - pointer.current[1]) ** 2;
        if (far < near) [near, best] = [far, i];
      }
      if (best >= 0) {
        const [x, y] = [now[best * 2], now[best * 2 + 1]];
        g.fillStyle = css(ink);
        g.beginPath();
        g.arc(x, y, 7, 0, 7);
        g.fill();
        text(17, 700);
        const gain = GAIN[best];
        const words = `First 5k in ${clock(FIRST[best])}, ${Math.abs(gain)} s ${gain < 0 ? "slower" : "faster"} per year`;
        const long = g.measureText(words).width + 26;
        const from = clamp(x - long / 2, 12, w - long - 60);
        g.beginPath();
        g.roundRect(from, y - 48, long, 34, 17);
        g.fill();
        write(words, from + 13, y - 25, 1, "left", bg);
      }
    }
  });
  const point = (at: [number, number] | null) => {
    pointer.current = at;
    canvas.current!.dispatchEvent(new Event("film-wake", { bubbles: true }));
  };
  return (
    <>
      <canvas
        ref={canvas}
        className="f-canvas"
        role="img"
        aria-label="Eleven dots cross a finish line within 0.68 seconds. On a team of fourteen, the engineers fall behind. The view pulls back to 4,720 dots, one for each runner. Sorted by winter temperature, elevation or acceptance rate they form a flat cloud, and sorted by their first 5k the cloud tilts up. In the end the best model only gets 9.5% of the way to the finish."
        onPointerMove={(event) => {
          if (!byMouse(event)) return;
          const box = event.currentTarget.getBoundingClientRect();
          point([event.clientX - box.left, event.clientY - box.top]);
        }}
        onPointerLeave={() => point(null)}
      />
      <StudyPhotos draws={draws} />
    </>
  );
}
