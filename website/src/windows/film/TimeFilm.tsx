// One long zoom out, from the minutes of today to every day of the millennium. Then
// this year's days fly out of it and land on the real site.
import { useEffect, useRef, type RefObject } from "react";
import { clamp, mix, out, seg, still, useDraw, type Draw } from "./engine";
import {
  kindOf,
  mapOf,
  MINUTES,
  RIM,
  SHOT,
  stretchesOf,
  todayIn,
  type Box,
  type Map,
} from "./timeMap";
import "./time.css";

const OVER = "#23040a";
const NOW = "#fff";
const LEFT = "#d1545e";
const SITE_OVER = "#fe1110";
const SITE_LEFT = "#7b7b7b";
/** How much of its space a day fills. */
const FILL = 0.42;
const TAU = Math.PI * 2;
const BAR = 28;

type Camera = { scale: number; x: number; y: number };
const canvasOf = (w: number, h: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(w));
  canvas.height = Math.max(1, Math.ceil(h));
  return canvas;
};
const dotOf = (color: string) => {
  const canvas = canvasOf(96, 96);
  const g = canvas.getContext("2d")!;
  g.fillStyle = color;
  g.arc(48, 48, 47, 0, TAU);
  g.fill();
  return canvas;
};
/** Zooms from one view to the other around the one point that stays still. */
const zoom = (a: Camera, b: Camera, t: number): Camera => {
  const scale = Math.exp(mix(Math.log(a.scale), Math.log(b.scale), t));
  const part =
    a.scale === b.scale ? t : (scale - a.scale) / (b.scale - a.scale);
  return { scale, x: mix(a.x, b.x, part), y: mix(a.y, b.y, part) };
};
const fit = (canvas: HTMLCanvasElement, w: number, h: number, dpr: number) => {
  const [width, height] = [Math.round(w * dpr), Math.round(h * dpr)];
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const g = canvas.getContext("2d")!;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);
  return g;
};
const font = (g: CanvasRenderingContext2D, size: number, weight = 700) => {
  g.font = `${weight} ${size}px Gabarito, sans-serif`;
};

/** Whole years drawn once at a few sizes, so that a thousand of them are quick. */
const SIZES = [1, 2, 3, 4, 5, 6, 8, 11, 16, 24];
const yearPictures = (map: Map) => {
  const made = new globalThis.Map<string, HTMLCanvasElement>();
  /** A kind of year, with this many of its days over. */
  return (kind: number, over: number, unit: number) => {
    const key = `${kind} ${over} ${unit}`;
    let picture = made.get(key);
    if (!picture) {
      picture = canvasOf(map.year.w * unit, map.year.h * unit);
      const g = picture.getContext("2d")!;
      const days = map.kinds[kind];
      for (const [color, from, to] of [
        [OVER, 0, over],
        [LEFT, over, days.length],
      ] as const) {
        g.fillStyle = color;
        g.beginPath();
        for (const { x, y } of days.slice(from, to)) {
          if (unit < 4) {
            const size = unit === 1 ? 1 : unit - 0.6;
            g.rect(Math.round(x * unit), Math.round(y * unit), size, size);
          } else {
            const [cx, cy] = [(x + 0.5) * unit, (y + 0.5) * unit];
            g.moveTo(cx + unit * FILL, cy);
            g.arc(cx, cy, unit * FILL, 0, TAU);
          }
        }
        g.fill();
      }
      made.set(key, picture);
    }
    return picture;
  };
};
type Kit = {
  wide: boolean;
  map: Map;
  picture: ReturnType<typeof yearPictures>;
  /** Where the words of each scene end, for a phone. */
  ends: number[];
  size: string;
};
const kitOf = (root: HTMLElement, w: number, h: number): Kit => {
  const wide = w > 820;
  const words = root
    .closest(".f-stage")!
    .querySelectorAll<HTMLElement>(".f-words section");
  const ends = [...words].map((section) => {
    const last = section.lastElementChild as HTMLElement;
    return section.offsetTop + last.offsetTop + last.offsetHeight;
  });
  root
    .closest<HTMLElement>(".f-stage")!
    .style.setProperty("--under", `${Math.max(...ends.slice(0, 4))}px`);
  const map = mapOf(wide, (w - 170) / (h - 82 - ends[3]));
  return { wide, map, picture: yearPictures(map), ends, size: `${w} ${h}` };
};
/** The part of the window that each of the six views fills, by its middle. */
const areaFor = ({ wide, ends }: Kit, level: number, w: number, h: number) => {
  if (wide && level < 5) {
    const left = Math.min(w * 0.37, 520) + 64 + 36;
    const right = w - 66;
    const room = {
      x: (left + right) / 2,
      y: h / 2 + (level > 1 ? 8 : 0),
      w: right - left,
    };
    return { ...room, h: h * (level === 0 ? 0.88 : level === 4 ? 0.9 : 0.84) };
  }
  if (wide) {
    const top = ends[3] + 48;
    return { x: w / 2, y: (top + h - 34) / 2, w: w - 166, h: h - 34 - top };
  }
  const top = ends[[0, 1, 1, 2, 2, 3][level]] + (level > 1 ? 34 : 18);
  const base = h - (level === 0 ? 156 : 138);
  return { x: w / 2, y: (top + base) / 2, w: w - 36, h: base - top };
};

