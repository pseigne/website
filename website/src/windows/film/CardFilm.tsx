// This year's card comes apart, back to the sketch it started from. Every version after it
// joins a trail with arrows (trail.ts), up to the card that launched. That one morphs into
// version 2, whose tiles fly out to a wall of every design. One tile from the wall resizes as you scroll, the rest join it, they all change
// theme, and then they morph into the finished 2026 card.
import { useRef, useState, type CSSProperties, type RefObject } from "react";
import { Pause, Play } from "lucide-react";
import {
  clamp,
  mix,
  place,
  roomUnder,
  seg,
  still,
  useDraw,
  type Draw,
} from "./engine";
import { BENTO, CELLS, FROM_CARD, SIZES, WALL, type Spot } from "./tiles";
import { HOPS, TRAIL, drawTrail, layTrail, type Rect } from "./trail";

const AT = "/projects/coder-cards/";
const CARDS = "/images/coder-cards/";
const W = 1200;
type Box = [left: number, top: number, width: number, height: number];
type Card = { src: string; h: number; boxes: (Box | null)[] };

/** Where each tile sits on each card. The same row is the same tile on all three:
 *  title bar, stats, week, commits, profile, repos, naming, tests, role, balance,
 *  peak hour, tech stack, commit energy, style, footer. */
const LAUNCH: Card = {
  src: `${AT}final-sep13.webp`,
  h: 900,
  boxes: [
    [0, 0, 1200, 44],
    [10, 55, 336, 342],
    [358, 55, 482, 130],
    [852, 55, 336, 130],
    [358, 197, 482, 340],
    [852, 197, 138, 129],
    [1001, 197, 187, 129],
    [10, 408, 336, 129],
    [852, 336, 336, 131],
    [10, 548, 336, 200],
    [358, 548, 482, 200],
    [852, 478, 336, 342],
    [10, 758, 336, 130],
    [358, 758, 482, 130],
    [852, 831, 336, 57],
  ],
};
/** My own version 2 card. */
const SECOND: Card = {
  src: `${AT}v2-card.webp`,
  h: 922.5,
  boxes: (
    [
      [0, 0, 1920, 73],
      [25, 818, 534, 544],
      [575, 1058, 770, 304],
      [25, 578, 534, 224],
      [575, 98, 770, 544],
      [1361, 578, 534, 304],
      [1361, 898, 534, 224],
      // It has no tests tile and no tech stack tile.
      null,
      [25, 98, 534, 224],
      [1361, 98, 534, 464],
      [575, 658, 770, 384],
      null,
      [1361, 1138, 534, 224],
      [25, 338, 534, 224],
      [16, 1386, 1888, 73],
    ] as (Box | null)[]
  ).map((box) => box && (box.map((n) => n / 1.6) as Box)),
};
/** The same card in version 2's own colors, which is how its tiles look in the wall. */
const CLASSIC: Card = {
  src: `${CARDS}card-v2.webp`,
  h: 1120,
  boxes: [
    [0, 0, 1200, 43],
    [15, 57.5, 334.2, 390],
    [359.2, 57.5, 481.7, 190],
    [850.8, 57.5, 334.2, 190],
    [359.2, 257.5, 481.7, 440],
    [850.8, 257.5, 137.5, 190],
    [998.3, 257.5, 186.7, 190],
    [15, 457.5, 334.2, 140],
    [850.8, 457.5, 334.2, 190],
    [15, 607.5, 334.2, 290],
    [359.2, 707.5, 481.7, 190],
    [850.8, 657.5, 334.2, 390],
    [15, 907.5, 334.2, 140],
    [359.2, 907.5, 481.7, 140],
    [12, 1064, 1176, 45],
  ],
};
/** The boxes I drew in the second sketch, 902 by 566, in the order of the tiles above. */
const DRAWN: (Box | null)[] = (
  [
    null,
    [37, 33, 227, 257],
    [276, 33, 343, 133],
    [625, 105, 113, 64],
    [281, 171, 333, 168],
    [625, 33, 112, 64],
    [744, 105, 128, 64],
    [626, 177, 244, 89],
    [282, 344, 332, 82],
    [282, 432, 332, 98],
    [37, 290, 238, 117],
    [624, 272, 248, 191],
    [32, 421, 237, 116],
    [742, 33, 127, 63],
    [629, 469, 237, 59],
  ] as (Box | null)[]
).map(
  (box) =>
    box &&
    ([
      box[0] * (W / 902),
      box[1] * (LAUNCH.h / 566),
      box[2] * (W / 902),
      box[3] * (LAUNCH.h / 566),
    ] as Box),
);
const THIS_YEAR: Card = {
  src: "/images/coder-card-2026.webp",
  h: 1120,
  boxes: [
    [0, 0, 1200, 43],
    [15, 57, 334, 440],
    [360, 57, 481, 190],
    [851, 57, 334, 190],
    [360, 258, 481, 440],
    [851, 258, 137, 189],
    [998, 258, 187, 189],
    // No tests tile this time, so the column shares its room.
    null,
    [851, 458, 334, 189],
    [15, 508, 334, 339],
    [360, 708, 481, 189],
    [851, 658, 334, 389],
    [15, 858, 334, 189],
    [360, 908, 481, 139],
    [12, 1064, 1176, 45],
  ],
};
/** Rows of the cards above, in the order FROM_CARD lists their places in the wall. */
const IN_WALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
/** Which of those rows each tile in the wall flies in from, or -1. */
const IN_FLIGHT = WALL.tiles.map((_, i) => {
  const seat = FROM_CARD.indexOf(i);
  return SECOND.boxes[IN_WALL[seat]] ? seat : -1;
});
/** The same rows, in BENTO's order. */
const IN_BENTO = [10, 1, 4, 3, 5, 6, 7, 8, 9, 11, 2, 12, 13];
/** The wall's Peak Hour tile, which is the one that gets resized. */
const PEAK = FROM_CARD[IN_WALL.indexOf(10)];
/** A tile's corner, in the card's own 1200 units. */
const ROUND = 25;
const ALL = [LAUNCH, SECOND, THIS_YEAR];
/** The bento card is this big, and drawn from one picture per theme. */
const BW = 944;
const BH = 800;
const THEMES = ["classic", "sunset", "vscode", "dracula", "terminal"];
/** The theme the lone tile ends on, and the ones the whole card then goes through. */
const JOINED = 3;
const SWEEPS = [JOINED, 2, 4, 1, 0];
/** Seconds between sweeps. */
const EVERY = 1.9;
/** The lone tile stops at each of these entries in CELLS on its way. */
const STOPS = [7, 0, 15, 21, 28];
const ease = (t: number) => t * t * (3 - 2 * t);
const between = (a: Box, b: Box, t: number) =>
  a.map((n, i) => mix(n, b[i], t)) as Box;

