// A mile, run by scrolling. The laps it leaves are pulled out straight into the split
// table, cut in half and rolled up again as an indoor track, then stacked into a week.
import { useRef, type RefObject } from "react";
import { clamp, mix, out, seg, still, useDraw, type Draw } from "./engine";
import { setAt } from "./float";
import {
  between,
  clockAt,
  EDGE,
  EXTRA,
  GOAL,
  INDOOR,
  LANE,
  MILE,
  OUTDOOR,
  Painter,
  rectBetween,
  startLine,
  written,
  type Camera,
} from "./SplitsTrack";
import "./paces.css";

const PAINT = "#ffd34d";
const RED = "#d93a1c";
const DEEP = "#8c2410";
const INK = "#17171a";
const CHALK = "#fff7df";

const LAP_TIME = clockAt(400).toFixed(2);
/** The 5k on the sign: 12 and a half laps of 72 seconds. */
const FIVE = { laps: 12.5, each: 72 };

const OUTER = EDGE + LANE * 8;
/** Where a lap's line is, and how wide. Earlier laps move over into the infield. */
const LAP = { n: EDGE + LANE / 2, pitch: 1.12, wide: 0.76 };
const START = Array.from({ length: 17 }, (_, i) =>
  startLine(i ? EDGE + (LANE * i) / 2 : EDGE),
);
/** The week in the planner's screenshot, and the days it fills in to reach 55 miles. */
const MILES = [6, 8, 0, 10, 5, 0, 14];
const LEFT = 6;
const CELLS = MILES.flatMap((miles, day) =>
  Array.from({ length: miles || LEFT }, (_, row) => ({
    day,
    row,
    filled: !miles,
  })),
);
/** The mile that has been on screen all along: Thursday, five up. */
const OURS = CELLS.findIndex(({ day, row }) => day === 3 && row === 4);
const IN_WIDE = INDOOR.straight + 2 * INDOOR.radius;

const alpha = (color: string, a: number) =>
  color +
  Math.round(clamp(a) * 255)
    .toString(16)
    .padStart(2, "0");

