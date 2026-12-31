// One syllabus, followed word by word. It is read on paper, loses its layout, is sorted
// into fields, and the same words land in the app, in a week and on the grading scale.
import { useEffect, useRef, type RefObject } from "react";
import { clamp, mix, out, seg, useDraw, type Draw } from "./engine";
import { DRAWINGS, PAPER, drawPaper } from "./SyllabusFilmPapers";
import {
  BAR,
  EM,
  CALENDAR,
  GRADING,
  LISTED,
  ONPAPER,
  OVERVIEW,
  PAPER_FONT,
  PLAIN,
  SCORE,
  TEXT_FONT,
  WEEK,
  layoutOf,
  type Layout,
  type Spot,
} from "./SyllabusFilmLayout";
import { EARNED, FINAL, SCALE, SO_FAR } from "./SyllabusFilmText";
import "./syllabus.css";

const DEPTH = 1500;
const MARKER = "#ffe04d";
const DARK = "#17171a";
/** The pile. Across, down, depth, size, and how it leans on each axis. */
const PILE = [
  [0.96, 0.17, -330, 0.9, 24, -20, 13],
  [0.46, 0.13, -420, 0.7, 28, -4, -24],
  [1.02, 0.78, -90, 0.86, 18, -20, -9],
  [0.71, 0.16, -240, 0.78, 30, -12, -7],
  [0.505, 0.93, -160, 0.62, 22, 2, 17],
  [1.2, 0.45, -380, 0.9, 16, -26, 4],
];
/** On the summary the same papers stand in a row, one behind the other. */
const rowOf = (i: number, wide: boolean) => {
  // The later ones are drawn over the others, so the first one is the farthest.
  const back = PILE.length - i;
  const size = 1 - back * 0.05;
  return wide
    ? [0.59 + back * 0.045, 0.53 - back * 0.012, 0, 0.74 * size, 4, -30, 0]
    : [0.4 + back * 0.055, 0.77 - back * 0.006, 0, 0.44 * size, 4, -30, 0];
};
const PILE_PHONE = [
  [1.02, 0.5, -420, 0.62, 26, -14, 16],
  [0.02, 0.52, -330, 0.6, 30, 10, -18],
  [1.04, 0.95, -160, 0.55, 20, -12, -12],
  [0.55, 0.42, -520, 0.6, 34, -6, 5],
  [-0.02, 0.95, -120, 0.52, 22, 10, 14],
  [1.2, 0.7, -260, 0.6, 16, -20, -6],
];
/** The app's first page in parts: left, top, right and bottom, as shares, and depth. */
const PARTS = {
  wide: [
    [0, 0, 0.222, 1, 260],
    [0.222, 0, 1, 0.255, 420],
    [0.222, 0.255, 1, 0.565, 620],
    [0.222, 0.565, 0.609, 1, 820],
    [0.609, 0.565, 1, 1, 1000],
  ],
  phone: [
    [0, 0, 1, 0.236, 200],
    [0, 0.236, 1, 0.597, 360],
    [0, 0.597, 0.5, 1, 520],
    [0.5, 0.597, 1, 1, 640],
  ],
};
/** Phrases that show on the app's pages once their words have landed there. */
const HEADER = ["code", "title", "school", "term"];
const MARKS = [
  ...HEADER,
  ...["credits", "hours", "scheme", "calTab", "gradeTab"],
  ...["s0", "s1", "s2", "s3"],
  ...["g0", "g1", "g2", "g3", "g4", "g5", "g6"],
];
/** The phrases in the rows of a tab of their own */
const ROWS = /^[sg]\d$/;

/** Where the next grade up starts. */
const topOf = (from: number) =>
  SCALE[SCALE.findIndex(([, low]) => low === from) - 1]?.[1] ?? 101;
