// Scrolling plays the race video, frame by frame. Everything drawn over it is one running
// track that the camera moves around: first its bend, then all of it, then its lanes.
import { useEffect, useRef, type RefObject } from "react";
import { clamp, mix, out, seg, useDraw, type Draw } from "./engine";
import { setAt } from "./float";
import { Footage, type Clip } from "./RunningFootage";
import { addLine, between, pointOn, type Track } from "./RunningTrack";
import "./athletics.css";

const GROUND = "23,17,15";
const BRICK = "#a2443a";
const HOURS = 24;
const DAYS = 7;
const TRAINED = 20;
/** The first of the lit hours in a day. Only chosen so that I am in them. */
const FIRST = 12;
/** The planner, the qualifying table and the calculator, with their shapes. */
const MADE = [
  ["/images/running.webp", 1600 / 925],
  ["/projects/tfrrs-mile-table.webp", 1200 / 806],
  ["/projects/running-splits.webp", 1000 / 1406],
] as const;
/** Where each one stands: its middle and its width, as parts of the window. */
const WIDE = [
  [0.6, 0.29, 0.31],
  [0.82, 0.4, 0.27],
  [0.69, 0.65, 0.22],
];
/** On a phone, as parts of the space under the words. */
const TALL = [
  [0.33, 0.24, 0.6],
  [0.71, 0.45, 0.52],
  [0.36, 0.67, 0.4],
];
type Box = { x: number; y: number; w: number; h: number };
/** A point of the frame, the place in the window it should be near, and how big. */
type View = { fx: number; fy: number; x: number; y: number; zoom: number };

const line = (x: number, a: number, b: number) => clamp((x - a) / (b - a));