export default function TimeFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef<HTMLCanvasElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const site = useRef<HTMLDivElement>(null);
  /** Hides the dots in the screenshot until ours have landed on them. */
  const cover = useRef<HTMLElement>(null);
  const kit = useRef<Kit | null>(null);
  const dots = useRef<Record<string, HTMLCanvasElement>>({});
  const drawn = useRef("");
  /** Where the millennium ends on the right, to line the number up with. */
  const edge = useRef(0);
  /** Where today is on the screen, for the ring around it. */
  const today = useRef([0, 0, 0]);

  useEffect(() => {
    for (const color of [OVER, NOW, LEFT, SITE_OVER, SITE_LEFT])
      dots.current[color] = dotOf(color);
    // The words take a different height once their font is there.
    let gone = false;
    void document.fonts.ready.then(() => {
      if (gone) return;
      kit.current = null;
      canvas.current?.dispatchEvent(new Event("film-wake", { bubbles: true }));
    });
    return () => void (gone = true);
  }, []);

  useDraw(draws, ({ p, stop, w, h, open, hero }) => {
    if (!w || !dots.current[NOW]) return;
    if (kit.current?.size !== `${w} ${h}`) {
      kit.current = kitOf(canvas.current!, w, h);
      drawn.current = "";
    }
    const { wide, map, picture } = kit.current!;
    const now = new Date();
    const dpr = Math.min(2, devicePixelRatio);
    // 0 is today, 1 this month, then the year, decade, century and millennium.
    const z = Math.min(p, 3) + stop(1) + stop(2);
    /** Out of the zoom and onto the site. */
    const q = clamp(p - 3);

    const key = `${z} ${q} ${open} ${Math.floor(+now / 1000)}`;
    if (drawn.current !== key) {
      drawn.current = key;
      drawDays();
      const last = Math.max(0, (z - 4) * 2 - 0.4);
      shade.current!.style.opacity = String(
        wide
          ? Math.max(clamp(1 - last), seg(q, 0, 0.2))
          : 1 - seg(q, 0.25, 0.45),
      );
    }
    const ticking = q < 0.4;
    drawLive();
    // On a phone the summary needs more room over the calendar.
    canvas.current!.style.transform = shade.current!.style.transform = wide
      ? ""
      : `translate3d(0, ${hero * Math.min(80, h * 0.13)}px, 0)`;
    return ticking && !still();

    function drawDays() {
      const g = fit(canvas.current!, w, h, dpr);
      const { start, year, days, index, day, boxes } = todayIn(map, now);
      const views = boxes.map((box, level): Camera => {
        const area = areaFor(kit.current!, level, w, h);
        let scale = Math.min(area.w / box.w, area.h / box.h);
        if (level === 0) scale /= FILL * 2;
        // Whole pixels for each day look sharper, if that costs little size.
        const whole = Math.floor(scale * dpr) / dpr;
        if (whole / scale > 0.86) scale = whole;
        // The millennium lines up with the words above it.
        const x =
          wide && level === 5 ? 64 : area.x - (box.x + box.w / 2) * scale;
        const y = area.y - (box.y + box.h / 2) * scale;
        return level
          ? { scale, x: Math.round(x), y: Math.round(y) }
          : { scale, x, y };
      });
      edge.current = views[5].x + boxes[5].w * views[5].scale;
      const from = Math.min(4, Math.floor(z));
      // The last zoom is over sooner, to be out of the way of the words on top.
      const part = clamp((z - from) / (from === 4 ? 0.72 : 1));
      const camera = q
        ? zoom(views[5], views[2], seg(q, 0.08, 0.52))
        : zoom(views[from], views[from + 1], part * part * (3 - 2 * part));
      const { scale } = camera;
      const sx = (x: number) => x * scale + camera.x;
      const sy = (y: number) => y * scale + camera.y;
      const seen = (box: Box) =>
        sx(box.x) < w &&
        sy(box.y) < h &&
        sx(box.x + box.w) > 0 &&
        sy(box.y + box.h) > 0;
      /** How visible the rest of a month, year and so on is while the last one is the subject. */
      const around = (level: number) =>
        Math.max(
          level < 3 ? 0 : 0.26 * seg(z, level - 1.7, level - 1.1),
          seg(z, level - 0.95, level - 0.35),
        ) *
        (1 - seg(q, 0.26, 0.44));

      // Years from the outside in, except for this one
      const unit = scale * dpr;
      const size = SIZES.find((s) => s >= unit - 0.01);
      const paintYear = (i: number, alpha: number) => {
        const box = map.yearBox(i);
        if (alpha < 0.01 || !seen(box)) return;
        const kind = kindOf(start + i);
        g.globalAlpha = alpha;
        if (size) {
          const over = i < year ? 366 : i > year ? 0 : index;
          const image = picture(kind, over, size);
          let [x, y] = [sx(box.x), sy(box.y)];
          const k = unit / size / dpr;
          if (Math.abs(unit - size) < 0.01) {
            x = Math.round(x * dpr) / dpr;
            y = Math.round(y * dpr) / dpr;
          }
          g.drawImage(image, x, y, image.width * k, image.height * k);
        } else {
          const image = dots.current[i < year ? OVER : LEFT];
          const across = scale * FILL * 2;
          for (const { x, y } of map.kinds[kind]) {
            const dx = sx(box.x + x + 0.5) - across / 2;
            const dy = sy(box.y + y + 0.5) - across / 2;
            if (dx < w && dy < h && dx > -across && dy > -across)
              g.drawImage(image, dx, dy, across, across);
          }
        }
      };
      const decade = Math.floor(year / 10);
      const century = Math.floor(year / 100);
      const [inMonth, inYear, inDecade, inCentury, inAll] = [1, 2, 3, 4, 5].map(
        around,
      );
      /** This year is small enough to be drawn like all the others. */
      const whole = !!size && z > 2.7 && !q;
      for (let c = 0; c < 10; c++) {
        if (c !== century && (inAll < 0.01 || !seen(map.centuryBox(c))))
          continue;
        for (let d = c * 10; d < c * 10 + 10; d++) {
          const alpha =
            c !== century ? inAll : d !== decade ? inCentury : inDecade;
          if (alpha < 0.01 || !seen(map.decadeBox(d))) continue;
          for (let i = d * 10; i < d * 10 + 10; i++)
            if (i !== year || whole) paintYear(i, alpha);
        }
      }

      // The site, which this year's dots land on
      const s = place();
      // This year, one day at a time
      const across = Math.max(scale * FILL * 2, unit < 2 ? scale : 0);
      const { x: x0, y: y0 } = boxes[2];
      const landed = seg(q, 0.93, 1);
      cover.current!.style.opacity = String(1 - landed);
      const lit = seg(q, 0.34, 0.5);
      days.forEach((one, i) => {
        const mine = one.month === day.month;
        let alpha = i === index ? 1 : mine ? inMonth : inYear;
        const go = seg(q, 0.42 + (i / 365) * 0.16, 0.72 + (i / 365) * 0.16);
        if (q > 0) alpha = i < 365 ? 1 - landed : 1 - go;
        if (alpha < 0.01 || (whole && i !== index)) return;
        let x = sx(x0 + one.x + 0.5);
        let y = sy(y0 + one.y + 0.5);
        let r = across / 2;
        if (go > 0) {
          const [a, b, k] = s.at(SHOT.dot(i));
          x = mix(x, a, go);
          y = mix(y, b, go) - Math.sin(go * Math.PI) * h * 0.05;
          r = mix(r, SHOT.radius * k, go);
        }
        if (x + r < 0 || y + r < 0 || x - r > w || y - r > h) return;
        const color = i < index ? OVER : i === index ? NOW : LEFT;
        const put = (image: HTMLCanvasElement, a: number) => {
          if (a < 0.01) return;
          g.globalAlpha = a;
          g.drawImage(image, x - r, y - r, r * 2, r * 2);
        };
        if (i === index && z < 1) {
          drawToday(g, x, y, r);
          return;
        }
        const turned = i === index ? clamp(go * 3) : lit;
        put(dots.current[color], turned < 1 ? alpha : 0);
        put(
          dots.current[i < SHOT.over ? SITE_OVER : SITE_LEFT],
          alpha * turned,
        );
      });
      g.globalAlpha = 1;

      const small = wide ? 15 : 12;
      const label = (words: string, x: number, y: number, a: number) => {
        if (a < 0.01) return;
        g.globalAlpha = a;
        g.fillText(words, x, y);
      };
      // The dates of this month, while its dots are big enough
      const dates = clamp((scale - 38) / 12) * seg(z, 0.45, 0.85) * +!q;
      if (dates > 0) {
        font(g, scale * 0.32, 650);
        g.textAlign = "center";
        g.textBaseline = "middle";
        for (const one of days) {
          if (one.month !== day.month) continue;
          g.fillStyle = one === day ? "#b3141f" : "#fff";
          label(
            String(one.date),
            sx(x0 + one.x + 0.5),
            sy(y0 + one.y + 0.52),
            dates * (one === day ? 1 : one.date < day.date ? 0.75 : 1),
          );
        }
      }
      // Names above the parts of each view, at rest only
      font(g, small, 700);
      g.fillStyle = "#fff";
      g.textAlign = "left";
      g.textBaseline = "alphabetic";
      const near = (level: number) => clamp(1 - Math.abs(z - level) * 4) * +!q;
      /** How far above its part a name sits, or 0 if there is no space for one. */
      const riseOf = (level: number) => {
        const { year, decade, century, millennium } = map.grids;
        const grid = [year, decade, century, millennium][level - 2];
        const spare = grid.gapY * scale - small * 0.72;
        return spare < 7 ? 0 : clamp(spare - 6, 3, 9);
      };
      if (near(2) > 0 && riseOf(2))
        for (let m = 0; m < 12; m++) {
          const page = map.monthAt(m);
          const name = new Date(2026, m, 1).toLocaleString("en-US", {
            month: "short",
          });
          label(
            name,
            sx(x0 + page.x) + 2,
            sy(y0 + page.y) - riseOf(2),
            near(2),
          );
        }
      for (let i = 0; i < 10; i++) {
        const own = decade * 10 + i;
        const named: [number, Box, string][] = [
          [3, map.yearBox(own), String(start + own)],
          [
            4,
            map.decadeBox(century * 10 + i),
            `${start + century * 100 + i * 10}s`,
          ],
          [
            5,
            map.centuryBox(i),
            wide
              ? `${start + i * 100} to ${start + i * 100 + 99}`
              : String(start + i * 100),
          ],
        ];
        for (const [level, box, name] of named)
          if (riseOf(level))
            label(name, sx(box.x), sy(box.y) - riseOf(level), near(level));
      }
      // A frame around what filled the last view
      g.strokeStyle = "#fff";
      g.lineWidth = 2;
      for (let level = 1; level < 5; level++) {
        const box = boxes[level];
        const alpha =
          seg(z, level + 0.15, level + 0.5) *
          (1 - 0.65 * seg(z, level + 1.2, level + 1.7)) *
          (1 - seg(q, 0.05, 0.3));
        const pad = Math.min(wide ? 5 : 4, scale + 2);
        if (alpha < 0.01 || box.w * scale < 9) continue;
        // The name is inside the frame too.
        const rise = riseOf(level + 1);
        const above = Math.max(
          pad,
          near(level + 1) * (rise && rise + small * 0.72 + 4),
        );
        g.globalAlpha = alpha;
        g.beginPath();
        g.roundRect(
          sx(box.x) - pad,
          sy(box.y) - above,
          box.w * scale + pad * 2,
          box.h * scale + pad + above,
          Math.min(8, scale * 2 + 2),
        );
        g.stroke();
      }
      g.globalAlpha = 1;
      today.current = [
        sx(boxes[0].x + 0.5),
        sy(boxes[0].y + 0.5),
        Math.max(1.5, scale * FILL),
      ];
    }

    /** Today up close: its minutes, which close up into one white dot. */
    function drawToday(
      g: CanvasRenderingContext2D,
      x: number,
      y: number,
      r: number,
    ) {
      const minute = now.getHours() * 60 + now.getMinutes();
      const closed = seg(z, 0.2, 0.62);
      if (closed < 1) {
        MINUTES.forEach((spot, i) => {
          const pop = out(open, spot.turn * 0.6, spot.turn * 0.6 + 0.4);
          const color = i < minute ? OVER : i === minute ? NOW : LEFT;
          let size = (r / RIM) * 0.41 * pop;
          // This minute swells up as its seconds pass.
          if (i === minute) size *= 1.25 + now.getSeconds() / 90;
          g.globalAlpha = pop;
          g.drawImage(
            dots.current[color],
            x + spot.x * r - size,
            y + spot.y * r - size,
            size * 2,
            size * 2,
          );
        });
        const shown = (1 - seg(z, 0.05, 0.3)) * clamp(open * 2 - 1);
        g.globalAlpha = shown;
        g.fillStyle = "#fff";
        g.textAlign = "center";
        g.textBaseline = "middle";
        const [time, half] = now
          .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
          .split(/\s/);
        font(g, r * 0.16, 800);
        g.fillText(time, x, y - r * 0.02);
        font(g, Math.max(wide ? 14 : 12, r * 0.06), 700);
        g.fillText(half, x, y + r * 0.1);
      }
      g.globalAlpha = closed;
      g.drawImage(dots.current[NOW], x - r, y - r, r * 2, r * 2);
      g.globalAlpha = 1;
    }

    /** Puts the browser in its place, and says where a pixel of the site ends up. */
    function place() {
      const element = site.current!;
      const come = out(q, 0.3, 0.8);
      const ends = kit.current!.ends[4];
      const left = wide ? Math.min(w * 0.37, 520) + 64 + 30 : 20;
      const room = wide
        ? { w: w - 96 - left, h: h * 0.86, x: (left + w - 96) / 2, y: h / 2 }
        : { w: w - 36, h: h - ends - 44, x: w / 2, y: (ends + h) / 2 };
      const width = Math.min(room.w, ((room.h - BAR) * SHOT.w) / SHOT.h);
      const height = (width * SHOT.h) / SHOT.w + BAR;
      const turn = (wide ? -13 : -7) * seg(q, 0.45, 1);
      const lean = mix(34, wide ? 4 : 3, come);
      const y = room.y + (1 - come) * h * 0.55;
      const { style } = element;
      style.visibility = q > 0.3 ? "visible" : "hidden";
      style.opacity = String(seg(q, 0.3, 0.42));
      style.width = `${width}px`;
      style.height = `${height}px`;
      style.transform = `translate3d(${room.x - width / 2}px, ${y - height / 2}px, 0) perspective(1600px) rotateX(${lean}deg) rotateY(${turn}deg)`;
      const [a, b] = [(lean * Math.PI) / 180, (turn * Math.PI) / 180];
      return {
        at: ([px, py]: number[]) => {
          const k = width / SHOT.w;
          const lx = px * k - width / 2;
          const ly = py * k + BAR - height / 2;
          const depth = -lx * Math.sin(b);
          const ry = ly * Math.cos(a) - depth * Math.sin(a);
          const rz = ly * Math.sin(a) + depth * Math.cos(a);
          const near = 1600 / (1600 - rz);
          return [room.x + lx * Math.cos(b) * near, y + ry * near, k * near];
        },
      };
    }

    /** The percentage and the ring around today, which never stop. */
    function drawLive() {
      const g = fit(live.current!, w, h, dpr);
      const alpha =
        clamp(open * 2 - 1) * (1 - seg(q, 0, 0.25)) * (1 - seg(hero, 0, 0.5));
      if (alpha <= 0) return;
      const stretches = stretchesOf(now);
      const from = Math.min(4, Math.floor(z));
      const part = seg(z - from, 0.1, 0.9);
      const [a, b] = [from, from + 1].map((i) => {
        const [start, end] = stretches[i].span;
        return ((+now - start) / (end - start)) * 100;
      });
      const next = stretches[part < 0.5 ? from : from + 1];
      const over = mix(a, b, part);
      const number = over.toFixed(next.digits) + "%";

      const top = wide && z > 4.5;
      const moving = wide ? clamp(Math.abs(z - 4.5) * 5 - 0.6) : 1;
      const tall = wide ? clamp(w * 0.043, 40, Math.min(62, h * 0.08)) : 40;
      const big = top ? tall * 0.76 : tall;
      font(g, big, 800);
      const step = g.measureText("0").width * 1.02;
      const narrow = g.measureText(".").width * 1.1;
      const widthOf = (c: string) =>
        c === "." ? narrow : c === "%" ? g.measureText("%").width : step;
      const width = [...number].reduce((sum, c) => sum + widthOf(c), 0);
      let x = wide ? 64 : 20;
      let y = h - (wide ? 110 : 86);
      if (top) {
        const beside = h > 700 && edge.current > w * 0.8;
        x = (beside ? edge.current : w - 100) - width;
        y = kit.current!.ends[3] - 52;
      }
      g.globalAlpha = alpha * moving;
      g.fillStyle = "#fff";
      g.textBaseline = "alphabetic";
      g.textAlign = "center";
      for (const c of number) {
        const own = widthOf(c);
        g.fillText(c, x + own / 2, y);
        x += own;
      }
      x -= width;
      // The bar has the colors of the days: over, left, and now
      const thick = wide ? 12 : 10;
      const long = top ? width : wide ? Math.min(w * 0.3, 400) : w - 40;
      const middle = y + (wide ? 24 : 20);
      const at = x + thick / 2 + ((long - thick) * over) / 100;
      const bar = (to: number, color: string) => {
        g.fillStyle = color;
        g.beginPath();
        g.roundRect(x, middle - thick / 2, to - x, thick, thick / 2);
        g.fill();
      };
      bar(x + long, LEFT);
      bar(at + thick / 2, OVER);
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(at, middle, thick * 0.72, 0, TAU);
      g.fill();
      g.textAlign = "left";
      font(g, wide ? 21 : 17, 650);
      g.globalAlpha = alpha * moving * clamp(Math.abs(part - 0.5) * 5);
      g.fillText(`of ${next.name} is over`, x + 2, y + (wide ? 58 : 48));

      // Today, once it is too small to find
      const lost = seg(z, 2.4, 2.9) * (1 - seg(q, 0, 0.15));
      if (lost <= 0) return;
      const [cx, cy, r] = today.current;
      const beat = still() ? 0.35 : (+now / 2000) % 1;
      g.strokeStyle = "#fff";
      g.lineWidth = 2;
      g.globalAlpha = lost * (1 - beat);
      g.beginPath();
      g.arc(cx, cy, r + 3 + beat * 20, 0, TAU);
      g.stroke();
      g.globalAlpha = lost;
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(cx, cy, Math.max(r, 3), 0, TAU);
      g.fill();
    }
  });

  return (
    <div className="f-set">
      <div className="t-site" ref={site} aria-hidden="true">
        <div className="f-bar">
          <i />
          <i />
          <i />
          <span>Time Progress Visualizer</span>
        </div>
        <div className="t-view">
          <img src="/projects/time-progress.png" alt="" />
          <i ref={cover} />
        </div>
      </div>
      <canvas
        ref={canvas}
        className="f-canvas"
        role="img"
        aria-label="A clock made of today’s 1,440 minutes shrinks into one white dot, which is one day in a calendar of this month. It keeps zooming out to the year, the decade, the century and the millennium, with the days that are over filled in dark. Then this year’s days land on my website."
      />
      <div className="t-shade" ref={shade} />
      <canvas ref={live} className="f-canvas" aria-hidden="true" />
    </div>
  );
}