/** Shows one spot of a picture, stretched over the whole element. */
const crop = (
  src: string,
  [x, y, tw, th]: Spot,
  w: number,
  h: number,
): CSSProperties => ({
  backgroundImage: `url(${src})`,
  backgroundSize: `${(w / tw) * 100}% ${(h / th) * 100}%`,
  backgroundPosition: `${tw === w ? 0 : (x / (w - tw)) * 100}% ${(y / (h - th)) * 100}%`,
});

export default function CardFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const card = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const pieces = useRef<HTMLDivElement>(null);
  const trail = useRef<HTMLDivElement>(null);
  const arrows = useRef<SVGSVGElement>(null);
  const every = useRef<HTMLDivElement>(null);
  const year = useRef<HTMLImageElement>(null);
  const dim = useRef<HTMLDivElement>(null);
  const bento = useRef<HTMLDivElement>(null);
  const solo = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  /** When the card began to change theme. */
  const began = useRef<number | null>(null);
  const [stopped, setStopped] = useState(still);

  useDraw(
    draws,
    ({ p: at, w, h, open, hero, time, stop, words, under, below }) => {
      // The card itself waits while the versions before it go by.
      const p = at < 2 ? at : Math.max(2, at - HOPS);
      const spot = place(w, h, W / 1120, under);
      const put = (
        element: HTMLElement,
        width: number,
        height: number,
        transform: string,
        opacity: number,
      ) => {
        element.style.width = `${width}px`;
        element.style.height = `${height}px`;
        element.style.left = `${spot.x - width / 2}px`;
        element.style.top = `${spot.y - height / 2}px`;
        element.style.transform = transform;
        element.style.opacity = String(opacity);
        element.style.visibility = opacity < 0.005 ? "hidden" : "visible";
      };
      // Which card this is: this year's to begin with, then launch, then the second.
      const early = p < 1.5;
      const from = early ? THIS_YEAR : LAUNCH;
      const to = early ? THIS_YEAR : SECOND;
      const change = early ? 1 : seg(p, 3.1, 3.95);
      const tall = mix(from.h, to.h, change);
      // The launched card is built where the second sketch was, then takes the last place
      // on the trail, and then has the window to itself.
      const steps = layTrail(w, h, spot.wide, below);
      const { length } = steps;
      const slot = (step: number) => steps[step][step];
      const built = seg(p, 2.4, 2.85);
      const alone = early ? 1 : seg(p, 3.04, 3.5);
      const seat = slot(length - 2).map((n, i) =>
        mix(
          mix(n, slot(length - 1)[i], built),
          [spot.x, spot.y, spot.width, (spot.width * tall) / W][i],
          alone,
        ),
      ) as Rect;

      const apart = early ? Math.max(seg(p, 0.05, 0.85), hero * 0.27) : 0;
      const enter = seg(open, 0, 1);
      const tilt = Number(early);
      const lean = seg(p, 3, 3.45) * (1 - seg(p, 3.55, 4));
      put(
        card.current!,
        seat[2],
        seat[3],
        `translate(${seat[0] - spot.x}px, ${seat[1] - spot.y}px) rotateX(${tilt * 9 + lean * 14}deg) rotateY(${mix(-46, -17, enter) * tilt - lean * 24}deg) rotateZ(${tilt * 2}deg) scale(${mix(0.86, 1, enter) * mix(1, 0.74, hero)})`,
        1 - seg(p, 4.04, 4.24),
      );
      const back = plate.current!;
      back.style.opacity = String(
        early ? 1 - seg(p, 0.02, 0.25) : seg(p, 2.62, 2.85),
      );
      (back.firstElementChild as HTMLElement).style.opacity = String(
        early ? 1 : change,
      );
      [...pieces.current!.children].forEach((child, i) => {
        const element = child as HTMLElement;
        // On the summary they only come a little way apart, and all the same amount.
        const lag = mix(((i * 7) % 15) / 15, 0.35, early ? hero : 0);
        // From version 2 on, the wall draws these tiles.
        const flown = p > 4 && i > 0 && i < 14;
        // Tiles change one after another, left to right.
        const [ax, ay] = LAUNCH.boxes[i]!;
        const wait = ((ax + ay * 0.5) / 1700) * 0.55;
        const t = early
          ? 1
          : seg(p, 3.1 + wait * 0.85, 3.1 + (wait + 0.45) * 0.85);
        const a = from.boxes[i] ?? LAUNCH.boxes[i]!;
        const b = to.boxes[i] ?? a;
        // A tile the next card doesn't have fades away.
        const stays = to.boxes[i] ? 1 : early ? 0 : 1 - seg(t, 0, 0.5);
        // At first each tile covers its own box in the sketch.
        const wake = early
          ? 1
          : seg(p, 2.04 + wait * 0.4, 2.2 + wait * 0.4) *
            (DRAWN[i] ? 1 : seg(p, 2.6, 2.8));
        const present = flown ? 0 : stays * wake;
        const box =
          early || built === 1
            ? between(a, b, t)
            : between(DRAWN[i] ?? a, a, built);
        const [x, y, pw, ph] = box;
        element.style.left = `${(x / W) * 100}%`;
        element.style.top = `${(y / tall) * 100}%`;
        element.style.width = `${(pw / W) * 100}%`;
        element.style.height = `${(ph / tall) * 100}%`;
        [...element.children].forEach((face, n) => {
          // The new design fades in over the old one while the tile takes its new shape.
          const shown =
            ALL[n] === to
              ? early || (to.boxes[i] ? seg(t, 0.25, 0.8) : 0)
              : ALL[n] === from;
          (face as HTMLElement).style.opacity = String(Number(shown));
        });
        // Pieces further from the middle travel further.
        const dx = (x + pw / 2 - W / 2) / W;
        const dy = (y + ph / 2 - tall / 2) / tall;
        const go = clamp(apart * 1.5 - lag * 0.5);
        const f = go * go * (3 - 2 * go);
        const reach = spot.width * 1.3;
        const pop = Math.sin(Math.PI * t) * 70 + Math.sin(Math.PI * built) * 50;
        element.style.transform = early
          ? `translate3d(${dx * reach * f}px, ${dy * reach * f}px, ${(420 + lag * 420) * f}px) rotateX(${-dy * 70 * f}deg) rotateY(${dx * 80 * f}deg)`
          : `translate3d(${dx * reach * f}px, ${dy * reach * f}px, ${(300 - lag * 700) * f + pop}px) rotateX(${(lag - 0.5) * 160 * f}deg) rotateY(${dx * 150 * f}deg)`;
        element.style.opacity = String(clamp((1 - f) * 4) * present);
      });

      drawTrail(trail.current!, arrows.current!, steps, at, w, h);

      // Version 2's tiles fly out to their places in a wall of every design, and the
      // other designs turn up around them.
      const sheet = every.current!;
      const cover = Math.max(w * 1.04, (h * 1.04 * WALL.w) / WALL.h);
      const per = cover / WALL.w;
      const across = w / 2 - spot.x;
      const down = h / 2 - spot.y;
      put(
        sheet,
        cover,
        WALL.h * per,
        `translate3d(${across}px, ${down}px, 0)`,
        p > 4 && p < 5.75 ? 1 : 0,
      );
      // The wall has a moment to itself before the words come in over it.
      const dark =
        words(5 + HOPS) * seg(p, 4.6, 4.85) * (1 - seg(p, 5.08, 5.36));
      dim.current!.style.opacity = String(dark);
      if (p > 4 && p < 5.75)
        [...sheet.firstElementChild!.children].forEach((child, i) => {
          const [x, y, tw, th] = WALL.tiles[i];
          const element = child as HTMLElement;
          const dx = (x + tw / 2) * per - cover / 2;
          const dy = (y + th / 2 - WALL.h / 2) * per;
          const far = Math.hypot(dx, dy) / cover;
          const leave = seg(p, 5.14 + far * 0.2, 5.4 + far * 0.2);
          const seat = IN_FLIGHT[i];
          if (seat < 0) {
            const wait = far * 0.36 + ((i * 7) % 11) * 0.012;
            const t = seg(p, 4.28 + wait, 4.46 + wait);
            element.style.opacity = String(t * (1 - leave));
            element.style.transform =
              t === 1 && !leave
                ? "none"
                : `scale(${mix(0.7, 1, t) * mix(1, 0.8, leave)})`;
            return;
          }
          const [bx, by, bw, bh] = SECOND.boxes[IN_WALL[seat]]!;
          const old = element.firstElementChild as HTMLElement;
          old.style.opacity = String(1 - seg(p, 4.14, 4.42));
          const wait = ((seat * 5) % 13) * 0.011;
          const t = seg(p, 4.05 + wait, 4.5 + wait);
          const unit = spot.width / W;
          const sx = (bx + bw / 2 - W / 2) * unit - across;
          const sy = (by + bh / 2 - SECOND.h / 2) * unit - down;
          const wide = mix((bw * unit) / (tw * per), 1, t);
          const high = mix((bh * unit) / (th * per), 1, t);
          const size = mix(1, 0.8, leave);
          element.style.transform = `translate(${(sx - dx) * (1 - t)}px, ${(sy - dy) * (1 - t)}px) scale(${wide * size}, ${high * size})`;
          element.style.zIndex = t < 1 ? "1" : "0";
          element.style.opacity = String(
            i === PEAK ? (p < 5.1 ? 1 : 0) : 1 - leave,
          );
        });

      // One tile comes out of the wall to the middle. Scrolling takes it
      // from one size to the next, with a stop at each.
      const leg = stop(6 + HOPS);
      const whole = Math.min(3, Math.floor(leg));
      const step = ease(leg - whole);
      const along = mix(STOPS[whole], STOPS[whole + 1], step);
      const low = Math.floor(along);
      const cell = (n: number) =>
        mix(
          CELLS[low][n],
          CELLS[Math.min(low + 1, CELLS.length - 1)][n],
          along - low,
        );
      const room = spot.wide ? Math.min(w * 0.48, h * 0.9) : w * 0.9;
      const unit = Math.min(
        room / 10.4,
        (spot.wide ? h * 0.82 : roomUnder(h, under).high * 0.9) / 8.4,
      );
      const lands = seg(p, 5.14, 5.74);
      const lone = solo.current!;
      const sized = leg < 4;
      const image = SIZES.tiles[Math.round(along)];
      const lw = cell(0) * unit - unit / 5;
      const [ux, uy, uw, uh] = WALL.tiles[PEAK];
      put(
        lone,
        lw,
        cell(1) * unit - unit / 5,
        `translate3d(${((ux + uw / 2 - WALL.w / 2) * per + across) * (1 - lands)}px, ${((uy + uh / 2 - WALL.h / 2) * per + down) * (1 - lands)}px, 0) scale(${mix((uw * per) / lw, 1, lands)})`,
        sized && p >= 5.1 ? 1 : 0,
      );
      lone.style.setProperty("--unit", `${unit}px`);
      if (sized)
        Object.assign(
          (lone.firstElementChild as HTMLElement).style,
          crop(SIZES.src, image, SIZES.w, SIZES.h),
        );
      (lone.lastElementChild as HTMLElement).style.opacity = String(
        seg(p, 5.86, 6) * (1 - clamp((leg - 3.75) * 5)),
      );

      // It takes its place on the card, the others come in beside it, and themes sweep over.
      const all = bento.current!;
      const bw = place(w, h, BW / BH, under).width * (spot.wide ? 1.02 : 1);
      all.style.setProperty("--round", `${(21 * bw) / BW}px`);
      // Then each tile takes the shape and the design it has on this year's card.
      const narrow = !spot.wide;
      const area = narrow ? w * 0.9 : w * 0.5;
      // A phone has the video under the card.
      const { high: room2 } = roomUnder(h, under);
      const most = narrow ? room2 * 0.48 : h * 0.8;
      const space = narrow ? 16 : 28;
      const cardW = narrow
        ? Math.min(area, (most * W) / THIS_YEAR.h)
        : Math.min(
            (area - space) / (1 + (THIS_YEAR.h / W) * (540 / 1168)),
            (most * W) / THIS_YEAR.h,
          );
      const cardH = (cardW * THIS_YEAR.h) / W;
      const phoneH = narrow ? room2 - cardH - space - 12 : cardH;
      const phoneW = (phoneH * 540) / 1168;
      const settle = seg(p, 7.66, 7.95);
      const alongside = narrow ? 0 : (phoneW + space) / 2;
      const above = narrow ? (phoneH + space) / 2 : 0;
      const grown = mix(narrow ? 1 : 1.22, 1, settle);
      const yu = (cardW * grown) / W;
      const landed = seg(p, 7.52, 7.62);
      put(
        all,
        bw,
        (bw * BH) / BW,
        "none",
        p > 5.3 && !sized && p < 7.66 ? 1 : 0,
      );
      put(
        year.current!,
        cardW * grown,
        cardH * grown,
        `translate3d(${-alongside * settle}px, ${-above * settle}px, 0)`,
        landed,
      );
      if (p > 6.93 && p < 7.3) began.current ??= time;
      else if (p < 6.6) began.current = null;
      const start = began.current;
      const sweeping = start === null ? 0 : still() ? 99 : time - start;
      const last = SWEEPS.length - 1;
      const turn = Math.max(clamp((sweeping - 0.9) / EVERY, 0, last), 0);
      const from7 = Math.min(last, Math.floor(turn));
      if (p > 5.3 && !sized)
        [...all.children].forEach((child, i) => {
          const [x, y, tw, th] = BENTO[i];
          const dx = (x + tw / 2) / BW - 0.5;
          const dy = (y + th / 2) / BH - 0.5;
          const element = child as HTMLElement;
          const big = ((10 * unit - unit / 5) / tw) * (BW / bw);
          const join = seg(p, 6.46, 6.86);
          const come =
            i === 0
              ? 1
              : seg(
                  p,
                  6.5 + ((i * 5) % 12) * 0.014,
                  6.8 + ((i * 5) % 12) * 0.014,
                );
          const reach = (1 - come) * 0.7;
          const row = THIS_YEAR.boxes[IN_BENTO[i]];
          const late = ((x + y * 0.5) / 1400) * 0.14;
          const morph = seg(p, 7.06 + late, 7.4 + late);
          const now = `${x} ${morph}`;
          if (element.dataset.at !== now) {
            element.dataset.at = now;
            const k = bw / BW;
            const [ex, ey, ew, eh] = row
              ? [
                  (row[0] - W / 2) * yu + bw / 2,
                  (row[1] - THIS_YEAR.h / 2) * yu + (bw * BH) / BW / 2,
                  row[2] * yu,
                  row[3] * yu,
                ]
              : [x * k, y * k, tw * k, th * k];
            element.style.left = `${mix(x * k, ex, morph)}px`;
            element.style.top = `${mix(y * k, ey, morph)}px`;
            element.style.width = `${mix(tw * k, ew, morph)}px`;
            element.style.height = `${mix(th * k, eh, morph)}px`;
          }
          element.style.transform =
            i === 0
              ? `translate3d(${-dx * bw * (1 - join)}px, ${-dy * bw * (BH / BW) * (1 - join)}px, 0) scale(${mix(big, 1, join)})`
              : `translate3d(${dx * bw * reach * (dx < 0 ? 0.25 : 1)}px, ${dy * bw * reach}px, 0) scale(${mix(0.7, 1, come)})`;
          element.style.opacity = String(
            clamp(come * 1.6 - 0.6) * (row ? 1 : 1 - seg(p, 7.06, 7.24)),
          );
          // Two themes at a time: the old one, and the new one growing over it.
          let before = JOINED;
          let after = JOINED;
          let t = 1;
          if (p < 6.46 && i === 0) {
            const third = clamp((p - 6.12) / 0.34) * 3;
            before = Math.min(2, Math.floor(third));
            after = before + 1;
            t = ease(clamp((third - before) * 1.4));
          } else if (from7 < last) {
            before = SWEEPS[from7];
            after = SWEEPS[from7 + 1];
            const wait = (dx + dy + 1) * 0.3;
            t = ease(clamp(((turn - from7) * EVERY - wait) / 0.55));
          } else before = after = SWEEPS[last];
          [...element.children].forEach((face, n) => {
            const style = (face as HTMLElement).style;
            if (n === THEMES.length) {
              style.opacity = String(seg(morph, 0.2, 0.75));
              return;
            }
            style.visibility =
              n === before || (n === after && t > 0) ? "visible" : "hidden";
            style.zIndex = n === after ? "1" : "0";
            style.clipPath =
              n === after && n !== before && t < 1
                ? `circle(${t * 150}% at 0 0)`
                : "none";
          });
        });

      // The video recap slides up beside the finished card.
      const up = seg(p, 7.68, 7.97);
      put(
        phone.current!,
        phoneW,
        phoneH,
        `translate3d(${narrow ? 0 : (cardW + space) / 2}px, ${(narrow ? (cardH + space) / 2 : 0) + (1 - up) * h}px, 0)`,
        p > 7.64 ? 1 : 0,
      );
      const movie = video.current!;
      const play = p > 7.8 && !stopped;
      if (play && movie.paused) void movie.play().catch(() => {});
      if (!play && !movie.paused) movie.pause();

      return p > 6.6 && p < 7.3 && turn < last;
    },
  );

  return (
    <div className="f-set">
      <div ref={trail} className="f-trail">
        {TRAIL.map(([src, width, height]) => (
          <img
            key={src}
            className="f-prop"
            src={`${AT}${src}`}
            width={width}
            height={height}
            alt=""
          />
        ))}
      </div>
      <svg ref={arrows} className="f-arrows" aria-hidden="true">
        {TRAIL.map(([src]) => (
          <g key={src}>
            <path pathLength={1} />
            <path />
          </g>
        ))}
      </svg>
      <div ref={card} className="f-prop f-card">
        <div ref={plate} className="f-plate">
          <div />
        </div>
        <div ref={pieces} className="f-pieces">
          {LAUNCH.boxes.map((_, i) => (
            <div key={i}>
              {ALL.map(({ src, h, boxes }) => {
                const box = boxes[i];
                if (!box) return <i key={src} />;
                const [x, y, pw, ph] = box;
                return (
                  <i
                    key={src}
                    style={{
                      backgroundImage: `url(${src})`,
                      backgroundSize: `${(W / pw) * 100}% ${(h / ph) * 100}%`,
                      backgroundPosition: `${pw === W ? 0 : (x / (W - pw)) * 100}% ${(y / (h - ph)) * 100}%`,
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div ref={every} className="f-prop f-every">
        <div className="f-tiles">
          {WALL.tiles.map((spot, i) => {
            const seat = FROM_CARD.indexOf(i);
            const box = CLASSIC.boxes[IN_WALL[seat]];
            const start = SECOND.boxes[IN_WALL[seat]];
            const [x, y, tw, th] = spot;
            return (
              <i
                key={`${x} ${y}`}
                style={{
                  left: `${(x / WALL.w) * 100}%`,
                  top: `${(y / WALL.h) * 100}%`,
                  width: `${(tw / WALL.w) * 100}%`,
                  height: `${(th / WALL.h) * 100}%`,
                  // Version 2's tiles start out large, so they come from the card itself.
                  ...(box
                    ? {
                        ...crop(CLASSIC.src, box, W, CLASSIC.h),
                        borderRadius: `${(ROUND / box[2]) * 100}% / ${(ROUND / box[3]) * 100}%`,
                      }
                    : crop(WALL.src, spot, WALL.w, WALL.h)),
                }}
              >
                {start && <i style={crop(SECOND.src, start, W, SECOND.h)} />}
              </i>
            );
          })}
        </div>
      </div>
      <div ref={dim} className="f-dim" />
      <div ref={bento} className="f-prop f-bento">
        {BENTO.map((spot, i) => {
          const box = THIS_YEAR.boxes[IN_BENTO[i]];
          return (
            <div key={`${spot[0]} ${spot[1]}`}>
              {THEMES.map((name) => (
                <i
                  key={name}
                  style={crop(`${CARDS}theme-${name}.webp`, spot, BW, BH)}
                />
              ))}
              <i
                style={{
                  zIndex: 2,
                  ...(box && crop(THIS_YEAR.src, box, W, THIS_YEAR.h)),
                }}
              />
            </div>
          );
        })}
      </div>
      <div ref={solo} className="f-prop f-solo">
        <i />
        <svg viewBox="0 0 24 24">
          <path d="M5 2.5v17l4.6-4.4 3 6.9 3.2-1.4-3-6.8h6.4z" />
        </svg>
      </div>
      <img ref={year} className="f-prop" src={THIS_YEAR.src} alt="" />
      <div ref={phone} className="f-prop f-phone">
        <video
          ref={video}
          poster={`${AT}recap-2026.webp`}
          muted
          loop
          playsInline
          preload="none"
          aria-label="The 2026 video recap of my card"
        >
          <source src={`${AT}recap-2026.webm`} type="video/webm" />
          <source src={`${AT}recap-2026.mp4`} type="video/mp4" />
        </video>
        <button
          aria-label={stopped ? "Play the recap" : "Pause the recap"}
          onClick={(event) => {
            setStopped(!stopped);
            event.currentTarget.dispatchEvent(
              new Event("film-wake", { bubbles: true }),
            );
          }}
        >
          {stopped ? <Play size={18} /> : <Pause size={18} />}
        </button>
      </div>
    </div>
  );
}