export default function RunningFilm({
  draws,
}: {
  draws: RefObject<Set<Draw>>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const made = useRef<HTMLDivElement>(null);
  const footage = useRef<Footage | null>(null);
  const grain = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const element = canvas.current!;
    const film = new Footage(() =>
      element.dispatchEvent(new Event("film-wake", { bubbles: true })),
    );
    footage.current = film;
    const noise = document.createElement("canvas");
    noise.width = noise.height = 256;
    const g = noise.getContext("2d")!;
    const dots = g.createImageData(256, 256);
    for (let i = 0; i < dots.data.length; i += 4) {
      const light = Math.random();
      dots.data.fill(light > 0.5 ? 255 : 0, i, i + 3);
      dots.data[i + 3] = Math.abs(light - 0.5) * 26;
    }
    g.putImageData(dots, 0, 0);
    grain.current = noise;
    return () => film.close();
  }, []);

  useDraw(draws, ({ p, stop, w, h, open }) => {
    const element = canvas.current!;
    const film = footage.current;
    if (!film || !w) return;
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
    g.globalAlpha = 1;
    g.fillStyle = `rgb(${GROUND})`;
    g.fillRect(0, 0, w, h);
    const wide = w > 820;

    /** Fills a box with the video at a second, cropped around a point. */
    const show = (clip: Clip, second: number, box: Box, view: View) => {
      const frame = film.at(clip, second);
      if (!frame) return null;
      const scale = Math.max(box.w / 960, box.h / 540) * view.zoom;
      const fw = 960 * scale;
      const fh = 540 * scale;
      const x = clamp(view.x - view.fx * fw, box.x + box.w - fw, box.x);
      const y = clamp(view.y - view.fy * fh, box.y + box.h - fh, box.y);
      g.drawImage(frame, x, y, fw, fh);
      return { x, y, scale };
    };
    const shade = (
      from: [number, number],
      to: [number, number],
      stops: [number, number][],
      alpha: number,
    ) => {
      const fill = g.createLinearGradient(...from, ...to);
      for (const [at, dark] of stops)
        fill.addColorStop(at, `rgba(${GROUND},${dark * alpha})`);
      g.fillStyle = fill;
      g.fillRect(0, 0, w, h);
    };

    // The same track, from three distances
    const words = wide ? (h > 680 ? 258 : 246) : h * 0.4;
    const lane1 = h > 680 && wide ? 30 : 21;
    const round = h * 1.1;
    const bendAt = wide ? h - words - lane1 * 3 : words + lane1 * 3;
    const bend: Track = {
      l: -w * 2,
      r: w * 0.6 + round,
      t: wide ? bendAt - h * 3 : bendAt,
      b: wide ? bendAt : bendAt + h * 3,
      bend: round,
      lane: lane1,
      lanes: 3,
    };
    const away = wide ? -(h - words + 30) : h - words + 30;
    const lane2 = wide ? Math.min(20, h * 0.024) : h > 640 ? 11 : 9;
    const edge = lane2 * 4;
    // On a phone it stands on end, under the words.
    const under = Math.max(h * 0.385, 248);
    const slim = Math.min(w - 32, (h - 14 - under) * 0.84);
    const oval: Track = wide
      ? {
          l: 34 + edge,
          r: w - 58 - edge,
          t: 20 + edge,
          b: h - 20 - edge,
          bend: h / 2 - 20 - edge,
          lane: lane2,
          lanes: 4,
        }
      : {
          l: (w - slim) / 2 + edge,
          r: (w + slim) / 2 - edge,
          t: under + edge,
          b: h - 14 - edge,
          bend: slim / 2 - edge,
          lane: lane2,
          lanes: 4,
        };
    // Its lanes fill the window: across on a wide one, down on a phone.
    const week: Track = wide
      ? {
          l: -w * 2,
          r: w * 3,
          t: -h * 2,
          b: 0,
          bend: h,
          lane: h / DAYS,
          lanes: DAYS,
        }
      : {
          l: -w * 3,
          r: 0,
          t: -h * 2,
          b: h * 3,
          bend: w,
          lane: w / DAYS,
          lanes: DAYS,
        };
    const wipe = seg(p, 0.25, 0.97);
    const pull = seg(p, 1.05, 1.9);
    const push = seg(p, 2.08, 2.8);
    const track =
      p < 1
        ? {
            ...bend,
            t: bend.t + away * (1 - wipe),
            b: bend.b + away * (1 - wipe),
          }
        : p < 2
          ? between(bend, oval, pull)
          : between(oval, week, push);
    const fan = seg(p, 3.06, 3.62);

    // The start of the race
    if (p < 1) {
      const go = stop(0);
      const second =
        mix(1.7, 2.9, out(open, 0, 1)) + go * 1.75 + line(p, 0, 0.6) * 0.45;
      const top = wide ? 0 : Math.max(h * 0.24, 176);
      const shown = show(
        "start",
        second,
        { x: 0, y: top, w, h: h - top },
        {
          fx: mix(0.14, 0.2, go),
          fy: 0.45,
          x: wide ? w * 0.2 : w * 0.45,
          y: wide ? h * 0.4 : h * 0.6,
          zoom: 1 + go * 0.06 + p * 0.1,
        },
      );
      if (wide)
        shade(
          [0, h],
          [0, h * 0.4],
          [
            [0, 0.96],
            [0.42, 0.86],
            [0.66, 0.5],
            [1, 0],
          ],
          1,
        );
      else
        shade(
          [0, top],
          [0, top + h * 0.26],
          [
            [0, 1],
            [0.3, 0.75],
            [1, 0],
          ],
          1,
        );
      // Which one is me
      const tag = clamp(open * 4 - 3) * (1 - line(go, 0.02, 0.2));
      if (shown && tag > 0 && p === 0) {
        const x = shown.x + 0.166 * 960 * shown.scale;
        const y = shown.y + 0.285 * 540 * shown.scale;
        g.globalAlpha = tag;
        g.fillStyle = "#fff";
        g.fillRect(x - 1.5, y - 34, 3, 26);
        g.beginPath();
        g.roundRect(x - 24, y - 62, 48, 30, 15);
        g.fill();
        g.fillStyle = `rgb(${GROUND})`;
        g.font = "750 17px Gabarito, sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText("Me", x, y - 46.5);
        g.globalAlpha = 1;
      }
      const dark = seg(p, 0.62, 0.92);
      if (dark > 0) {
        g.fillStyle = `rgba(${GROUND},${dark})`;
        g.fillRect(0, 0, w, h);
      }
    }

    // Inside the track: the teams, then the 1500m
    if (p > 0.25 && p < 2.8) {
      const x0 = Math.max(0, track.l);
      const y0 = Math.max(0, track.t);
      const box = {
        x: x0,
        y: y0,
        w: Math.max(1, Math.min(w, track.r) - x0),
        h: Math.max(1, Math.min(h, track.b) - y0),
      };
      const swap = stop(1);
      const cut = seg(p, 1.46, 1.54);
      g.save();
      g.beginPath();
      addLine(g, track, 0);
      g.clip();
      const team = (fy: number): View => ({
        fx: wide ? 0.5 : 0.44,
        fy,
        x: w / 2,
        y: box.y + box.h / 2,
        zoom: 1,
      });
      if (swap < 1)
        show(
          "trophy",
          mix(5.97, 8.05, line(p, 0.4, 1)) + swap * 0.35,
          box,
          team(0.29),
        );
      if (swap > 0 && cut < 1) {
        // The next picture comes down three lanes, each at its own speed.
        const second = 20.5 + swap * 1.9 + line(p, 1, 1.6) * 0.7;
        for (let i = 0; i < 3; i++) {
          const t = seg(swap, 0.04 + i * 0.14, 0.62 + i * 0.17);
          if (t <= 0) continue;
          const from = box.y + (box.h * i) / 3;
          g.save();
          g.beginPath();
          g.rect(w * (1 - t), from, w, box.h / 3 + 0.5);
          g.clip();
          g.translate(w * (1 - t), 0);
          show("flags", second, box, team(0.36));
          g.restore();
          if (t < 1) {
            g.fillStyle = "#fff";
            g.fillRect(w * (1 - t) - 4, from, 4, box.h / 3 + 0.5);
          }
        }
        const lines = clamp(swap * 8) * (1 - line(swap, 0.8, 0.98));
        g.fillStyle = `rgba(255,255,255,${lines})`;
        for (const i of [1, 2])
          g.fillRect(0, box.y + (box.h * i) / 3 - 2, w, 4);
      }
      if (cut > 0) {
        const race = stop(2);
        g.globalAlpha = cut;
        const turn = line(race, 0.3, 1);
        const far = race < 0.3 && p <= 2;
        show(
          "race",
          far
            ? mix(11.25, 11.45, line(p, 1.45, 2)) + race * 1.6
            : mix(13.35, 14.5, turn) + line(p, 2, 2.7) * 1.9,
          box,
          {
            fx: far ? 0.5 - race * 0.4 : mix(0.39, 0.52, turn),
            fy: far ? 0.45 : 0.36,
            x: wide ? w * 0.68 : w * 0.5,
            y: box.y + box.h * 0.45,
            zoom: far
              ? wide
                ? 1.3
                : 1.1
              : mix(wide ? 1.6 : 1.15, wide ? 1.1 : 1, turn),
          },
        );
        g.globalAlpha = 1;
        if (wide)
          shade(
            [0, 0],
            [w * 0.72, 0],
            [
              [0, 0.94],
              [0.62, 0.82],
              [1, 0],
            ],
            cut,
          );
      }
      g.restore();
    }

    // The track itself, and the woods that show through it
    const lanes = track.lanes;
    if (p > 0.25 && p < 3.6) {
      const ring = () => {
        g.beginPath();
        addLine(g, track, 0);
        addLine(g, track, lanes);
      };
      const clear = seg(p, 2.3, 2.75);
      if (clear > 0) {
        const strip = wide ? 13.5 / HOURS : 13.5 / HOURS;
        const run = stop(3);
        const low = 0.3 * seg(p, 2.5, 2.95);
        g.save();
        ring();
        g.clip("evenodd");
        show(
          "woods",
          mix(26, 28.55, line(p, 2.3, 3)) + run * 0.28,
          wide
            ? { x: 0, y: 0, w, h }
            : { x: 0, y: h * low, w, h: h * (1 - low) },
          {
            fx: mix(mix(0.6, 0.82, line(p, 2.3, 3)), 0.505, run),
            fy: wide ? 0.55 : 0.28,
            x: wide ? w * mix(0.7, strip, run) : w / 2,
            y: wide ? h * 0.52 : h * strip,
            zoom: wide ? 1.24 : 1.2,
          },
        );
        g.restore();
      }
      if (clear < 1) {
        ring();
        g.globalAlpha = 1 - clear;
        g.fillStyle = BRICK;
        g.fill("evenodd");
        g.globalAlpha = 1;
      }
    }

    // 168 hours, and the 20 that stay lit
    const grid = seg(p, 2.72, 3) * (1 - seg(p, 3.02, 3.3));
    const night = stop(3);
    if (p > 2.6 && p < 3.6) {
      const cw = wide ? w / HOURS : w / DAYS;
      const ch = wide ? h / DAYS : h / HOURS;
      if (night > 0)
        for (let hour = 0; hour < HOURS; hour++)
          for (let day = 0; day < DAYS; day++) {
            const n = hour - FIRST;
            const lit = n >= 0 && n < 3 && n * DAYS + day < TRAINED;
            const wait = Math.abs(n - 1) * 0.036 + ((day * 37) % 7) * 0.02;
            const dark = lit
              ? seg(p, 3.08, 3.4)
              : seg(night, 0.42 - wait * 0.6, 0.98 - wait * 0.6);
            if (dark <= 0) continue;
            g.fillStyle = `rgba(${GROUND},${dark * mix(0.93, 1, seg(p, 3, 3.3))})`;
            g.fillRect(
              (wide ? hour : day) * cw - 0.3,
              (wide ? day : hour) * ch - 0.3,
              cw + 0.6,
              ch + 0.6,
            );
          }
      if (grid > 0) {
        g.fillStyle = `rgba(255,255,255,${grid * mix(0.42, 0.16, night)})`;
        for (let i = 1; i < HOURS; i++)
          if (wide) g.fillRect(i * cw - 0.5, 0, 1, h);
          else g.fillRect(0, i * ch - 0.5, w, 1);
      }
    }

    // A little grain, since the video is smaller than the window
    if (p < 3.6 && grain.current) {
      g.fillStyle = g.createPattern(grain.current, "repeat")!;
      g.fillRect(0, 0, w, h);
    }

    // The lines between the lanes
    if (p > 0.25 && p < 3.02) {
      g.strokeStyle = "#fff";
      const laps = seg(p, 1.7, 2) * (1 - seg(p, 2.05, 2.4));
      const dim = seg(p, 2.75, 3);
      for (let i = 0; i <= Math.ceil(lanes); i++) {
        const outer = i === 0 || i >= lanes;
        g.globalAlpha =
          mix(1, outer ? 0.9 : 0, laps) * mix(1, mix(0.9, 0.3, night), dim);
        g.lineWidth = mix(wide ? 4 : 3, 2, clamp(laps + dim));
        g.beginPath();
        addLine(g, track, Math.min(i, lanes));
        g.stroke();
      }
      g.globalAlpha = 1;
    }
    // Keeps the words over the week easy to read
    if (p > 2.5 && p < 3.6)
      if (wide)
        shade(
          [0, 0],
          [w * 0.62, 0],
          [
            [0, 0.92],
            [0.62, 0.8],
            [1, 0],
          ],
          seg(p, 2.5, 2.8),
        );
      else
        shade(
          [0, 0],
          [0, h * 0.6],
          [
            [0, 0.94],
            [0.6, 0.82],
            [1, 0],
          ],
          seg(p, 2.5, 2.8),
        );
    // One lane for each title, with its number painted on it
    const count = seg(p, 0.7, 1) * (1 - seg(p, 1.05, 1.25));
    if (count > 0) {
      g.globalAlpha = count;
      g.fillStyle = "#fff";
      g.font = `800 ${lane1 * 0.78}px Gabarito, sans-serif`;
      g.textAlign = "left";
      g.textBaseline = "middle";
      for (let i = 0; i < 3; i++)
        g.fillText(
          String(i + 1),
          wide ? 64 : 20,
          wide
            ? track.b + (i + 0.54) * lane1
            : track.t - (2 - i + 0.46) * lane1,
        );
      g.globalAlpha = 1;
    }

    // Three and three quarter laps
    const racing = seg(p, 1.75, 1.88) * (1 - seg(p, 2.04, 2.2));
    if (racing > 0) {
      const ran = 300 * seg(p, 1.8, 2) + 1200 * stop(2);
      const spot = (meters: number) => {
        const lap = Math.floor((meters + 100) / 400);
        const over = (meters + 100) % 400;
        return pointOn(
          track,
          meters + 100,
          Math.max(0, lap - 1 + (lap ? seg(over, 0, 24) : 1)) + 0.5,
        );
      };
      g.globalAlpha = racing;
      const [ax, ay] = pointOn(track, 0, 0);
      const [bx, by] = pointOn(track, 0, 4);
      g.strokeStyle = "#fff";
      g.lineWidth = wide ? 7 : 4;
      g.beginPath();
      g.moveTo(ax, ay);
      g.lineTo(bx, by);
      g.stroke();
      g.lineWidth = lane2 * 0.46;
      g.lineJoin = g.lineCap = "round";
      g.beginPath();
      for (let m = 0; m < ran; m += 2) g.lineTo(...spot(m));
      const head = spot(ran);
      g.lineTo(...head);
      g.stroke();
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(...head, lane2 * 0.62, 0, 7);
      g.fill();
      g.font = `800 ${wide ? 40 : 28}px Gabarito, sans-serif`;
      g.textAlign = wide ? "right" : "center";
      g.textBaseline = "alphabetic";
      g.shadowColor = `rgba(${GROUND},0.9)`;
      g.shadowBlur = 18;
      g.fillText(
        `${Math.round(ran).toLocaleString("en-US")} m`,
        wide ? ax - 4 : w / 2,
        track.b - (wide ? 24 : 34),
      );
      g.shadowBlur = 0;
      g.globalAlpha = 1;
    }

    const room = h * (h > 640 ? 0.455 : 0.63);
    // The lanes tip over and run to what I made
    if (p > 3.02) {
      const vx = wide ? w * 0.71 : w * 0.5;
      const horizon = wide ? h * 0.2 : room;
      const ends = (i: number) => {
        const k = i - DAYS / 2;
        const at = (i / DAYS) * (wide ? h : w);
        const near = [vx + k * w * (wide ? 0.17 : 0.47), h * 1.4];
        const far = [vx + k * w * (wide ? 0.016 : 0.03), horizon];
        const [a, b] = wide
          ? [
              [-w * 0.6, at],
              [w * 1.6, at],
            ]
          : [
              [at, h * 1.6],
              [at, -h * 0.6],
            ];
        return [
          mix(a[0], near[0], fan),
          mix(a[1], near[1], fan),
          mix(b[0], far[0], fan),
          mix(b[1], far[1], fan),
        ] as const;
      };
      const [x0, y0, x1, y1] = ends(0);
      const [x2, y2, x3, y3] = ends(DAYS);
      const floor = g.createLinearGradient(0, horizon, 0, h);
      floor.addColorStop(0, `rgba(162,68,58,0)`);
      floor.addColorStop(0.45, `rgba(162,68,58,${0.8 * fan})`);
      floor.addColorStop(1, `rgba(162,68,58,${fan})`);
      g.fillStyle = floor;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.lineTo(x3, y3);
      g.lineTo(x2, y2);
      g.fill();
      const white = g.createLinearGradient(0, horizon, 0, h * 0.75);
      white.addColorStop(0, `rgba(255,255,255,${mix(0.3, 0, fan)})`);
      white.addColorStop(1, `rgba(255,255,255,${mix(0.3, 1, fan)})`);
      g.strokeStyle = white;
      for (let i = 0; i <= DAYS; i++) {
        const [ax, ay, bx, by] = ends(i);
        g.lineWidth = mix(2, 4, fan);
        g.beginPath();
        g.moveTo(ax, ay);
        g.lineTo(bx, by);
        g.stroke();
      }
    }
    [...made.current!.children].forEach((child, i) => {
      const t = seg(p, 3.4 + i * 0.08, 3.82 + i * 0.08);
      const [x, y, part] = (wide ? WIDE : TALL)[i];
      const ratio = MADE[i][1];
      const unit = wide ? Math.min(w, h * 1.75) : Math.min(w, (h - room) * 1.3);
      const mw = part * unit;
      const top = wide
        ? y * h
        : Math.min(mix(room, h, y), h - 12 - mw / ratio / 2);
      // They come up the lanes from far away.
      const vx = wide ? w * 0.71 : w * 0.5;
      const vy = wide ? h * 0.2 : room;
      const size = 1 / mix(14, 1, t);
      setAt(
        child,
        [mix(vx, x * w, size), mix(vy, top, size), mw, mw / ratio],
        `scale(${size})`,
        clamp(t * 5),
      );
    });
  });
  return (
    <div className="f-set">
      <canvas
        ref={canvas}
        className="f-canvas"
        role="img"
        aria-label="Video of me racing for Wisconsin, played by scrolling. A running track is drawn over it. It frames the team with a trophy, then a line runs 1,500 meters around it, and then its lanes become a week with 20 of its 168 hours lit."
      />
      <div ref={made} aria-hidden="true">
        {MADE.map(([src]) => (
          <div key={src} className="f-prop f-made">
            <img src={src} alt="" />
          </div>
        ))}
      </div>
    </div>
  );
}