const hash = (i: number) => {
  const x = Math.sin(i * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
const pose = (
  [x, y, z]: number[],
  [rx, ry, rz]: number[],
  scale: number,
  w: number,
  h: number,
) =>
  new DOMMatrix()
    .translate(x, y, z)
    .rotate(0, 0, rz)
    .rotate(rx, 0, 0)
    .rotate(0, ry, 0)
    .scale(scale)
    .translate(-w / 2, -h / 2);
/** What a spot looks like on screen: a transform for the text, then one for its box. */
const project = (
  spot: Spot,
  plane: DOMMatrix | null,
  w: number,
  h: number,
  to: Float64Array,
) => {
  if (!plane) {
    to.set([spot.sx, 0, 0, spot.sy, spot.x, spot.y]);
    to.set([spot.bw, 0, 0, spot.bh, spot.bx, spot.by], 6);
    return;
  }
  const { m11, m12, m13, m21, m22, m23, m41, m42, m43 } = plane;
  for (let k = 0; k < 12; k += 6) {
    const x = k ? spot.bx : spot.x;
    const y = k ? spot.by : spot.y;
    const sx = k ? spot.bw : spot.sx;
    const sy = k ? spot.bh : spot.sy;
    const px = m11 * x + m21 * y + m41 - w / 2;
    const py = m12 * x + m22 * y + m42 - h / 2;
    const near = DEPTH / (DEPTH - (m13 * x + m23 * y + m43));
    const dx = (near * near * m13) / DEPTH;
    const dy = (near * near * m23) / DEPTH;
    to[k] = (m11 * near + px * dx) * sx;
    to[k + 1] = (m12 * near + py * dx) * sx;
    to[k + 2] = (m21 * near + px * dy) * sy;
    to[k + 3] = (m22 * near + py * dy) * sy;
    to[k + 4] = w / 2 + px * near;
    to[k + 5] = h / 2 + py * near;
  }
};
const setStyle = (element: Element, matrix: DOMMatrix, opacity = 1) => {
  const { style } = element as HTMLElement;
  style.transform = matrix.toString();
  style.opacity = String(opacity);
  style.visibility = opacity < 0.005 ? "hidden" : "visible";
};

export default function SyllabusFilm({
  draws,
}: {
  draws: RefObject<Set<Draw>>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pile = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const app = useRef<HTMLDivElement>(null);
  const layout = useRef<Layout | null>(null);
  const from = useRef(new Float64Array(12));
  const to = useRef(new Float64Array(12));

  useEffect(() => {
    [...pile.current!.children].forEach((child, i) =>
      drawPaper(child as HTMLCanvasElement, i),
    );
    // The words are measured, so they have to be measured again in the right font.
    const node = canvas.current!;
    document.fonts.load(`600 ${EM}px Gabarito`).then(() => {
      layout.current = null;
      node.dispatchEvent(new Event("film-wake", { bubbles: true }));
    });
  }, []);

  useDraw(draws, ({ p, stop, w, h, open, hero }) => {
    const element = canvas.current!;
    if (!w) return;
    const g = element.getContext("2d")!;
    const dpr = Math.min(2, devicePixelRatio);
    const resized = layout.current?.w !== w || layout.current.h !== h;
    if (resized) {
      layout.current = layoutOf(g, w, h);
      element.width = Math.round(w * dpr);
      element.height = Math.round(h * dpr);
    }
    const all = layout.current!;
    const { wide, area, score } = all;
    if (resized) {
      dressApp(app.current!, all);
      paper.current!.style.width = `${all.paper.w}px`;
      paper.current!.style.height = `${all.paper.h}px`;
    }

    // How far each change has come
    const turns = [
      clamp(p - 1),
      stop(2),
      clamp(p - 2),
      clamp(p - 3),
      stop(4),
      clamp((p - 4) / 0.5),
      clamp((p - 4.45) / 0.55),
    ];
    const reading = clamp((p - 0.62) / 0.38) * 0.5 + stop(1) * 0.5;

    // The paper: tilted in the pile, then flat and close, then falling away
    const face = seg(p, 0.05, 0.75);
    const size = Math.min(1.12, area.w / all.paper.w);
    const long = all.paper.h * size;
    const start = area.y + (wide ? 44 : 10) + long / 2;
    const finish = Math.min(start, h - (wide ? 44 : 20) - long / 2);
    const enter = out(open, 0.1, 0.9);
    const rowTall = (wide ? Math.min(h, w * 0.6) * 0.74 : h * 0.44) * 1;
    const held = pose(
      [
        mix(
          mix(wide ? w * 0.745 : w * 0.52, w * (wide ? 0.575 : 0.38), hero),
          area.x + area.w / 2,
          face,
        ),
        mix(mix(wide ? h * 0.98 : h * 1.02, h * (wide ? 0.53 : 0.77), hero), mix(start, finish, seg(stop(1), 0, 1)), face) + (1 - enter) * h * 0.9, // prettier-ignore
        mix(wide ? mix(60, 0, hero) : 0, 0, face),
      ],
      [
        mix(mix(26, 4, hero), 0, face) + (1 - enter) * 30,
        mix(mix(-15, -30, hero), wide ? -5 : 0, face),
        mix(-7 * (1 - hero), 0, face),
      ],
      mix(
        mix(size * (wide ? 0.86 : 0.8), rowTall / all.paper.h, hero),
        size,
        face,
      ),
      all.paper.w,
      all.paper.h,
    );
    const drop = seg(turns[0], 0.14, 0.78);
    const falling = drop
      ? pose(
          [area.x + area.w / 2, finish + drop * h * 1.25, -drop * 1000],
          [-drop * 62, mix(wide ? -5 : 0, 14, drop), drop * 9],
          size,
          all.paper.w,
          all.paper.h,
        )
      : held;
    setStyle(paper.current!, falling, 1 - seg(turns[0], 0.6, 0.8));
    const away = seg(p, 0, 0.7);
    // On a squarer window the papers keep off the words.
    const narrow = wide ? Math.max(0, 1.74 - w / h) : 0;
    [...pile.current!.children].forEach((child, i) => {
      const row = rowOf(i, wide);
      const [x, y, z, part, rx, ry, rz] = (wide ? PILE : PILE_PHONE)[i].map(
        (n, k) => mix(n, row[k], hero),
      );
      const come = out(open, i * 0.07, 0.6 + i * 0.07);
      const side = x > 0.7 ? 1 : -1;
      const tall = (wide ? Math.min(h, w * 0.6) : h * 0.85) * part;
      setStyle(
        child,
        pose(
          [
            (x + narrow * (x < 0.6 ? 0.34 : 0) * (1 - hero)) * w +
              (away * side + (1 - come) * 0.4) * w * 0.7,
            y * h + (away * (y > 0.5 ? 1 : -1) + (1 - come)) * h * 0.9,
            z + away * 500,
          ],
          [rx + (1 - come) * 40, ry, rz + (away * 30 + (1 - come) * 24) * side],
          tall / PAPER[1],
          PAPER[0],
          PAPER[1],
        ),
        come > 0 && away < 1 ? 1 : 0,
      );
    });

    // The browser comes up in the third change, leaves for the week and comes back
    const up =
      seg(turns[2], 0.02, 0.56) -
      seg(turns[4], 0.1, 0.75) +
      seg(turns[5], 0.1, 0.8) -
      seg(turns[6], 0.15, 0.8);
    const lean = 1 - up;
    const back = turns[4] > 0;
    const stage = pose(
      [
        all.app.x,
        all.app.y + lean * h * (back ? 0.75 : 0.5),
        -lean * (back ? 900 : 500),
      ],
      [lean * (back ? 50 : 38) + (wide ? 2 : 0), wide ? mix(-7, -20, lean) : 0, 0], // prettier-ignore
      all.app.scale,
      all.app.w,
      all.app.h,
    );
    setStyle(app.current!, stage, clamp(up * 4));
    const [frame, parts, pages, covers, marks] = app.current!.children;
    (frame as HTMLElement).style.opacity = String(clamp(up * 4));
    [...parts.children].forEach((child, i) => {
      const t = seg(turns[2], 0.04 + i * 0.06, 0.4 + i * 0.06);
      const { style } = child as HTMLElement;
      const deep = PARTS[wide ? "wide" : "phone"][i]?.[4] ?? 0;
      style.transform = `translate3d(0, ${(1 - t) * 160}px, ${(1 - t) * deep}px)`;
      style.opacity = String(clamp(t * 1.6));
    });
    const turned = seg(turns[3], 0.06, 0.24);
    (pages.children[0] as HTMLElement).style.opacity = String(turned);
    (pages.children[1] as HTMLElement).style.opacity = turns[5] > 0 ? "1" : "0";

    // Words
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    if (turns[1] > 0) drawList(g, all, turns[1], turns[2]);
    if (turns[4] > 0) drawWeek(g, all, turns[4], turns[5]);
    // The grade that is wanted, sliding from an A to an AB to a B
    const wanted = mix(
      mix(SCALE[0][1], SCALE[1][1], clamp(stop(5))),
      SCALE[2][1],
      clamp(stop(5) - 1),
    );
    if (turns[6] > 0) drawScore(g, all, wanted, turns[6]);

    const a = from.current;
    const b = to.current;
    let font = "";
    let ox = 0;
    let oy = 0;
    const planeOf = (step: number, spot: Spot) =>
      step === ONPAPER ? held : spot.box === 0 ? stage : null;
    const { items, phrases } = all;
    const edges = [0, 1].map((down) =>
      [0, 1].map((side) => {
        const at = { bx: 0, by: 0, bw: 1, bh: 1, sx: 1, sy: 1 } as Spot;
        at.x = side * all.paper.w;
        at.y = down * all.paper.h;
        project(at, falling, w, h, a);
        return [a[4], a[5]];
      }),
    );
    const over = (x: number, y: number) => {
      if (drop > 0.9) return false;
      const [[tl, tr], [bl, br]] = edges;
      const t = (y - (tl[1] + tr[1]) / 2) / (bl[1] - tl[1]);
      return t > 0 && t < 1.02 && x > mix(tl[0], bl[0], t) - 6 && x < mix(tr[0], br[0], t); // prettier-ignore
    };
    const landed: Record<string, number> = {};
    const onTab: Record<string, number> = {};
    // Plain words, then the highlighter, then the words on it
    for (const pass of [0, 1, 2]) {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (!item.key !== (pass === 0)) continue;
        // Words of a phrase move together.
        const loose = hash(item.key ? item.order * 99 + 1 : i);
        const last = item.key ? item.spots.length - 1 : LISTED;
        let step = 0;
        while (step < last && turns[step] >= 1) step++;
        const raw = step < 7 ? turns[step] : 0;
        const wait =
          step === 0
            ? item.down * 0.36 + loose * 0.06
            : (item.key ? item.order : hash(i) * 0.6) * 0.42;
        // The page is in place before its words land on it.
        const late = step === LISTED ? 0.2 : 0;
        const t = seg(raw, wait * (1 - late * 2) + late, wait * 0.8 + 0.58);
        const here = item.spots[Math.min(step, item.spots.length - 1)];
        const next = item.spots[step + 1];
        let alpha = 1;
        if (!item.key) {
          if (step >= LISTED) continue;
          if (step === ONPAPER && item.mark) alpha = seg(turns[0], 0.6, 0.95);
          if (step === PLAIN) alpha = 1 - clamp(t * 1.5);
        } else {
          const inApp = here.box === 0;
          const toApp = next && next.box === 0;
          if (step === last)
            alpha = inApp ? 0 : step === WEEK ? 1 - seg(turns[5], 0, 0.45) : 1;
          else if (inApp && toApp) alpha = next.x === here.x ? 0 : 1;
          if (inApp && alpha && next) alpha = Math.min(alpha, clamp(t * 9));
          if (toApp && alpha) alpha = Math.min(alpha, 1 - clamp((t - 0.88) / 0.12)); // prettier-ignore
          // How much of the phrase the page shows, on its first page and its own tab
          const own = item.key[0] === "g" ? GRADING : CALENDAR;
          const arrived = clamp((t - 0.88) / 0.12);
          landed[item.key] = step > LISTED ? 1 : step === LISTED ? arrived : 0;
          onTab[item.key] = step === own - 1 ? arrived : step === own ? 1 - clamp(t * 9) : 0; // prettier-ignore
        }
        // The plain text is longer than the window, so it fades out at the bottom.
        if (step === PLAIN) alpha *= mix(clamp((h - 16 - here.y) / 60), 1, t);
        else if (step === ONPAPER && next && t > 0)
          alpha *= mix(1, clamp((h - 16 - next.y) / 60), t);
        if (alpha <= 0.01) continue;
        project(here, planeOf(step, here), w, h, a);
        if (next && t > 0) {
          project(next, planeOf(step + 1, next), w, h, b);
          for (let k = 0; k < 12; k++) a[k] += (b[k] - a[k]) * t;
          // They come toward you on the way.
          const lift = Math.sin(t * Math.PI);
          if (step === 0 || step === LISTED || step > 3) {
            const grow = 1 + lift * (step ? 0.12 : 0.2 + loose * 0.5);
            // A phrase grows as one, from its first word.
            if (!item.key || !item.at || a[4] < ox) [ox, oy] = [a[4], a[5]];
            for (const k of [0, 1, 2, 3]) a[k] *= grow;
            for (const k of [6, 7, 8, 9]) a[k] *= grow;
            const side = step ? 0 : (hash(loose * 9) - 0.5) * 150 * lift;
            const rise = step
              ? -24 * lift
              : (hash(loose * 5) - 0.7) * 150 * lift;
            a[4] = ox + (a[4] - ox) * grow + side;
            a[5] = oy + (a[5] - oy) * grow + rise;
            a[10] = ox + (a[10] - ox) * grow + side;
            a[11] = oy + (a[11] - oy) * grow + rise;
          }
        }
        if (step === PLAIN && !item.key) a[5] += t * t * h * 0.3;
        if (a[4] > w + 40 || a[5] < -60 || a[11] > h + 60) continue;

        // On the scale, only the wanted grade stays lit.
        const scored = next?.box && step + 1 === SCORE ? t : step === SCORE ? 1 : 0; // prettier-ignore
        const letter = item.key?.[0] === "g";
        const chosen = letter
          ? Math.min(clamp(1 + (wanted - item.tint) * 2), clamp((topOf(item.tint) - wanted) * 2)) // prettier-ignore
          : item.key === "w4"
            ? 1
            : 0;
        if (pass === 1) {
          const lit =
            step === ONPAPER
              ? clamp((reading - item.down * 0.96) * (wide ? 26 : 40))
              : 1;
          if (!lit) continue;
          const across = Math.hypot(a[6], a[7]) || 1;
          const down = Math.hypot(a[8], a[9]) || 1;
          let long = across * lit;
          if (item.key === "w4" && scored)
            long = mix(long, (wanted - EARNED) * score.across - 3, scored);
          g.setTransform((dpr * a[6]) / across, (dpr * a[7]) / across, (dpr * a[8]) / down, (dpr * a[9]) / down, dpr * a[10], dpr * a[11]); // prettier-ignore
          g.beginPath();
          g.roundRect(0, 0, Math.max(0, long), down, next ? mix(here.r, next.r, t) : here.r); // prettier-ignore
          if (scored && chosen < 1) {
            g.globalAlpha = alpha * (1 - scored * (1 - chosen));
            g.fillStyle = MARKER;
            if (g.globalAlpha > 0.01) g.fill();
            g.globalAlpha = alpha * scored * (1 - chosen);
            g.fillStyle = letter ? "#12776f" : "#a5e5d8";
            g.fill();
          } else {
            g.globalAlpha = alpha;
            g.fillStyle = MARKER;
            g.fill();
          }
          continue;
        }
        const seen = next ? mix(here.text || +(here.box === 0), next.text || +(next.box === 0), t) : here.text; // prettier-ignore
        alpha *= item.mark ? 1 : seen;
        if (item.key === "w4" && scored) {
          const room = (wanted - EARNED) * score.across;
          if (room < (wide ? 60 : 38)) continue;
        }
        if (alpha <= 0.01) continue;
        g.setTransform(dpr * a[0], dpr * a[1], dpr * a[2], dpr * a[3], dpr * a[4], dpr * a[5]); // prettier-ignore
        const written = step === ONPAPER && t < 0.45;
        const wants = written
          ? `${item.bold ? 700 : 400} ${EM}px ${PAPER_FONT}`
          : `${item.key || item.bold || item.mark ? 600 : 450} ${EM}px ${TEXT_FONT}`;
        if (font !== wants) g.font = font = wants;
        g.globalAlpha = alpha;
        const tick = letter && item.at === 1;
        if (item.key)
          g.fillStyle =
            (scored > 0.5 && letter && (tick || chosen < 0.5)) ||
            (item.text === "March" && step + t > WEEK - 0.5)
              ? "#fff"
              : DARK;
        // Ink is dark for as long as the paper is behind it.
        else if (!item.mark && step === ONPAPER && over(a[4], a[5]))
          g.fillStyle = "#242428";
        else g.fillStyle = item.mark ? "#9fe6d6" : "#fff";
        g.fillText(item.text, 0, 0);
      }
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (turns[4] > 0.8 && turns[5] < 0.4) {
      g.globalAlpha = seg(turns[4], 0.86, 1) * (1 - seg(turns[5], 0, 0.35));
      g.fillStyle = DARK;
      g.font = `450 ${wide ? 16 : 12}px ${TEXT_FONT}`;
      for (let i = 0; i < 4; i++) {
        const { bx, by } = phrases.get(`s${i}`)![1].spots[WEEK];
        g.fillText(
          "Lecture",
          bx + (wide ? 12 : 6),
          by + (all.week.stack ? (wide ? 80 : 64) : 52),
        );
      }
    }
    if (!wide && turns[6] > 0) drawNarrow(g, score, seg(turns[6], 0.6, 1));
    g.globalAlpha = 1;
    if (reading > 0 && turns[0] < 0.2)
      drawBeam(g, all, held, reading, dpr, clamp(1 - turns[0] * 6));

    // The words that have landed are now the page's own, with the highlighter over them
    const partOf = (key: string) => (HEADER.includes(key) ? 1 : 2) - +!wide;
    for (const child of [...covers.children, ...marks.children]) {
      const { style, dataset } = child as HTMLElement;
      const { key = "", cover } = dataset;
      let opacity: number;
      if (ROWS.test(key)) {
        const step = key[0] === "g" ? 5 : 3;
        const there = step === 5 ? +(turns[5] > 0) : turns[5] > 0 ? 0 : turned;
        // Once a phrase leaves, the page keeps its own copy.
        const left = turns[step + 1] > 0;
        opacity = there * (cover ? (left ? 0 : 1 - onTab[key]) : onTab[key]);
      } else if (key === "calTab")
        opacity = landed.mid * (1 - seg(turns[3], 0.1, 0.4));
      else if (key === "gradeTab")
        opacity = landed.w4 * (1 - clamp(turns[5] * 3));
      else {
        opacity = cover ? 1 - landed[key] : landed[key];
        if (!HEADER.includes(key)) opacity *= 1 - turned;
        if (cover) {
          const part = (parts.children[partOf(key)] as HTMLElement).style;
          style.transform = part.transform;
          opacity = Math.min(opacity, +part.opacity);
        }
      }
      style.opacity = String(opacity);
    }
  });
  return (
    <div
      className="f-set sy-set"
      role="img"
      aria-label="A pile of syllabuses that all look different. The CS571 syllabus is read line by line, turned into plain text and sorted into fields. The same words then land in the Syllabus Analyzer app, in a week with lectures on Tuesday and Thursday, and on a grading scale from F to A."
    >
      <div ref={pile}>
        {DRAWINGS.map((_, i) => (
          <canvas key={i} className="sy-paper" />
        ))}
      </div>
      <div ref={paper} className="sy-paper" />
      <div ref={app} className="sy-app">
        <div className="sy-frame">
          <div className="f-bar">
            <i />
            <i />
            <i />
            <span>Syllabus Analyzer</span>
          </div>
        </div>
        <div className="sy-parts">
          {PARTS.wide.map((_, i) => (
            <div key={i} />
          ))}
        </div>
        <div className="sy-pages">
          <div />
          <div />
        </div>
        {["1", undefined].map((cover) => (
          <div key={cover ?? "0"} className={cover ? "sy-covers" : "sy-marks"}>
            {MARKS.flatMap((key) =>
              Array.from({ length: key === "hours" ? 10 : 4 }, (_, i) => (
                <i
                  key={key + i}
                  data-key={key}
                  data-at={i}
                  data-cover={cover}
                />
              )),
            )}
          </div>
        ))}
      </div>
      <canvas ref={canvas} className="f-canvas" />
    </div>
  );
}

/** Sizes the browser and cuts its first page into parts. */
function dressApp(app: HTMLElement, { wide, app: { w, h }, items }: Layout) {
  const size = wide ? "wide" : "phone";
  const [frame, parts, pages, covers, marks] = [...app.children] as HTMLElement[]; // prettier-ignore
  app.style.width = frame.style.width = `${w}px`;
  app.style.height = frame.style.height = `${h}px`;
  const tall = h - BAR;
  const image = (name: string) =>
    `url(/projects/syllabus/${size}-${name}.webp)`;
  [...parts.children].forEach((child, i) => {
    const { style } = child as HTMLElement;
    const part = PARTS[size][i];
    style.display = part ? "" : "none";
    if (!part) return;
    const [x0, y0, x1, y1] = part;
    style.left = `${x0 * w}px`;
    style.top = `${y0 * tall + BAR}px`;
    style.width = `${(x1 - x0) * w + 0.5}px`;
    style.height = `${(y1 - y0) * tall + 0.5}px`;
    style.backgroundImage = image("overview");
    style.backgroundSize = `${w}px ${tall}px`;
    style.backgroundPosition = `${-x0 * w}px ${-y0 * tall}px`;
  });
  ["calendar", "grading"].forEach((name, i) => {
    (pages.children[i] as HTMLElement).style.backgroundImage = image(name);
  });
  const find = (key: string, at: number, step: number) =>
    items.find((item) => item.key === key && item.at === at)?.spots[step];
  for (const child of [...covers.children, ...marks.children]) {
    const { style, dataset } = child as HTMLElement;
    const { key = "", at } = dataset;
    const tab = key === "calTab" ? "mid" : key === "gradeTab" ? "w4" : "";
    const row = ROWS.test(key);
    const spot = tab
      ? +at! === 0
        ? find(tab, 0, OVERVIEW)
        : undefined
      : find(key, +at!, row ? (key[0] === "g" ? GRADING : CALENDAR) : OVERVIEW);
    style.display = spot && !(tab && dataset.cover) ? "" : "none";
    // The app sets its letters on light blue.
    if (key[0] === "g" && row && dataset.cover && at === "0")
      style.background = "#e5edff";
    if (!spot) continue;
    style.left = `${spot.bx}px`;
    style.top = `${spot.by}px`;
    style.width = `${spot.bw}px`;
    style.height = `${spot.bh}px`;
  }
}

/** The light that reads the page, laid on the paper so that it tilts with it. */
function drawBeam(
  g: CanvasRenderingContext2D,
  { paper, w, h }: Layout,
  plane: DOMMatrix,
  reading: number,
  dpr: number,
  alpha: number,
) {
  const y = reading * paper.h * 1.04;
  const spot = { x: -14, y, sx: 1, sy: 1, bx: 0, by: 0, bw: 1, bh: 1 } as Spot;
  const at = new Float64Array(12);
  project(spot, plane, w, h, at);
  g.setTransform(dpr * at[0], dpr * at[1], dpr * at[2], dpr * at[3], dpr * at[4], dpr * at[5]); // prettier-ignore
  g.globalAlpha = alpha * clamp(reading * 20) * (1 - seg(reading, 0.93, 1));
  const glow = g.createLinearGradient(0, -150, 0, 0);
  glow.addColorStop(0, "#1fae9a00");
  glow.addColorStop(1, "#1fae9a66");
  g.fillStyle = glow;
  g.fillRect(14, -150, paper.w, 150);
  g.fillStyle = "#0fbfa6";
  g.shadowColor = "#3dfbe0";
  g.shadowBlur = 26 * dpr;
  g.beginPath();
  g.roundRect(0, -3, paper.w + 28, 6, 3);
  g.fill();
  g.shadowBlur = 0;
  g.globalAlpha = 1;
}

function drawList(
  g: CanvasRenderingContext2D,
  { area, rows, lines, listSize, wide }: Layout,
  t: number,
  gone: number,
) {
  g.textAlign = "left";
  g.font = `650 ${Math.max(listSize, wide ? 14 : 12)}px ${TEXT_FONT}`;
  rows.forEach(({ name, y }, i) => {
    const a = seg(t, 0.1 + i * 0.05, 0.4 + i * 0.05) * (1 - seg(gone, 0, 0.35));
    g.globalAlpha = a;
    g.fillStyle = "#9fe6d6";
    g.fillText(name, area.x, y);
    g.globalAlpha = a * 0.22;
    g.fillStyle = "#fff";
    if (i) g.fillRect(area.x, lines[i] - listSize * 0.2, area.w * a, 1);
  });
  g.globalAlpha = 1;
}

/** Monday to Friday of the week the midterm was in. */
function drawWeek(
  g: CanvasRenderingContext2D,
  { week, grid, wide, h }: Layout,
  t: number,
  gone: number,
) {
  const a = 1 - seg(gone, 0, 0.5);
  const { col, row, right, slim } = week;
  const bottom = h - (wide ? 30 : 6);
  const names = wide ? ["Monday", "", "Wednesday", "", "Friday"] : ["Mon", "", "Wed", "", "Fri"]; // prettier-ignore
  const dates = ["9", "10", "11", "", "13"];
  for (let i = 0; i < 5; i++) {
    const s = seg(t, 0.15 + i * 0.07, 0.6 + i * 0.07);
    const x = week.x + i * col;
    g.globalAlpha = a * s;
    g.fillStyle = "#0a4c49";
    g.beginPath();
    const top = week.y + week.head - 4;
    g.roundRect(x + 2, top + (1 - s) * 90, col - 4, bottom - top, wide ? 14 : 8); // prettier-ignore
    g.fill();
    g.textAlign = "center";
    g.fillStyle = "#fff";
    g.font = `600 ${wide ? Math.min(20, col / 6.4) : 12}px ${TEXT_FONT}`;
    g.fillText(names[i], x + col / 2, week.y + (wide ? 26 : 16));
    g.font = `600 ${wide ? 30 : 19}px ${TEXT_FONT}`;
    g.fillText(dates[i], x + col / 2, week.y + (wide ? 62 : 40));
  }
  const s = a * seg(t, 0.3, 0.8);
  g.font = `500 ${wide ? 16 : 12}px ${TEXT_FONT}`;
  g.textAlign = "left";
  for (let i = 0; i < 4; i++) {
    const y = grid + i * row;
    g.globalAlpha = s * 0.2;
    g.fillStyle = "#fff";
    g.fillRect(week.x, y - 1, right - week.x, 1);
    g.globalAlpha = s;
    g.fillText(`${i ? (i === 1 ? "09" : i + 8) : "08"}:00`, slim, y + 5);
  }
  g.globalAlpha = 1;
}

/** On a phone two parts of the bar are too narrow for their names, so they go up the side. */
function drawNarrow(
  g: CanvasRenderingContext2D,
  score: Layout["score"],
  a: number,
) {
  g.globalAlpha = a;
  g.fillStyle = DARK;
  g.font = `600 12px ${TEXT_FONT}`;
  for (const [name, before] of [
    ["In-Class Activities", 54],
    ["Web Project", 64],
  ] as const) {
    const short = g.measureText(name).width > score.barH - 14;
    g.save();
    g.translate(score.x((before + 5) * SO_FAR) + 4, score.bar + score.barH - 8);
    g.rotate(-Math.PI / 2);
    g.fillText(short ? "Activities" : name, 0, 0);
    g.restore();
  }
}

/** The bar's empty track, the wanted grade and the score it takes. */
function drawScore(
  g: CanvasRenderingContext2D,
  { score, wide, w }: Layout,
  wanted: number,
  t: number,
) {
  const a = seg(t, 0.6, 1);
  const { x, across } = score;
  g.globalAlpha = a;
  g.fillStyle = "#0a4c49";
  g.beginPath();
  g.roundRect(x(0) + 1.5, score.bar, 100 * across - 3, score.barH, wide ? 9 : 4); // prettier-ignore
  g.fill();
  // The line drops from the number through the grade to the end of the bar.
  const at = x(wanted);
  g.fillStyle = "#fff";
  const top = score.number + 14;
  g.fillRect(at - 1.5, top, 3, (score.bar + score.barH - top) * a);

  const need = Math.round(((wanted - EARNED) / FINAL) * 100);
  // The grade that score gets, also between two stops
  const [grade] = SCALE.find(([, from]) => wanted >= from - 0.01)!;
  g.textAlign = "right";
  g.font = `800 ${score.big}px ${TEXT_FONT}`;
  g.fillStyle = MARKER;
  const right = Math.min(at + (wide ? 4 : 8), w - 20);
  g.fillText(`${need}%`, right, score.number);
  const wideNumber = mix(
    g.measureText("76%").width,
    g.measureText("100%").width,
    clamp((need - 94) / 6),
  );
  g.fillStyle = "#fff";
  g.font = `600 ${wide ? 24 : 16}px ${TEXT_FONT}`;
  const lead = wide ? 30 : 20;
  const side = right - wideNumber - (wide ? 26 : 14);
  g.fillText(
    `You get ${/^[AF]/.test(grade) ? "an" : "a"} ${grade}`,
    side,
    score.number - lead,
  );
  g.fillText("if the final is", side, score.number);
  g.textAlign = "left";
  g.globalAlpha = 1;
}
