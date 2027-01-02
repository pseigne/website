// One line per second of a song. The song is cut short, then its lines regroup into
// a chart: 21 years, 11 lines each.
import { byMouse } from "../../library/live";
import { useEffect, useRef, type RefObject } from "react";
import { clock, SECONDS } from "../../data/songs";
import { AFTER, BEFORE } from "../parts";
import { clamp, mix, out, seg, useDraw, type Draw } from "./engine";

const LONG = 232;
const SHORT = 197;
const PER_YEAR = 11;
const LAST_BEFORE = 14;
const TOP = 262;

const hash = (i: number) => {
  const x = Math.sin(i * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
/** How loud each part of the song is: quiet verses, loud choruses. For looks, not data. */
const PARTS: [number, number][] = [
  [0, 0.12],
  [0.05, 0.3],
  [0.1, 0.5],
  [0.24, 0.55],
  [0.28, 0.95],
  [0.4, 0.9],
  [0.44, 0.45],
  [0.57, 0.6],
  [0.6, 1],
  [0.72, 0.95],
  [0.76, 0.3],
  [0.82, 0.45],
  [0.85, 1],
  [0.95, 0.85],
  [1, 0.1],
];
const LOUD = Array.from({ length: LONG }, (_, i) => {
  const x = i / (LONG - 1);
  const at = Math.max(
    1,
    PARTS.findIndex(([from]) => from >= x),
  );
  const [x0, y0] = PARTS[at - 1];
  const [x1, y1] = PARTS[at];
  return mix(y0, y1, (x - x0) / (x1 - x0)) * (0.35 + 0.65 * hash(i));
});

type Rgb = [number, number, number];
const blend = (a: Rgb, b: Rgb, t: number): Rgb => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
];
const css = (c: Rgb, alpha = 1) =>
  `rgba(${c.map(Math.round).join(",")},${alpha})`;

export default function SongFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const colors = useRef<{ bg: Rgb; ink: Rgb; accent: Rgb } | null>(null);
  const pointer = useRef<number | null>(null);

  useEffect(() => {
    // Any CSS color, read back as numbers.
    const probe = document.createElement("canvas").getContext("2d", {
      willReadFrequently: true,
    })!;
    const style = getComputedStyle(canvas.current!);
    const read = (name: string): Rgb => {
      probe.fillStyle = style.getPropertyValue(name).trim();
      probe.fillRect(0, 0, 1, 1);
      const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
      return [r, g, b];
    };
    colors.current = {
      bg: read("--hero"),
      ink: read("--hero-ink"),
      accent: read("--hero-accent"),
    };
  }, []);

  useDraw(draws, ({ p, w, h, open, hero }) => {
    const element = canvas.current!;
    if (!colors.current || !w) return;
    const { bg, ink, accent } = colors.current;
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
    const wide = w > 820;
    const left = wide ? 64 : 18;
    const right = wide ? w - 64 : w - 18;
    const top =
      h *
      mix(wide && h > 680 ? 0.4 : wide ? 0.48 : 0.42, wide ? 0.5 : 0.56, hero);
    const base = h - (wide ? 78 : 60);
    const tall = base - top;
    const text = (size: number, weight = 700) => {
      g.font = `${weight} ${size}px Gabarito, sans-serif`;
    };

    // The song, end to end
    const step = (right - left) / LONG;
    const middle = top + tall * 0.47;
    const loud = tall * 0.46;
    // The chart
    const labels = wide ? 48 : 38;
    const yearW = (right - left - labels) / 21;
    const yearX = (year: number) => left + labels + year * yearW;
    const gap = Math.min(5, yearW * 0.13);
    const y = (seconds: number) => base - (seconds / TOP) * tall;

    const turn = seg(p, 0.08, 0.4);
    const chart = seg(p, 1.7, 2);
    const early = seg(p, 3.2, 3.8);
    const lines = seg(p, 2.1, 2.9) * (1 - seg(p, 3.05, 3.35));
    const quiet = blend(bg, ink, 0.17);
    const plain = blend(bg, ink, 0.42);
    const wave = blend(bg, ink, 0.72);

    // Guides behind the chart
    if (chart > 0) {
      text(15, 650);
      g.textAlign = "left";
      g.textBaseline = "alphabetic";
      for (const s of [60, 120, 180, 240]) {
        g.fillStyle = css(ink, 0.15 * chart);
        g.fillRect(left, y(s), right - left, 1);
        g.fillStyle = css(ink, 0.8 * chart);
        g.fillText(clock(s), left, y(s) - 6);
      }
    }

    for (let i = 0; i < LONG; i++) {
      const cut = i >= SHORT;
      const grow = out(open, (i / LONG) * 0.55, (i / LONG) * 0.55 + 0.45);
      let x = left + i * step;
      let width = Math.max(1, step * 0.56);
      let high = Math.max(2, LOUD[i] * loud * 2 * grow);
      let from = middle - high / 2;
      let alpha = 1;
      let color = wave;
      if (cut) {
        color = blend(wave, accent, turn);
        const late = ((i - SHORT) / (LONG - SHORT)) * 0.25 + hash(i) * 0.12;
        const fall = clamp((p - 0.36 - late) / 0.3);
        from += fall * fall * h * 0.75;
        alpha = 1 - fall ** 3;
      }
      // Regroup, from the first line to the last
      const wait = 1.05 + (i / LONG) * 0.4;
      const join = seg(p, wait, wait + 0.5);
      if (join > 0) {
        const year = Math.floor(i / PER_YEAR);
        if (year > 20) {
          alpha *= 1 - join;
        } else {
          const part = (yearW - gap * 2) / PER_YEAR;
          const toX = yearX(year) + gap + (i % PER_YEAR) * part;
          const toHigh = (SECONDS[year] / TOP) * tall;
          const after = year > LAST_BEFORE;
          let to = after ? accent : plain;
          if (after) to = blend(to, quiet, early);
          else if (year === LAST_BEFORE) to = blend(to, quiet, early);
          x = mix(cut ? toX : x, toX, join);
          width = mix(width, part + 0.6, join);
          high = mix(cut ? 0 : high, toHigh, join);
          from = mix(cut ? base : from, base - toHigh, join);
          color = blend(color, to, join);
          if (cut) alpha = 1;
        }
      }
      if (alpha <= 0.01) continue;
      g.fillStyle = css(color, alpha);
      g.fillRect(x, from, width, high);
    }

    // The song's clock, and the hole the last 35 seconds leave
    const song = 1 - seg(p, 1.02, 1.25);
    if (song > 0) {
      const ends = mix(LONG, SHORT, seg(p, 0.45, 0.85));
      const under = middle + loud + (wide ? 34 : 26);
      g.textBaseline = "alphabetic";
      text(wide ? 34 : 24, 800);
      g.fillStyle = css(ink, song * clamp(open * 2 - 1));
      g.textAlign = "left";
      g.fillText("0:00", left, under);
      g.textAlign = "right";
      g.fillText(clock(ends), left + ends * step, under);
      const hole = seg(p, 0.75, 1) * song;
      if (hole > 0) {
        const x0 = left + SHORT * step + 3;
        g.fillStyle = css(accent, hole);
        g.fillRect(x0, middle - 1.5, (right - x0) * hole, 3);
        g.fillRect(x0, middle - 12, 3, 24);
        g.fillRect(x0 + (right - x0) * hole - 3, middle - 12, 3, 24);
        g.textAlign = "center";
        g.fillText("0:35", (x0 + right) / 2, middle - 24);
      }
    }

    if (chart > 0) {
      text(15, 650);
      g.textAlign = "center";
      g.fillStyle = css(ink, 0.9 * chart);
      for (const year of wide ? [0, 5, 10, 14, 20] : [0, 7, 14, 20])
        g.fillText(String(2004 + year), yearX(year + 0.5), base + 24);
      // TikTok
      const x = yearX(LAST_BEFORE + 1);
      const drop = seg(p, 1.75, 2);
      g.strokeStyle = css(ink, chart);
      g.lineWidth = 3;
      g.setLineDash([6, 5]);
      g.beginPath();
      g.moveTo(x, top - 34);
      g.lineTo(x, mix(top - 34, base, drop));
      g.stroke();
      g.setLineDash([]);
      text(15, 750);
      const width = g.measureText("TikTok, 2018").width + 26;
      const tagX = clamp(x - 2, left, right - width);
      g.fillStyle = css(ink, chart);
      g.beginPath();
      g.roundRect(tagX, top - 52, width, 30, 15);
      g.fill();
      g.fillStyle = css(bg, chart);
      g.textAlign = "left";
      g.fillText("TikTok, 2018", tagX + 13, top - 32);
    }

    const label = (
      words: string,
      x: number,
      at: number,
      color: Rgb,
      a: number,
      plate = true,
    ) => {
      text(wide ? 24 : 18, 800);
      g.textAlign = "left";
      const width = g.measureText(words).width + (plate ? 22 : 0);
      const x0 = Math.min(x, right - width);
      if (plate) {
        g.fillStyle = css(bg, a);
        g.beginPath();
        g.roundRect(x0, at - (wide ? 44 : 36), width, wide ? 36 : 30, 10);
        g.fill();
      }
      g.fillStyle = css(color, a);
      g.fillText(words, x0 + (plate ? 11 : 0), at - (wide ? 18 : 15));
    };
    // The two averages
    if (lines > 0) {
      const first = seg(p, 2.1, 2.55);
      const second = seg(p, 2.5, 2.9);
      const a = clamp(lines * 3);
      g.fillStyle = css(ink, a);
      g.fillRect(yearX(0), y(BEFORE) - 2, yearW * 15 * first, 5);
      g.fillStyle = css(ink, a);
      g.fillRect(yearX(15), y(AFTER) - 2, yearW * 6 * second, 5);
      // Over the tallest bars, so the words never cover one
      const over = (from: number, to: number) =>
        y(Math.max(...SECONDS.slice(from, to))) + (wide ? 8 : 6);
      label("3:52 before", yearX(0) + 3, over(0, 15), ink, a * first, false);
      label("3:17 since", yearX(15) + 7, over(15, 21), ink, a * second, false);
    }
    // What was already happening
    if (early > 0) {
      const reach = seg(p, 3.4, 4);
      g.strokeStyle = css(accent);
      g.lineWidth = 6;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(yearX(0.5), y(SECONDS[0]));
      g.lineTo(
        mix(yearX(0.5), yearX(13.5), reach),
        mix(y(SECONDS[0]), y(SECONDS[13]), reach),
      );
      g.stroke();
      g.lineCap = "butt";
    }
    // Point at a year to read it
    if (pointer.current !== null && p > 1.95) {
      const year = Math.floor((pointer.current - yearX(0)) / yearW);
      if (year >= 0 && year <= 20) {
        g.fillStyle = css(ink);
        const high = (SECONDS[year] / TOP) * tall;
        g.fillRect(yearX(year) + gap, base - high, yearW - gap * 2, high);
        label(
          `${clock(SECONDS[year])} in ${2004 + year}`,
          yearX(year) - 20,
          base - high,
          ink,
          1,
        );
      }
    }
  });
  const point = (x: number | null) => {
    pointer.current = x;
    canvas.current!.dispatchEvent(new Event("film-wake", { bubbles: true }));
  };
  return (
    <canvas
      ref={canvas}
      className="f-canvas"
      role="img"
      aria-label="A song drawn as 232 lines, one per second, loses its last 35. The lines then become a chart of the average hit each year, from 4:10 in 2004 to 3:21 in 2024."
      onPointerMove={(event) =>
        byMouse(event) &&
        point(event.clientX - event.currentTarget.getBoundingClientRect().left)
      }
      onPointerLeave={() => point(null)}
    />
  );
}
