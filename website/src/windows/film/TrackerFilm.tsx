// One race. The 50 fastest milers of 2026 come to the line, the race shrinks into the
// page I built, and then every season's cutoff runs it. Turned upright, that race is a chart.
import { byMouse } from "../../library/live";
import { useRef, type RefObject } from "react";
import { clamp, mix, out, seg, still, useDraw, type Draw } from "./engine";
import { Browser } from "./props";
import {
  BECOMES,
  BEHIND,
  CANCELLED,
  clockOf,
  CUTOFF,
  CUTOFFS,
  FIRST,
  JUMP,
  LINE,
  METER,
  REPLACED_BY,
  RUNNERS,
  SCRATCHED,
  SEASONS,
  SHOT,
  SPREAD,
  TRACK,
} from "./trackerData";
import { cameras, look, mixCamera, sheetAt, type Rect } from "./trackerPlan";
import "./tracker.css";

const INK = "#17171a";
const TRACK_COLOR = "#c4542e";
const GOLD = "#ffdf8f";
const white = (a: number) => `rgba(255,255,255,${a})`;
/** Lane of a season, across the track. */
const seasonX = (k: number) => TRACK.x + ((k + 0.5) / SEASONS) * TRACK.w;
/** The end of a season's streak, behind the slowest runner. */
const TAIL = LINE + (SPREAD + BEHIND) * METER;
/** From here the dots are seasons. */
const HANDOVER = 2.72;