export default function SplitsFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const planner = useRef<HTMLImageElement>(null);
  const calculator = useRef<HTMLImageElement>(null);
  const painter = useRef<Painter>(null);
  const sized = useRef(0);

  useDraw(draws, ({ p, stop, w, h, open, time, hero }) => {
    const element = canvas.current!;
    if (!w) return;
    let playing = false;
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
    const paint = (painter.current ??= new Painter());
    const { track } = paint;
    const wide = w > 820;
    const text = (size: number, align: CanvasTextAlign = "left") => {
      g.font = `800 ${size}px Gabarito, sans-serif`;
      g.textAlign = align;
      g.textBaseline = "middle";
    };
    /** Digits that all take the same room, so a running clock does not shake. */
    const digits = (words: string, x: number, y: number, size: number) => {
      text(size, "center");
      const cell = size * 0.58;
      const roomOf = (c: string) => (/\d/.test(c) ? cell : size * 0.27);
      let at = x;
      for (let i = words.length - 1; i >= 0; i--) {
        const room = roomOf(words[i]);
        g.fillText(words[i], at - room / 2, y);
        at -= room;
      }
      return x - at;
    };

    // Boxes the picture fits in, scene by scene
    const oval = wide
      ? { x: 26, y: 22, w: w - 26 - 62, h: h - 44 }
      : { x: 8, y: 28, w: w - 16, h: h - 36 };
    const top = wide ? Math.max(250, h * 0.34) : Math.max(246, h * 0.37);
    const table = wide
      ? { x: 84, y: top, w: w - 84 - 72, h: h - top - 46 }
      : { x: 26, y: top, w: w - 44, h: h - top - 24 };
    const halves = {
      x: table.x + table.w * 0.2,
      y: table.y,
      w: table.w * 0.6,
      h: table.h,
    };

    // How big the whole track is in its box, and the room for words in its infield
    const full = wide
      ? Math.min(oval.w / 176.9, oval.h / 92.5)
      : Math.min(oval.w / 92.5, oval.h / 176.9);
    const clock = wide
      ? Math.min(full * 21.9, w * 0.094)
      : Math.min(full * 15.6, w * 0.145);
    const clockRight = wide
      ? oval.x + oval.w / 2 + (OUTDOOR.straight / 2 + 21) * full
      : w / 2 + clock * 1.72;
    if (sized.current !== w * 1e4 + h) {
      sized.current = w * 1e4 + h;
      const middle = oval.x + oval.w / 2;
      const from = wide
        ? middle -
          (OUTDOOR.straight / 2 + Math.sqrt(33 ** 2 - (125 / full) ** 2)) *
            full +
          38
        : w / 2 - 31 * full + 14;
      const to = wide ? clockRight - clock * 3.44 - 34 : w - from;
      const stage = element.closest<HTMLElement>(".f-stage")!;
      stage.style.setProperty("--in-left", `${from}px`);
      stage.style.setProperty("--in-width", `${to - from}px`);
    }

    const lanes = 8;
    const thin = (scale: number) => Math.max(0.05, Math.min(0.17, 1.3 / scale));
    const cross = (s: number, scale: number, size: number, color = PAINT) => {
      const half = Math.max(size, 2.6 / scale) / 2;
      paint.strip(EDGE, OUTER, Math.max(0, s - half), s + half, color);
    };
    const ground = (cam: Camera) => {
      paint.strip(EDGE, OUTER, 0, track.length, RED);
      const half = thin(cam.scale) / 2;
      for (let i = 0; i <= lanes; i++) {
        const n = EDGE + LANE * i;
        paint.strip(n - half, n + half, 0, track.length, PAINT);
      }
      cross(0, cam.scale, 0.12);
      const close = seg(cam.scale, 9, 26);
      if (close <= 0) return;
      // The curved line a mile starts from
      g.strokeStyle = alpha(PAINT, close);
      g.lineWidth = 0.09 * cam.scale;
      g.beginPath();
      let down = false;
      START.forEach((s, i) => {
        if (!paint.on(s, EDGE + (LANE * i) / 2)) return;
        if (down) g.lineTo(paint.px, paint.py);
        else g.moveTo(paint.px, paint.py);
        down = true;
      });
      g.stroke();
      for (let i = 1; i < lanes; i++) {
        // Clear of the dots at the edge
        if (!paint.on(1.15, EDGE + LANE * (i + 0.5))) continue;
        if (paint.px > w - (wide ? 76 : 14)) continue;
        paint.letters(
          String(i + 1),
          1.15,
          -(EDGE + LANE * (i + 0.5)),
          -Math.PI / 2,
          1.05,
          alpha(PAINT, close),
        );
      }
    };
    const runner = (s: number, n: number, size = 1) => {
      if (!paint.on(s, n, 0)) return;
      const r = Math.max(wide ? 10 : 8, 0.4 * paint.zoom) * size;
      const { px, py } = paint;
      const rad = (paint.pitch * Math.PI) / 180;
      const flat = r * Math.sin(rad);
      // A playing piece as tall as a person. From above it is only a dot.
      const tall = r * 3.6 * Math.cos(rad);
      const neck = py - tall * 0.72;
      g.fillStyle = alpha(DEEP, 0.55 * clamp(Math.cos(rad) * 3));
      g.beginPath();
      g.ellipse(px + tall * 0.2, py + flat * 0.1, r * 1.25, flat, 0, 0, 7);
      g.fill();
      g.fillStyle = INK;
      g.beginPath();
      g.ellipse(px, py, r, flat, 0, 0, Math.PI);
      g.bezierCurveTo(
        px - r * 0.8,
        py - tall * 0.3,
        px - r * 0.3,
        py - tall * 0.3,
        px - r * 0.36,
        neck,
      );
      g.lineTo(px + r * 0.36, neck);
      g.bezierCurveTo(
        px + r * 0.3,
        py - tall * 0.3,
        px + r * 0.8,
        py - tall * 0.3,
        px + r,
        py,
      );
      g.fill();
      g.beginPath();
      g.arc(px, py - tall * 0.86, r * mix(1, 0.78, Math.cos(rad)), 0, 7);
      g.fill();
      g.fillStyle = CHALK;
      g.beginPath();
      g.arc(px, py - tall * 0.86, r * mix(0.8, 0.6, Math.cos(rad)), 0, 7);
      g.fill();
    };

    // How far the runner is, and the clock
    const laps =
      seg(p, 1.1, 1.97) +
      seg(stop(2), 0, 1) +
      seg(stop(2), 1, 2) +
      seg(stop(2), 2, 3);
    const first = seg(p, 0.42, 0.92);
    const run = laps > 0 ? EXTRA + laps * 400 : first * EXTRA;

    // The race
    if (p < 3.05) {
      const curl = 1 - seg(p, 2.16, 2.8);
      const spread = seg(p, 2.42, 2.96);
      const row = table.h / 4 / (table.w / 400);
      track.set(OUTDOOR, curl);
      paint.bank = 0;
      const inside = mix(EDGE, -2 * row, spread);
      const outside = mix(OUTER, 2 * row, spread);
      const yaw = wide ? 0 : -90 * (1 - seg(p, 2.1, 2.7));
      const plan = paint.fit(
        inside,
        outside,
        yaw,
        rectBetween(oval, table, seg(p, 2.45, 2.92)),
      );
      let cam = plan;
      if (wide && laps > 1) {
        // It leans while a lap is being run.
        const lean = Math.sin(Math.PI * (laps % 1)) ** 2;
        cam.pitch -= 34 * lean;
        cam.yaw -= 5 * lean;
      }
      if (p < 2) {
        const low: Camera = {
          x: -EXTRA + 3.4,
          y: -2.2,
          cx: w * (wide ? 0.76 : 0.7),
          cy: h * (wide ? 0.72 : 0.76),
          scale: wide ? h * 0.115 : w * 0.17,
          far: 11,
          pitch: 21,
          yaw: -84,
        };
        const line: Camera = {
          x: -EXTRA / 2,
          y: 0,
          cx: w * (wide ? 0.47 : 0.48),
          cy: h * (wide ? 0.5 : 0.56),
          scale: (w * (wide ? 0.6 : 0.72)) / EXTRA,
          far: 40,
          pitch: 90,
          yaw: 0,
        };
        cam = between(low, line, seg(p, 0.06, 0.7));
        // The summary has the whole track, from the stands.
        if (hero > 0) {
          const all = paint.fit(
            EDGE,
            OUTER,
            wide ? -24 : -62,
            wide
              ? { x: w * 0.42, y: h * 0.1, w: w * 0.52, h: h * 0.84 }
              : { x: 6, y: h * 0.42, w: w - 12, h: h * 0.54 },
          );
          all.pitch = 52;
          all.scale *= 1.04;
          cam = between(cam, all, hero);
        }
        if (p > 1) {
          const lap = clamp(laps);
          track.at(lap * 400, 0, here);
          const chase: Camera = {
            x: here[0],
            y: here[1],
            cx: w * 0.5,
            cy: h * 0.6,
            scale: (wide ? h : w) * 0.062,
            far: 26,
            pitch: 25,
            yaw: wide ? -30 : -60,
          };
          cam = between(line, chase, seg(p, 1.03, 1.36));
          cam = between(cam, plan, seg(p, 1.46, 1.94));
        }
        // It opens from a little further back.
        const back = 1 - out(open, 0, 1);
        cam.far *= 1 + back * 0.5;
        cam.pitch += back * 14;
      }
      paint.look(g, cam);
      if (spread <= 0) ground(cam);
      else {
        paint.strip(inside, outside, 0, 400, RED);
        const half = thin(cam.scale) / 2;
        for (let i = 0; i <= 8; i++) {
          const n = mix(EDGE + LANE * i, (Math.min(i, 4) - 2) * row, spread);
          paint.strip(n - half, n + half, 0, 400, PAINT);
        }
      }
      // The sign that counts the laps of a 5k
      const sign = (1 - seg(p, 0.04, 0.4)) * (1 - seg(hero, 0, 0.55));
      if (sign > 0) {
        const lap = Math.min(FIVE.laps, 1 + Math.floor(stop(0) * 12));
        const sw = wide ? Math.min(w * 0.34, 520) : w * 0.62;
        const sh = sw * 0.4;
        const x = wide ? w * 0.435 : 20;
        const y =
          (wide ? h * 0.1 : h * 0.4) - (1 - out(open, 0.2, 1) * sign) * h * 0.7;
        const leg = sw * 0.035;
        g.fillStyle = DEEP;
        for (const at of [0.2, 0.8])
          g.fillRect(x + sw * at - leg / 2, y + sh, leg, sh * 0.42);
        g.fillStyle = INK;
        g.beginPath();
        g.roundRect(x, y, sw, sh, sw * 0.045);
        g.fill();
        const label = Math.max(sw * 0.048, 14);
        const big = sw * 0.185;
        const low = y + sh * 0.64;
        text(label);
        g.fillStyle = CHALK;
        g.fillText("Lap", x + sw * 0.08, y + sh * 0.24);
        text(label, "right");
        g.fillText("Clock", x + sw * 0.92, y + sh * 0.24);
        g.fillStyle = PAINT;
        text(big);
        g.fillText(String(lap), x + sw * 0.075, low);
        const said = lap * FIVE.each;
        digits(
          `${Math.floor(said / 60)}:${String(said % 60).padStart(2, "0")}`,
          x + sw * 0.925,
          low,
          big,
        );
      }
      // The laps
      const done = Math.min(3, Math.floor(laps + 1e-4));
      const part = laps - done;
      const over = laps > 0 ? done + seg(part, 0, 0.12) - (done ? 1 : 0) : 0;
      const nOf = (lap: number) =>
        mix(
          LAP.n - LAP.pitch * Math.max(0, (done ? over : 0) - lap),
          (lap - 1.5) * row,
          spread,
        );
      const half = mix(LAP.wide, row * 0.7, spread) / 2;
      const n0 = nOf(0);
      if (run > 0) {
        const s = Math.min(0, run - EXTRA);
        const firstHalf = laps > 1 ? half : LAP.wide / 2;
        paint.strip(n0 - firstHalf, n0 + firstHalf, -EXTRA, s, INK);
      }
      for (let lap = 0; lap <= done; lap++) {
        const long = clamp(laps - lap) * 400;
        paint.strip(nOf(lap) - half, nOf(lap) + half, 0, long, INK);
      }
      const gone = 1 - seg(p, 2.02, 2.3);
      // On the summary they run laps, and end the last one at the start.
      if (hero > 0) {
        const lap = still() ? 90 : (time * 34) % 400;
        const s = mix(400 - EXTRA, lap, hero);
        const tail = Math.max(0, s - 70 * hero);
        paint.strip(LAP.n - LAP.wide / 2, LAP.n + LAP.wide / 2, tail, s, INK);
        runner(s, LAP.n, mix(1, 1.5, hero));
        if (!still()) playing = true;
      } else if (gone > 0)
        runner(
          laps > 0 ? (part >= 0.9999 ? 400 : part * 400) : run - EXTRA,
          LAP.n,
          gone,
        );

      // The 9 meters, up close
      const near = seg(p, 0.72, 0.95) * (1 - seg(p, 1.03, 1.16));
      if (near > 0) {
        paint.on(-EXTRA / 2, LAP.n);
        text(cam.scale * 0.56, "center");
        g.fillStyle = alpha(PAINT, near);
        g.fillText("9.34 m", paint.px, paint.py + 2);
        const size = wide ? 20 : 15;
        text(size, "center");
        g.fillStyle = alpha(INK, near);
        paint.on(START[0], EDGE);
        g.fillText("Mile start", paint.px, paint.py - size * 1.1);
        paint.on(0, EDGE);
        g.fillText("Finish line", paint.px, paint.py - size * 1.1);
      }

      // The clock in the infield, and the splits it leaves behind
      const shown = seg(p, 1.72, 1.97);
      if (shown > 0) {
        const size = clock;
        const right = clockRight;
        const middle = wide ? h / 2 - size * 0.2 : h * 0.6;
        g.fillStyle = alpha(INK, shown * (1 - seg(p, 2.02, 2.2)));
        const across = digits(written(clockAt(run)), right, middle, size);
        for (let lap = 0; lap < 4; lap++) {
          const born = seg(laps, lap + 0.97, lap + 1);
          if (born <= 0) continue;
          const small = wide ? clamp(size * 0.2, 17, 30) : size * 0.29;
          const cell = across / (wide ? 4 : 2);
          const col = wide ? lap : lap % 2;
          const line = wide ? 0 : Math.floor(lap / 2);
          const tall = table.h / 4;
          const big = Math.min(
            tall * 0.52,
            table.w * (table.w > 600 ? 0.09 : 0.13),
          );
          g.fillStyle = INK;
          g.globalAlpha = born * shown * (1 - seg(p, 2.02, 2.2));
          digits(
            written(clockAt(EXTRA + (lap + 1) * 400)),
            right - across + cell * (col + 0.5) + small * 1.72,
            middle + size * 0.72 + line * small * 1.35,
            small,
          );
          // On its strip, it runs in from the start.
          const wait = 2.7 + lap * 0.03;
          const fly = out(p, wait, wait + 0.22);
          g.fillStyle = PAINT;
          g.globalAlpha = seg(p, wait + 0.04, wait + 0.18);
          digits(
            written(clockAt(EXTRA + (lap + 1) * 400)),
            table.x + table.w * mix(0.72, 1, fly) - tall * 0.24,
            table.y + tall * (lap + 0.5) + 2,
            big,
          );
          text(big, "left");
          g.globalAlpha = seg(p, 2.8, 2.97);
          g.fillText(
            String(lap + 1),
            table.x + tall * 0.26,
            table.y + tall * (lap + 0.5) + 2,
          );
          if (table.w > 600) {
            text(big * 0.62, "center");
            g.fillText(
              `${LAP_TIME} s`,
              table.x + table.w / 2,
              table.y + tall * (lap + 0.5) + 2,
            );
          }
          g.globalAlpha = 1;
        }
      }
      const label = seg(p, 2.82, 2.98);
      if (label > 0) {
        text(wide ? 19 : 15);
        g.fillStyle = alpha(INK, label);
        const x = table.x - EXTRA * (table.w / 400);
        g.fillText("9 m in 1.4 s", x, table.y - (wide ? 18 : 14));
      }
    }

    // Cut in half: four laps of 400 m are eight of 200 m
    if (p >= 3.05 && p < 3.5) {
      const tall = table.h / 4;
      const stub = 1 - seg(p, 3.05, 3.2);
      g.fillStyle = alpha(INK, stub);
      const wideStub = EXTRA * (table.w / 400);
      g.fillRect(
        table.x - wideStub,
        table.y + tall * 0.15,
        wideStub,
        tall * 0.7,
      );
      for (let i = 0; i < 8; i++) {
        const wait = 3.06 + (7 - i) * 0.018;
        const down = seg(p, wait, wait + 0.26);
        const side = i % 2;
        const x = mix(table.x + (side * table.w) / 2, halves.x, down);
        const width = mix(table.w / 2, halves.w, down);
        const height = mix(tall, halves.h / 8, down);
        const y = mix(
          table.y + Math.floor(i / 2) * tall,
          halves.y + (i * halves.h) / 8,
          down,
        );
        g.fillStyle = RED;
        g.fillRect(x, y, width, height + 0.5);
        g.fillStyle = PAINT;
        g.fillRect(x, y - 0.65, width, 1.3);
        g.fillRect(x, y + height - 0.65, width, 1.3);
        g.fillStyle = INK;
        g.fillRect(x, y + height * 0.15, width, height * 0.7);
        const was = Math.min(
          tall * 0.52,
          table.w * (table.w > 600 ? 0.09 : 0.13),
        );
        const size = mix(was, height * 0.54, down);
        const middle = y + height / 2 + 1;
        const away = 1 - seg(p, 3.38, 3.48);
        g.fillStyle = alpha(PAINT, away * (side ? 1 : down));
        digits(
          written(clockAt(EXTRA + (i + 1) * 200)),
          x + width - height * 0.24,
          middle,
          size,
        );
        text(size);
        if (!side) {
          g.fillStyle = alpha(PAINT, 1 - clamp(down * 3));
          g.fillText(String(i / 2 + 1), x + height * 0.26, middle);
        }
        g.fillStyle = alpha(PAINT, away * clamp(down * 3 - 2));
        g.fillText(String(i + 1), x + height * 0.26, middle);
      }
    }

    // Rolled up again, as an indoor track with banked bends
    const cell = wide
      ? Math.min(
          (w - 184 - Math.min(w * 0.33, 460)) / 7,
          ((h - 150) / 14) * 2.05,
        )
      : Math.min((w - 20) / 7, ((h - 322) / 14) * 2.05);
    const cellHigh = cell / 2.05;
    const small = (cell * 0.93) / (IN_WIDE + 16);
    const wall = {
      x: wide ? w - 84 - cell * 7 : (w - cell * 7) / 2,
      y: h - (wide ? 62 : 52),
    };
    const pull = seg(p, 4.22, 4.86);
    const ours = CELLS[OURS];
    const spotOf = (day: number, row: number): [number, number] => [
      wall.x + (day + 0.5) * cell,
      wall.y - (row + 0.5) * cellHigh,
    ];
    const area = wide
      ? { x: 40, y: top - 10, w: w - 40 - 70, h: h - top - 14 }
      : { x: 14, y: h * 0.42, w: w - 28, h: h * 0.52 };
    const [ourX, ourY] = spotOf(ours.day, ours.row);
    // Our track from straight above, on its way to its place in the week
    const large = Math.min(area.w / 95.42, area.h / 50.4);
    const flat = {
      x: mix(area.x + area.w / 2, ourX, pull),
      y: mix(area.y + area.h / 2, ourY, pull),
      scale: large * (small / large) ** pull,
    };
    if (p >= 3.5 && p < 4.5) {
      const curl = seg(p, 3.54, 3.88);
      const shrink = seg(p, 3.5, 3.7);
      const row = halves.h / 8 / (halves.w / 200);
      track.set(INDOOR, curl);
      const lane = mix(row, 1, shrink);
      const from = mix(-4 * row, EDGE, shrink);
      const to = from + lane * 8;
      const tilt = seg(p, 3.62, 3.97) * (1 - seg(p, 4.04, 4.34));
      const plan = paint.fit(
        from,
        to,
        0,
        rectBetween(halves, area, seg(p, 3.5, 3.9)),
      );
      const tilted: Camera = {
        ...plan,
        x: -INDOOR.straight / 2,
        y: INDOOR.radius,
        cx: w * (wide ? 0.49 : 0.53),
        cy: area.y + area.h * (wide ? 0.47 : 0.44),
        scale: wide
          ? Math.min(area.w / 104, area.h / 38)
          : Math.min(area.w / 66, area.h / 64),
        far: 120,
        pitch: wide ? 34 : 38,
        yaw: wide ? -8 : -76,
      };
      let cam = between(plan, tilted, tilt);
      if (p > 4) {
        const home = { ...plan, cx: ourX, cy: ourY, scale: small };
        cam = between(cam, home, pull);
      }
      paint.look(g, cam);
      paint.rise = from;
      paint.bank = 0.3 * tilt;
      if (paint.bank > 0.001) paint.wall(to, DEEP);
      paint.strip(from, to, 0, 200, RED);
      const line = thin(cam.scale) / 2;
      const ribbon = 1 - seg(p, 4.1, 4.5);
      const thick = mix(0.35, 0.27, shrink);
      if (ribbon > 0)
        for (let i = 0; i < 8; i++) {
          const n = from + lane * (i + 0.5);
          paint.strip(
            n - lane * thick,
            n + lane * thick,
            0,
            200,
            alpha(INK, ribbon),
          );
        }
      // Shade that deepens where the bends are steepest
      if (paint.bank > 0.001) {
        const bend = Math.PI * INDOOR.radius;
        const other = bend + INDOOR.straight;
        const light = alpha(CHALK, 0.022 * tilt);
        const shade = alpha(INK, 0.045 * tilt);
        for (let i = 0; i < 10; i++) {
          const inset = (bend / 2) * (i / 10);
          paint.strip(from, to, inset, bend - inset, light);
          paint.strip(from, to, other + inset, other + bend - inset, shade);
        }
      }
      for (const n of [from, to])
        paint.strip(n - line, n + line, 0, 200, PAINT);
      if (ribbon < 1)
        for (const i of [2, 4, 6])
          paint.strip(
            from + lane * i - line * 0.7,
            from + lane * i + line * 0.7,
            0,
            200,
            alpha(PAINT, (1 - ribbon) * clamp((cam.scale - 1.6) / 2)),
          );
      const fade = tilt * seg(p, 3.8, 3.98);
      if (fade > 0)
        paint.letters(
          "200 m",
          -INDOOR.straight / 2,
          INDOOR.radius,
          wide ? 0 : (tilted.yaw * Math.PI) / 180,
          wide ? 20 : 11,
          alpha(INK, fade),
        );
      // Someone running it at the pace of a 4:00 mile
      if (fade > 0) {
        runner(((time * MILE) / GOAL) % 200, from + lane / 2, fade);
        playing = !still();
      }
    }

    // One mile among all the miles of a week
    if (p > 4.32 && p < 5.6) {
      const zoom = flat.scale / small;
      const away = seg(p, 5.3, 5.5);
      const gather = seg(p, 4.25, 4.8);
      const filled = stop(5) * 1.02;
      CELLS.forEach(({ day, row, filled: late }, i) => {
        if (i === OURS && p < 4.5) return;
        const [x, y] = spotOf(day, row);
        const spread = zoom * (1.3 - 0.3 * gather);
        const px = flat.x + (x - ourX) * spread;
        let py = flat.y + (y - ourY) * spread;
        if (late) {
          const wait = (row * 2 + (day > 3 ? 1 : 0)) * 0.045;
          const fall = out(filled, wait, wait + 0.45);
          if (fall <= 0) return;
          py = mix(-cellHigh, py, fall);
        }
        if (px < -500 * zoom || px > w + 500 * zoom) return;
        ring(g, px, py, flat.scale, late ? INK : RED, 1 - away);
      });
      const names = seg(p, 4.8, 4.98) * (1 - away);
      if (names > 0) {
        MILES.forEach((miles, day) => {
          const [x] = spotOf(day, 0);
          text(wide ? 20 : 15, "center");
          g.fillStyle = alpha(INK, names);
          g.fillText("MTWTFSS"[day], x, wall.y + (wide ? 24 : 18));
          const late = seg(stop(5), 0.8, 1);
          if (!miles && !late) return;
          g.fillStyle = alpha(INK, names * (miles ? 1 : late));
          text(wide ? 24 : 16, "center");
          g.fillText(
            String(miles || LEFT),
            x,
            wall.y - (miles || LEFT) * cellHigh - (wide ? 18 : 13),
          );
        });
      }
    }

    // Back at the start line, with the real thing standing on the track
    const last = out(p, 5.36, 5.96);
    if (last > 0) {
      track.set(OUTDOOR, 1);
      paint.bank = 0;
      const cam: Camera = {
        x: -34,
        y: -4,
        cx: mix(w * 1.5, w * (wide ? 0.74 : 0.78), last),
        cy: h * (wide ? 0.56 : 0.8),
        scale: wide ? h * 0.075 : w * 0.11,
        far: 26,
        pitch: 42,
        yaw: -62,
      };
      paint.look(g, cam);
      ground(cam);
    }
    const boards = seg(p, 5.28, 5.48);
    const settle = seg(p, 5.48, 5.96);
    // The planner starts where the week was, bar on bar.
    const zoomed = (cell * 7) / 1016;
    const start: [number, number, number, number] = [
      wall.x + 0 + (800 - 309) * zoomed,
      wall.y + (462 - 494) * zoomed,
      1600 * zoomed,
      925 * zoomed,
    ];
    const pw = wide ? Math.min(w * 0.45, h * 0.8) : w * 0.86;
    const end: [number, number, number, number] = wide
      ? [w * 0.595, h * 0.33, pw, pw * 0.578]
      : [w * 0.48, h * 0.58, pw, pw * 0.578];
    setAt(
      planner.current!,
      start.map((v, i) => mix(v, end[i], settle)) as typeof start,
      `rotateY(${mix(0, 16, settle)}deg) rotateX(${mix(0, 3, settle)}deg)`,
      boards,
    );
    const rise = seg(p, 5.5, 5.98);
    const ch = wide ? Math.min(h * 0.74, w * 0.42) : h * 0.44;
    setAt(
      calculator.current!,
      [
        w * (wide ? 0.78 : 0.65),
        h * (wide ? 0.53 : 0.73) + (1 - rise) * h,
        ch * 0.711,
        ch,
      ],
      `translateZ(40px) rotateY(${mix(-40, -12, rise)}deg)`,
      rise > 0 ? 1 : 0,
    );
    return playing;
  });

  return (
    <>
      <canvas
        ref={canvas}
        className="f-canvas"
        role="img"
        aria-label="A sign beside a track counts the 12 and a half laps of a 15:00 5k, 72 seconds each. A runner starts a mile 9 meters behind the finish line of a 400 meter track and runs four laps. The clock reads 1:01.05, 2:00.70, 3:00.35 and 4:00.00. The laps then become a split table, eight laps of a 200 meter track, and a week of miles."
      />
      <div className="f-set">
        <img
          ref={planner}
          className="f-prop"
          src="/images/running.webp"
          alt="Weekly Mileage Planner with a goal of 55 miles"
        />
        <img
          ref={calculator}
          className="f-prop"
          src="/projects/running-splits.webp"
          alt="Track Split Calculator showing the splits of a 4:20 mile"
        />
      </div>
    </>
  );
}

const here = new Float64Array(3);
/** A small track from above. */
const ring = (
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  color: string,
  a: number,
) => {
  const path = (n: number) => {
    const r = (INDOOR.radius + n) * scale;
    const half = (INDOOR.straight / 2) * scale;
    g.beginPath();
    g.roundRect(x - half - r, y - r, 2 * (half + r), 2 * r, r);
    g.stroke();
  };
  g.globalAlpha = a;
  g.strokeStyle = color;
  // Drawn bolder the smaller it gets, so that it still reads as a track
  const bold = 8 + 5 * clamp((4 - scale) / 2.5);
  g.lineWidth = bold * scale;
  path(EDGE + 8 - bold / 2);
  const lines = clamp((scale - 1.6) / 2);
  if (lines > 0) {
    g.globalAlpha = a * lines;
    g.strokeStyle = PAINT;
    g.lineWidth = 0.7 * Math.max(0.05 * scale, Math.min(0.17 * scale, 1.3));
    for (const n of [2, 4, 6]) path(EDGE + n);
  }
  g.globalAlpha = 1;
};