export default function TrackerFilm({
  draws,
}: {
  draws: RefObject<Set<Draw>>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const pointer = useRef<number | null>(null);

  useDraw(draws, ({ p, w, h, open, stop, hero, time }) => {
    const element = canvas.current!;
    if (!w) return;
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
    const { wide, race, close, onPage, history, chart, view, front } = cameras(
      w,
      h,
      hero,
    );

    // Where the camera is
    const landing = seg(p, 1.1, 1.76);
    const turn = seg(p, 3.1, 3.76);
    const camera =
      p < 1
        ? mixCamera(race, close, seg(p, 0.05, 0.7))
        : p < 2
          ? mixCamera(close, onPage, landing)
          : p < 3
            ? mixCamera(onPage, history, seg(p, 2.2, 2.68))
            : mixCamera(history, chart, turn, LINE + (SPREAD / 2) * METER, 0.2);
    const { at, cos, sin } = look(camera);
    const text = (size: number, weight = 700) => {
      g.font = `${weight} ${size}px Gabarito, sans-serif`;
    };
    const small = wide ? 16 : 13;
    /** Words on a dark tag, by the middle of its left, center or right. */
    const tag = (
      words: string,
      x: number,
      y: number,
      a: number,
      align: 0 | 0.5 | 1 = 0.5,
      size = small,
      dark = true,
    ) => {
      if (a <= 0.01) return;
      text(size, 750);
      const width = g.measureText(words).width + size * 1.3;
      const x0 = clamp(x - width * align, 12, w - width - 12);
      g.globalAlpha = a;
      g.fillStyle = dark ? INK : GOLD;
      g.beginPath();
      g.roundRect(x0, y - size, width, size * 2, size);
      g.fill();
      g.fillStyle = dark ? "#fff" : INK;
      g.textAlign = "left";
      g.textBaseline = "middle";
      g.fillText(words, x0 + size * 0.65, y + 1);
      g.globalAlpha = 1;
    };
    /** A line straight across the track. */
    const across = (y: number, color: string, width: number, reach = 0) => {
      const [x0, y0] = at(TRACK.x - reach, y);
      const [x1, y1] = at(TRACK.x + TRACK.w + reach, y);
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
    };

    // How far each part has come
    const shown = p < 2 ? seg(p, 1.3, 1.66) : 1 - seg(p, 2.28, 2.5);
    const landed = p < 2 ? seg(p, 1.76, 1.84) : 1 - seg(p, 2.12, 2.19);
    const split = seg(p, 2.38, 2.66);
    const run = p < 2 ? open * mix(1, 0.36, hero) : clamp((p - 2.52) / 0.44);
    const q = still() ? 1 : 1 - (1 - run) ** 3;
    const speed = still() ? 0 : (1 - run) ** 2;
    const bars = seg(p, 2.72, 3);
    const filed = seg(p, 5.04, 5.2);
    const slow = 1 - speed;

    // The track
    const drawTrack = () => {
      const top = camera.top;
      const end = camera.end;
      const a = (1 - landed) * (1 - filed);
      if (a <= 0) return;
      g.globalAlpha = a;
      const corners = [
        at(TRACK.x, top),
        at(TRACK.x + TRACK.w, top),
        at(TRACK.x + TRACK.w, end),
        at(TRACK.x, end),
      ];
      g.fillStyle = `rgba(80,16,0,${0.16 * (1 - shown)})`;
      g.beginPath();
      corners.forEach(([x, y]) => g.lineTo(x, y));
      g.fill();
      // Everything past the line is in, and then as far back as the dashed one.
      if (p < 2.5) {
        const zone =
          (1 - hero) * (1 - shown) * clamp(open * 3 - 2) * (1 - split);
        const area = (from: number, to: number, color: string) => {
          g.fillStyle = color;
          g.beginPath();
          for (const [x, y] of [
            [TRACK.x, from],
            [TRACK.x + TRACK.w, from],
            [TRACK.x + TRACK.w, to],
            [TRACK.x, to],
          ])
            g.lineTo(...at(x, y));
          g.fill();
        };
        area(top, LINE, `rgba(255,214,190,${0.2 * zone})`);
        const more = mix(LINE, RUNNERS[REPLACED_BY].y, seg(p, 0.35, 0.8));
        area(LINE, more, `rgba(255,223,143,${0.34 * zone})`);
      }
      // Eight lanes fan out into one for each season.
      g.strokeStyle = white(mix(0.75, 0.34, split));
      g.lineWidth = mix(camera.r / 5, 1.5, split);
      g.beginPath();
      for (let i = 0; i <= SEASONS; i++) {
        const old = Math.round((i * 8) / SEASONS) / 8;
        const x = TRACK.x + mix(old, i / SEASONS, split) * TRACK.w;
        const [x0, y0] = at(x, top);
        const [x1, y1] = at(x, end);
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
      }
      g.stroke();
      // Marks every five meters go by underneath.
      const marks = (1 - shown) * (1 - seg(p, 3.05, 3.3));
      if (marks > 0) {
        const from = p < 2 ? 60 : 1609;
        // Before the finish, they keep going past.
        const moved = (from * (1 - q) + (still() ? 0 : -time * 9 * hero)) % 5;
        for (let m = -45; m <= 25; m += 5) {
          const y = LINE - (m + moved) * METER;
          if (y > top && y < end)
            across(y, white(0.15 * marks * slow * slow), 1.5);
        }
      }
      g.globalAlpha = 1;
    };
    drawTrack();

    // The line, and the tag on it
    const drawLine = () => {
      const first = p < 2.5;
      const left = first
        ? 60 * (1 - q)
        : (1609 * (1 - q) * CUTOFFS[0].times[12]) / 234;
      const a =
        (first ? 1 - landed - seg(p, 2.3, 2.45) : 1) * (1 - seg(p, 3.1, 3.35));
      if (a <= 0 || left > 60) return;
      const y = LINE - left * METER;
      g.globalAlpha = clamp(a);
      across(y, INK, mix(camera.r * 0.42, 5, split), wide || !first ? 6 : 0);
      g.globalAlpha = 1;
      return at(TRACK.x, y);
    };
    const line = drawLine();

    const dot = (
      x: number,
      y: number,
      r: number,
      fill: number,
      a: number,
      color = "#fff",
    ) => {
      if (a <= 0.01) return;
      g.globalAlpha = a * 0.3;
      g.fillStyle = "#4a1000";
      g.beginPath();
      g.arc(x + r * 0.16, y + r * 0.3, r * 1.04, 0, 7);
      g.fill();
      g.globalAlpha = a;
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fillStyle = TRACK_COLOR;
      g.fill();
      if (fill > 0) {
        g.globalAlpha = a * fill;
        g.fillStyle = color;
        g.fill();
        g.globalAlpha = a;
      }
      g.beginPath();
      g.arc(x, y, r * 0.86, 0, 7);
      g.strokeStyle = color;
      g.lineWidth = r * 0.28;
      g.stroke();
      g.globalAlpha = 1;
    };
    /** What a runner leaves behind at speed. */
    const wake = (x: number, y: number, r: number, a: number) => {
      const long = speed * w * 0.16;
      if (long < 3 || a <= 0) return;
      g.fillStyle = white(0.3 * a);
      g.beginPath();
      g.moveTo(x + cos * r * 0.8, y + sin * r * 0.8);
      g.lineTo(x - cos * r * 0.8, y - sin * r * 0.8);
      g.lineTo(x - sin * long, y + cos * long);
      g.fill();
    };

    // The seasons
    const event = p < 5 ? seg(p, 4.1, 4.9) : 1 + stop(5);
    const now = Math.min(CUTOFFS.length - 1, Math.floor(event));
    const next = Math.min(CUTOFFS.length - 1, now + 1);
    const lane = (camera.sx * TRACK.w) / SEASONS;
    const fits = lane > 56;
    const upright = seg(p, 3.62, 3.9);
    const gold = seg(p, 3.68, 3.95);
    const hot =
      pointer.current !== null && p > 3.9 && p < 5.05
        ? Math.floor((pointer.current - at(TRACK.x, LINE)[0]) / lane)
        : -1;
    const values = (k: number) => {
      const e = clamp((event - now) * 1.5 - (k / (SEASONS - 1)) * 0.5);
      const t = e * e * (3 - 2 * e);
      return {
        time: mix(CUTOFFS[now].times[k], CUTOFFS[next].times[k], t),
        behind: mix(CUTOFFS[now].behind[k], CUTOFFS[next].behind[k], t),
      };
    };
    const seasonDot = clamp(lane * 0.27, 5, 13);

    // Everyone in the 2026 list, some of whom turn into seasons
    if (p < 3 && !(landed === 1)) {
      const gapped = p < 2 ? mix(0.55, 1, q) : 1;
      const drop = seg(p, 0.12, 0.5);
      const chosen = seg(p, 0.5, 0.85);
      RUNNERS.forEach((runner, i) => {
        const k = BECOMES[i];
        let { x, y } = runner;
        let r = camera.r;
        let fill = i <= CUTOFF ? 1 : 0;
        let a = (1 - landed) * clamp(open * 4);
        let color = "#fff";
        if (p < 2) y = LINE + (y - LINE) * gapped + (1 - q) * 9 * METER;
        const join = seg(p, 2.36 + (i % 9) * 0.012, 2.6 + (i % 9) * 0.012);
        if (k < 0) {
          a *= 1 - join;
          y += join * 14 * METER;
        } else if (join > 0) {
          const { behind } = values(k);
          x = mix(x, seasonX(k), join);
          y = mix(y, LINE + (behind * q + 16 * (1 - q)) * METER, join);
          r = mix(r, seasonDot, join);
          fill = mix(fill, k === CANCELLED ? 0 : 1, join);
        }
        const [wx, wy] = at(x, y);
        if (i === SCRATCHED && p < 2) {
          // Steps out of the lane, and leaves an empty place.
          const [ox, oy] = at(x - drop * TRACK.w * 0.62, y + drop * 40);
          if (drop > 0) {
            g.setLineDash([r * 0.5, r * 0.4]);
            g.strokeStyle = white(drop * (1 - landed));
            g.lineWidth = 2;
            g.beginPath();
            g.arc(wx, wy, r * 0.86, 0, 7);
            g.stroke();
            g.setLineDash([]);
          }
          dot(ox, oy, r, 1, a * (1 - seg(p, 0.3, 0.5)));
          return;
        }
        if (i === REPLACED_BY && p < 2 && chosen > 0) {
          fill = chosen;
          color = GOLD;
        }
        if (bars < 1 || k < 0) wake(wx, wy, r, a * (p < 2 || k >= 0 ? 1 : 0));
        if (p < HANDOVER || k < 0) dot(wx, wy, r, fill, a, color);
        // The one on the line has the line's own color inside, as on the page.
        if (i === CUTOFF && p < 2.5) {
          g.globalAlpha = a * (1 - split);
          g.fillStyle = INK;
          g.beginPath();
          g.arc(wx, wy, r * 0.62, 0, 7);
          g.fill();
          g.globalAlpha = 1;
        }
      });
    }

    // Labels of the first two scenes
    const drawFirst = () => {
      const a =
        clamp(open * 3 - 2) * (1 - seg(hero, 0, 0.3)) * (1 - seg(p, 1.08, 1.3));
      if (a <= 0 || !line) return;
      const [x, y] = at(TRACK.middle, LINE);
      if (wide) {
        const edge = y + (camera.sx * TRACK.w) / 2;
        tag("16th place, 3:53.90", x, edge + 24, a);
        text(small, 650);
        g.textAlign = "center";
        g.textBaseline = "middle";
        const only = a * (1 - seg(p, 0.05, 0.3));
        g.fillStyle = white(only);
        for (const m of [-15, -10, 10])
          g.fillText(
            `${Math.abs(m)} m ${m < 0 ? "behind" : "ahead"}`,
            at(TRACK.middle, LINE - m * METER)[0],
            edge + 25,
          );
      } else
        tag("16th, 3:53.90", w - 12, y - 20, a * (1 - seg(p, 1.05, 1.2)), 1);
      const second = seg(p, 0.55, 0.85) * a;
      if (second > 0) {
        const last = RUNNERS[REPLACED_BY];
        const reach = seg(p, 0.35, 0.8);
        g.setLineDash([12, 8]);
        g.globalAlpha = clamp(reach * 4) * a;
        across(mix(LINE, last.y, reach), GOLD, 4, wide ? 6 : 0);
        g.globalAlpha = 1;
        g.setLineDash([]);
        const [lx, ly] = at(last.x, last.y);
        dot(lx, ly, camera.r, 1, a, GOLD);
        const gone = RUNNERS[SCRATCHED];
        const [sx, sy] = at(gone.x, gone.y);
        if (wide) {
          const edge = y + (camera.sx * TRACK.w) / 2;
          tag(
            "17th got in",
            at(last.x, last.y)[0],
            edge + 24,
            second,
            1,
            small,
            false,
          );
          tag("3rd scratched", sx - camera.r - 8, sy, second, 1);
        } else {
          tag("17th got in", 12, (ly + y) / 2, second, 0, small, false);
          tag("3rd scratched", 12, sy - 14, second, 0);
        }
      }
    };
    drawFirst();

    if (p > 2.5) {
      const sheets = seg(p, 5.04, 5.12);
      const flight = (k: number) => seg(p, 5.06 + k * 0.018, 5.62 + k * 0.018);
      const past = p > 5;
      // Three more seasons come up from behind the rest.
      for (let k = past ? -3 : 0; k < SEASONS; k++) {
        const { time, behind } = values(k < 0 ? 0 : k);
        const meters = behind * q + 16 * (1 - q);
        const [x, y] = at(seasonX(k), LINE + meters * METER);
        const [bx, by] = at(seasonX(k), TAIL);
        const after = k >= JUMP ? gold : 0;
        const fly = past ? flight(Math.max(0, k)) : 0;
        const color = after > 0.5 ? GOLD : "#fff";
        const cancelled = k === CANCELLED;

        if (past && (k < SEASONS - 1 || fly < 1)) {
          // Its lane lifts off and is filed behind the page.
          const lift: Rect = [
            x - lane / 2,
            at(TRACK.x, camera.top)[1],
            lane,
            (camera.end - camera.top) * camera.sy,
          ];
          const to = sheetAt(Math.max(k, -3), front, view);
          const rise = k < 0 ? seg(p, 5.6 - k * 0.04, 5.84 - k * 0.04) : 0;
          const base = sheetAt(0, front, view);
          const rect: Rect =
            k < 0
              ? [to[0], mix(base[1] + 4, to[1], rise), to[2], to[3]]
              : [
                  mix(lift[0], to[0], fly),
                  mix(lift[1], to[1], fly) - Math.sin(fly * Math.PI) * h * 0.06,
                  mix(lift[2], to[2], fly),
                  mix(lift[3], to[3], fly),
                ];
          const a = k < 0 ? clamp(rise * 6) : sheets;
          if (a <= 0) continue;
          const s = to[2] / front[2];
          const age = clamp((SEASONS - 1 - k) / 16);
          const pale = k < 0 ? 1 : seg(fly, 0, 0.7);
          const tone = (from: number, light: number, old: number) =>
            Math.round(mix(from, mix(light, old, age), pale));
          g.globalAlpha = a;
          g.fillStyle = "rgba(60,14,0,.2)";
          g.beginPath();
          g.roundRect(rect[0] - 3, rect[1] - 4, rect[2] + 6, rect[3], 12);
          g.fill();
          g.fillStyle = `rgb(${tone(184, 250, 232)},${tone(74, 247, 178)},${tone(38, 243, 152)})`;
          g.beginPath();
          g.roundRect(...rect, mix(2, 11 * s, fly));
          g.fill();
          const size = Math.max(wide ? 14 : 12, view.font * s);
          const mid = to[1] + (view.step * s) / 2 + 1 + (rect[1] - to[1]);
          const ty = k < 0 ? mid : mix(by + 22, mid, fly);
          const words = k < 0 ? 1 : 0;
          const tx = mix(bx, to[0] + 38 * s, fly);
          // Its dot, year and mark come along.
          const dx = to[0] + 20 * s;
          if (k < 0) dot(dx, mid, 5 * s, 0, a, "#7a2a10");
          else {
            const deep = fly > 0.5 ? "#a63c18" : color;
            dot(
              mix(x, dx, fly),
              mix(y, mid, fly),
              mix(seasonDot, 5.5 * s, fly),
              cancelled ? 0 : 1,
              a,
              deep,
            );
          }
          text(mix(wide ? 16 : 13, size, fly), 750);
          g.textBaseline = "middle";
          g.textAlign = "left";
          g.globalAlpha = a * Math.max(words, clamp(fly * 4 - 1.4));
          g.fillStyle = INK;
          g.fillText(String(FIRST + k), tx, ty);
          g.textAlign = "right";
          text(size, 650);
          g.globalAlpha *= clamp(fly * 4 - 2.6) || words;
          g.fillText(
            k < 0
              ? "standards"
              : `${wide ? "Men’s mile, " : ""}${clockOf(CUTOFFS[0].times[k])}`,
            rect[0] + rect[2] - 16 * s,
            ty,
          );
          g.globalAlpha = 1;
          continue;
        }
        if (past) continue;

        // The streak behind it, which stands up as a bar
        if (bars > 0) {
          const light = g.createLinearGradient(x, y, bx, by);
          const rgb = after > 0.5 ? "255,223,143" : "255,255,255";
          const strong = mix(0.42, after > 0.5 ? 0.85 : 0.42, gold);
          light.addColorStop(0, `rgba(${rgb},${strong * bars})`);
          light.addColorStop(1, `rgba(${rgb},${0.08 * bars})`);
          g.strokeStyle = light;
          g.lineWidth = lane * mix(0.5, 0.72, turn);
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(bx, by);
          g.stroke();
        }
        if (p >= HANDOVER) dot(x, y, seasonDot, cancelled ? 0 : 1, 1, color);

        // Its year, behind it on the track and then under it
        const named = seg(p, 2.75, 2.97);
        const each = wide || k % 2 === 1 || (fits && k === 0);
        if (named > 0 && each) {
          text(small, 700);
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillStyle = white(named);
          const back = mix(26, 20, turn);
          g.fillText(
            wide ? String(FIRST + k) : `’${String(FIRST + k).slice(2)}`,
            bx - sin * back,
            by + cos * back,
          );
        }
        const key = [0, JUMP - 1, JUMP, SEASONS - 1].includes(k);
        // Narrow lanes only have room for four marks, over the lanes beside them.
        const side = fits ? 0 : k === 0 ? -1 : 1;
        const beside = side
          ? Math.min(...[1, 2].map((n) => values(k - side * n).behind))
          : meters;
        const clear = (meters - beside) * METER * camera.sy < 4;
        if (
          upright > 0 &&
          (fits || (key && hot < 0 && (clear || k !== JUMP - 1)))
        ) {
          text(clamp(lane * 0.2, wide ? 14 : 12, 18), 750);
          g.fillStyle = after > 0.5 ? GOLD : "#fff";
          g.globalAlpha = upright;
          g.textBaseline = "alphabetic";
          g.textAlign = side < 0 ? "left" : side ? "right" : "center";
          const top = at(TRACK.x, LINE + Math.min(meters, beside) * METER)[1];
          g.fillText(
            clockOf(time),
            x + (side * lane) / 2,
            (fits ? y : top) - seasonDot - 9,
          );
          g.globalAlpha = 1;
        }
      }

      // The race: how far back 2013 is
      const gap = seg(p, 2.86, 3) * (1 - seg(p, 3.06, 3.2));
      if (gap > 0) {
        const behind = CUTOFFS[0].behind[0];
        const [x0, y0] = at(seasonX(0), LINE + (behind - 1.2) * METER);
        const [x1, y1] = at(seasonX(0), LINE + 0.3 * METER);
        g.strokeStyle = GOLD;
        g.globalAlpha = gap;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(mix(x0, x1, gap), mix(y0, y1, gap));
        g.stroke();
        g.globalAlpha = 1;
        tag("33 m", (x0 + x1) / 2, (y0 + y1) / 2, gap, 0.5, small, false);
      }
      // The clock runs with them.
      const clock = seg(p, 2.5, 2.62) * (1 - seg(p, 3.08, 3.3));
      if (clock > 0) {
        g.globalAlpha = clock;
        const words = clockOf(CUTOFFS[0].times[12] * q);
        if (wide) {
          g.font = `800 ${view.clock}px "Archivo", Gabarito, sans-serif`;
          g.textAlign = "right";
          g.textBaseline = "alphabetic";
          g.fillStyle = "#fff";
          g.fillText(words, w - 96, view.clockY);
        }
        g.globalAlpha = 1;
        if (!wide) tag(words, w - 12, at(TRACK.x, LINE)[1] - 26, clock, 1, 16);
      }
      // Which event it is
      if (upright > 0 && p < 5.1) {
        const e = event - now;
        const name = CUTOFFS[e > 0.5 ? next : now].name;
        const a = upright * (1 - sheets) * clamp(Math.abs(e - 0.5) * 5);
        const [x, y] = at(TRACK.x, camera.top);
        tag(name, x + 14, y + (wide ? 38 : 24), a, 0, wide ? 24 : 15);
      }
      if (hot >= 0 && hot < SEASONS) {
        const { time, behind } = values(hot);
        const [x, y] = at(seasonX(hot), LINE + behind * METER);
        g.strokeStyle = "#fff";
        g.lineWidth = 3;
        g.beginPath();
        g.arc(x, y, seasonDot + 5, 0, 7);
        g.stroke();
        tag(
          fits
            ? clockOf(time)
            : `${clockOf(time)} in ${FIRST + hot}${hot === CANCELLED ? ", no meet" : ""}`,
          x,
          y - seasonDot - (fits ? 16 : 26),
          1,
          0.5,
          fits ? clamp(lane * 0.2, 14, 18) : 15,
        );
      }
    }

    // The page: the race's own drawing is where the camera already is.
    const { style } = page.current!;
    const [px, py, pw, ph] = view.page;
    const back = p > 5;
    const lean = p < 2 ? seg(p, 1.76, 2) : 1 - seg(p, 2, 2.2);
    const a = back ? seg(p, 5.42, 5.5) : p > 1.2 && p < 2.7 ? shown : 0;
    style.visibility = a > 0 ? "visible" : "hidden";
    style.opacity = String(a);
    style.width = `${pw}px`;
    style.height = `${ph}px`;
    page.current!.parentElement!.style.zIndex = back ? "2" : "0";
    if (a <= 0) return;
    if (back) {
      const fly = out(p, 5.42, 5.92);
      const [fx, fy, fw] = front;
      const s = mix(0.16, 1, fly) * (fw / pw);
      const [x0] = at(seasonX(SEASONS - 1), LINE);
      style.transform = `translate(${mix(x0 - lane / 2, fx, fly)}px, ${mix(h * 0.5, fy, fly)}px) scale(${s})`;
      return;
    }
    const f = view.scale;
    const { sx, sy, cx, cy } = camera;
    const ox = view.crop - TRACK.middle;
    const oy = -view.bar / f - LINE;
    const flat = [
      (cos * sx) / f,
      (sin * sx) / f,
      (-sin * sy) / f,
      (cos * sy) / f,
      cx + cos * sx * ox - sin * sy * oy,
      cy + sin * sx * ox + cos * sy * oy,
    ];
    const mx = px + pw / 2;
    const my = py + ph / 2;
    style.transform = lean
      ? `translate(${mx}px, ${my}px) perspective(1500px) rotateY(${lean * (wide ? -9 : -5)}deg) rotateX(${lean * 4}deg) translate(${-mx}px, ${-my}px) matrix(${flat.join()})`
      : `matrix(${flat.join()})`;
    return hero > 0 && !still();
  });
  const point = (x: number | null) => {
    pointer.current = x;
    canvas.current!.dispatchEvent(new Event("film-wake", { bubbles: true }));
  };
  return (
    <>
      <div className="f-set" aria-hidden="true">
        <div ref={page} className="f-shot">
          <Browser url="pierceseigne.com">
            <img
              src="/projects/tfrrs-mile-table.webp"
              alt=""
              width={SHOT.w}
              height={SHOT.h}
            />
          </Browser>
        </div>
      </div>
      <canvas
        ref={canvas}
        className="f-canvas"
        role="img"
        aria-label="The 50 fastest men’s milers of 2026 drawn as dots in one race, with the line at 16th place. Later the cutoff of every season from 2013 to 2026 runs the same race, and the race turns into a chart of the cutoffs: 3:57.78 in 2021, 3:55.89 in 2022 and 3:53.90 in 2026 for the men’s mile."
        onPointerMove={(event) =>
          byMouse(event) &&
          point(
            event.clientX - event.currentTarget.getBoundingClientRect().left,
          )
        }
        onPointerLeave={() => point(null)}
      />
    </>
  );
}
