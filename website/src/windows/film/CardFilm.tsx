// This year's card comes apart, back to the sketch it started from. The prototypes become
// the card that launched, which redraws into version 2 and pulls back to a wall of every
// design. One tile from it resizes by itself, the rest join it, and they all change theme.
import { useRef, useState, type CSSProperties, type RefObject } from "react";
import { Pause, Play } from "lucide-react";
import { clamp, mix, place, seg, still, useDraw, type Draw } from "./engine";
import {
  BENTO,
  CELLS,
  SIZES,
  TILES_2026,
  WALL,
  type Sheet,
  type Spot,
} from "./tiles";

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
const SECOND: Card = {
  src: `${CARDS}01.webp`,
  h: 1120,
  boxes: [
    [0, 0, 1200, 43],
    [15, 57, 334, 390],
    [360, 57, 481, 190],
    [851, 57, 334, 190],
    [360, 258, 481, 440],
    [851, 258, 137, 189],
    [998, 258, 187, 189],
    [15, 458, 334, 139],
    [851, 458, 334, 189],
    [15, 608, 334, 289],
    [360, 708, 481, 189],
    [851, 658, 334, 389],
    [15, 908, 334, 139],
    [360, 908, 481, 139],
    [12, 1064, 1176, 45],
  ],
};
const THIS_YEAR: Card = {
  src: "/images/coder-card-2026.webp",
  h: 1120,
  boxes: SECOND.boxes.map((box, i) => {
    // No tests tile this time, so the column shares its room.
    if (i === 1) return [15, 57, 334, 440];
    if (i === 7) return null;
    if (i === 9) return [15, 508, 334, 339];
    if (i === 12) return [15, 858, 334, 189];
    return box;
  }),
};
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
const STOPS = [0, 7, 15, 21, 28];
const ease = (t: number) => t * t * (3 - 2 * t);
const between = (a: Box, b: Box, t: number) =>
  a.map((n, i) => mix(n, b[i], t)) as Box;

/** The tile that comes first in the 2026 scene, with the photo as the zero. */
const LEAD = 1;

/** A picture cut into its tiles, so each one can move. */
function Tiles({ sheet }: { sheet: Sheet }) {
  return sheet.tiles.map(([x, y, tw, th]) => (
    <i
      key={`${x} ${y}`}
      style={{
        left: `${(x / sheet.w) * 100}%`,
        top: `${(y / sheet.h) * 100}%`,
        width: `${(tw / sheet.w) * 100}%`,
        height: `${(th / sheet.h) * 100}%`,
        backgroundImage: `url(${sheet.src})`,
        backgroundSize: `${(sheet.w / tw) * 100}% ${(sheet.h / th) * 100}%`,
        backgroundPosition: `${tw === sheet.w ? 0 : (x / (sheet.w - tw)) * 100}% ${(y / (sheet.h - th)) * 100}%`,
      }}
    />
  ));
}
/** Shows one spot of a picture, stretched over the whole element. */
const crop = (
  src: string,
  [x, y, tw, th]: Spot,
  w: number,
  h: number,
): CSSProperties => ({
  backgroundImage: `url(${src})`,
  backgroundSize: `${(w / tw) * 100}% ${(h / th) * 100}%`,
  backgroundPosition: `${(x / (w - tw)) * 100}% ${(y / (h - th)) * 100}%`,
});

export default function CardFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const card = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const pieces = useRef<HTMLDivElement>(null);
  const sketch = useRef<HTMLImageElement>(null);
  const persona = useRef<HTMLImageElement>(null);
  const every = useRef<HTMLDivElement>(null);
  const year = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLImageElement>(null);
  const dim = useRef<HTMLDivElement>(null);
  const bento = useRef<HTMLDivElement>(null);
  const solo = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  /** When the lone tile began to resize, and when the card began to change theme. */
  const began = useRef<(number | null)[]>([null, null]);
  const [stopped, setStopped] = useState(still);

  useDraw(draws, ({ p: at, w, h, open, time }) => {
    // The prototype on a grid is one extra scene the card itself waits through.
    const p = at < 2 ? at : Math.max(2, at - 1);
    const spot = place(w, h, W / 1120);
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

    const apart = early ? seg(p, 0.05, 0.85) : 1 - seg(p, 2.05, 3);
    const enter = seg(open, 0, 1);
    const tilt = early ? 1 : 1 - seg(p, 2.4, 3);
    const lean = seg(p, 3, 3.45) * (1 - seg(p, 3.55, 4));
    // The camera pulls back from the card to the wall of tiles around it.
    const pull = seg(p, 4.08, 4.95);
    put(
      card.current!,
      spot.width,
      (spot.width * tall) / W,
      `rotateX(${tilt * 9 + lean * 14}deg) rotateY(${mix(-46, -17, enter) * tilt - lean * 24}deg) rotateZ(${tilt * 2}deg) scale(${mix(0.86, 1, enter) * mix(1, 0.3, pull)})`,
      1 - seg(p, 4.2, 4.5),
    );
    const back = plate.current!;
    back.style.opacity = String(
      early ? 1 - seg(p, 0.02, 0.25) : seg(p, 2.75, 2.95),
    );
    (back.firstElementChild as HTMLElement).style.opacity = String(
      early ? 1 : 0,
    );
    [...pieces.current!.children].forEach((child, i) => {
      const element = child as HTMLElement;
      const lag = ((i * 7) % 15) / 15;
      // Tiles change one after another, left to right.
      const [ax, ay] = from.boxes[i] ?? SECOND.boxes[i]!;
      const wait = ((ax + ay * 0.5) / 1700) * 0.55;
      const t = early
        ? 1
        : seg(p, 3.1 + wait * 0.85, 3.1 + (wait + 0.45) * 0.85);
      const a = from.boxes[i] ?? to.boxes[i];
      const b = to.boxes[i] ?? from.boxes[i];
      const present = to.boxes[i] ? 1 : early || t >= 0.5 ? 0 : 1;
      const box = between(a ?? SECOND.boxes[i]!, b ?? SECOND.boxes[i]!, t);
      const [x, y, pw, ph] = box;
      element.style.left = `${(x / W) * 100}%`;
      element.style.top = `${(y / tall) * 100}%`;
      element.style.width = `${(pw / W) * 100}%`;
      element.style.height = `${(ph / tall) * 100}%`;
      [...element.children].forEach((face, n) => {
        // The tile turns over, and shows its new side from halfway.
        const shown = ALL[n] === (t < 0.5 ? from : to) ? 1 : 0;
        (face as HTMLElement).style.opacity = String(shown);
      });
      // Pieces further from the middle travel further.
      const dx = (x + pw / 2 - W / 2) / W;
      const dy = (y + ph / 2 - tall / 2) / tall;
      const go = clamp(apart * 1.5 - lag * 0.5);
      const f = go * go * (3 - 2 * go);
      const reach = spot.width * 1.3;
      const pop = Math.sin(Math.PI * t) * 130;
      const flip = early ? 0 : t < 0.5 ? t * 180 : t * 180 - 180;
      element.style.transform = early
        ? `translate3d(${dx * reach * f}px, ${dy * reach * f}px, ${(420 + lag * 420) * f}px) rotateX(${-dy * 70 * f}deg) rotateY(${dx * 80 * f}deg)`
        : `translate3d(${dx * reach * f}px, ${dy * reach * f}px, ${(300 - lag * 700) * f + pop}px) rotateX(${(lag - 0.5) * 160 * f + flip}deg) rotateY(${dx * 150 * f}deg)`;
      element.style.opacity = String(clamp((1 - f) * 4) * present);
    });

    const drawn = seg(p, 0.35, 1);
    const gone = seg(p, 1.05, 1.7);
    const side = Math.min(spot.width, spot.height * 0.98);
    put(
      sketch.current!,
      side,
      side * (1228 / 1200),
      `translate3d(${-gone * w * 0.12}px, ${-gone * h * 0.25}px, ${mix(-700, 0, drawn) - gone * 700}px) rotateZ(${mix(10, -2.5, drawn) - gone * 10}deg)`,
      clamp(drawn * 1.6) * (1 - gone),
    );
    const rise = seg(p, 1.25, 2);
    const leave = seg(at, 2.05, 2.7);
    const high = spot.height * 1.04;
    put(
      persona.current!,
      high * (820 / 1630),
      high,
      // It arrives from below, then drops back behind the tiles.
      `translate3d(0, ${(1 - rise) * h * 0.9}px, ${-leave * 1500}px) rotateY(${mix(70, -8, rise) - leave * 60}deg) rotateZ(${leave * 6}deg)`,
      clamp(rise * 3) * (1 - seg(at, 2.35, 2.7)),
    );
    // The grid swings in as the persona leaves, and its tiles become the real card's.
    const swing = seg(at, 2.3, 2.95);
    const drop = seg(at, 3.05, 3.8);
    const gw = Math.min(spot.width, spot.height * 1.2);
    put(
      grid.current!,
      gw,
      gw * (848 / 1108),
      `translate3d(${(1 - swing) * w * 0.6}px, 0, ${-drop * 1300}px) rotateY(${mix(-60, -7, swing) + drop * 40}deg) rotateX(${mix(20, 3, swing)}deg)`,
      clamp(swing * 3) * (1 - seg(at, 3.3, 3.75)),
    );

    // Every tile design, behind the words and out to the window's edges.
    const sheet = every.current!;
    const cover = Math.max(w * 1.08, (h * 1.08 * WALL.w) / WALL.h);
    const past = seg(p, 5.06, 5.5);
    put(
      sheet,
      cover,
      (cover * WALL.h) / WALL.w,
      `translate3d(${mix(0, w / 2 - spot.x, pull)}px, ${h / 2 - spot.y}px, 0) scale(${mix(3, 1, pull) + past * 1.1})`,
      p > 4.05 ? 1 - seg(p, 5.28, 5.5) : 0,
    );
    dim.current!.style.opacity = String(
      seg(p, 4.5, 4.85) * (1 - seg(p, 5.3, 5.5)),
    );
    if (p > 4 && p < 5.5)
      [...sheet.firstElementChild!.children].forEach((child, i) => {
        const [x, y, tw, th] = WALL.tiles[i];
        const dx = (x + tw / 2) / WALL.w - 0.5;
        const dy = (y + th / 2) / WALL.h - 0.5;
        const wait = Math.hypot(dx, dy) * 0.5 + ((i * 7) % 11) * 0.012;
        const t = seg(p, 4.08 + wait, 4.36 + wait);
        const element = child as HTMLElement;
        element.style.opacity = String(clamp(t * 2));
        element.style.transform =
          t === 1 ? "none" : `rotateY(${(1 - t) * 90}deg)`;
      });

    // One tile, alone in the middle. It resizes by itself while you read, and
    // scrolling on takes it straight to its last size.
    const since = (n: number, on: boolean, off: boolean) => {
      if (on) began.current[n] ??= time;
      else if (off) began.current[n] = null;
      const start = began.current[n];
      return start === null ? 0 : still() ? 99 : time - start;
    };
    const alone = since(0, p > 5.75 && p < 6.4, p < 5.45);
    const leg = Math.max(
      clamp((alone - 0.7) / 1.45, 0, 4),
      seg(p, 6.02, 6.12) * 4,
    );
    const whole = Math.min(3, Math.floor(leg));
    const step = ease(clamp((leg - whole) * 1.35));
    const along = mix(STOPS[whole], STOPS[whole + 1], step);
    const low = Math.floor(along);
    const cell = (n: number) =>
      mix(
        CELLS[low][n],
        CELLS[Math.min(low + 1, CELLS.length - 1)][n],
        along - low,
      );
    const room = spot.wide ? Math.min(w * 0.48, h * 0.9) : w * 0.9;
    const unit = Math.min(room / 10.4, (h * (spot.wide ? 0.82 : 0.52)) / 8.4);
    const lands = seg(p, 5.38, 5.78);
    const lone = solo.current!;
    const sized = leg < 4;
    const image = SIZES.tiles[Math.round(along)];
    put(
      lone,
      cell(0) * unit - unit / 5,
      cell(1) * unit - unit / 5,
      `scale(${mix(0.5, 1, lands)})`,
      sized && p > 5.3 ? clamp(lands * 2) : 0,
    );
    lone.style.setProperty("--unit", `${unit}px`);
    if (sized)
      Object.assign(
        (lone.firstElementChild as HTMLElement).style,
        crop(SIZES.src, image, SIZES.w, SIZES.h),
      );
    (lone.lastElementChild as HTMLElement).style.opacity = String(
      clamp((alone - 0.3) * 4) * (1 - clamp((leg - 3.75) * 5)),
    );

    // It takes its place on the card, the others come in beside it, and themes sweep over.
    const all = bento.current!;
    const bw = place(w, h, BW / BH).width * (spot.wide ? 1.02 : 1.06);
    all.style.setProperty("--round", `${(21 * bw) / BW}px`);
    const away = seg(p, 7.05, 7.5);
    put(
      all,
      bw,
      (bw * BH) / BW,
      "none",
      p > 5.3 && !sized ? 1 - seg(p, 7.08, 7.36) : 0,
    );
    const sweeping = since(1, p > 6.93 && p < 7.3, p < 6.6);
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
        const reach = (1 - come) * 0.7 + away * 0.45;
        element.style.transform =
          i === 0
            ? `translate3d(${-dx * bw * (1 - join)}px, ${-dy * bw * (BH / BW) * (1 - join) - away * h * 0.2}px, 0) scale(${mix(big, 1, join) * (1 - away * 0.4)})`
            : `translate3d(${dx * bw * reach * (dx < 0 ? 0.25 : 1)}px, ${dy * bw * reach}px, 0) scale(${mix(0.7, 1, come)})`;
        element.style.opacity = String(clamp(come * 1.6 - 0.6));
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
          style.visibility =
            n === before || (n === after && t > 0) ? "visible" : "hidden";
          style.zIndex = n === after ? "1" : "0";
          style.clipPath =
            n === after && n !== before && t < 1
              ? `circle(${t * 150}% at 0 0)`
              : "none";
        });
      });

    // The 2026 tiles. The blue one arrives alone, then makes room for the recap.
    const made = year.current!;
    const area = spot.wide ? w * 0.5 : w * 0.9;
    const tallest = spot.wide ? h * 0.82 : h * 0.47;
    const ph = Math.min(tallest, (area * 0.4) / (540 / 1168));
    const pw = (ph * 540) / 1168;
    const space = spot.wide ? 28 : 12;
    const yw = Math.min(
      area - pw - space,
      (tallest * TILES_2026.w) / TILES_2026.h,
    );
    const settle = seg(p, 7.6, 7.92);
    const shift = (pw + space) / 2;
    put(
      made,
      yw,
      (yw * TILES_2026.h) / TILES_2026.w,
      `translate3d(${-shift * settle}px, 0, 0)`,
      p > 7.2 ? 1 : 0,
    );
    if (p > 7.15)
      [...made.children].forEach((child, i) => {
        const [x, y, tw, th] = TILES_2026.tiles[i];
        const dx = ((x + tw / 2) / TILES_2026.w - 0.5) * yw;
        const dy =
          ((y + th / 2) / TILES_2026.h - 0.5) *
          yw *
          (TILES_2026.h / TILES_2026.w);
        const element = child as HTMLElement;
        if (i === LEAD) {
          const come = seg(p, 7.3, 7.6);
          element.style.transform = `translate3d(${mix(-dx, 0, settle)}px, ${mix(-dy, 0, settle)}px, 0) scale(${mix(0.6, 1, come) * mix(1.9, 1, settle)})`;
          element.style.opacity = String(clamp(come * 2));
          return;
        }
        const t = seg(p, 7.6 + i * 0.02, 7.84 + i * 0.02);
        element.style.transform = `translate3d(${dx * (1 - t) * 1.2}px, ${dy * (1 - t) * 1.2}px, 0) scale(${mix(0.7, 1, t)})`;
        element.style.opacity = String(clamp(t * 2));
      });
    const up = seg(p, 7.64, 7.96);
    put(
      phone.current!,
      pw,
      ph,
      `translate3d(${(yw + space) / 2}px, ${(1 - up) * h}px, 0)`,
      p > 7.6 ? 1 : 0,
    );
    const movie = video.current!;
    const play = p > 7.8 && !stopped;
    if (play && movie.paused) void movie.play().catch(() => {});
    if (!play && !movie.paused) movie.pause();

    return (
      (p > 5.45 && p < 6.4 && leg < 4) || (p > 6.6 && p < 7.3 && turn < last)
    );
  });

  return (
    <div className="f-set">
      <img
        ref={sketch}
        className="f-prop"
        src={`${AT}wireframe-v0.1-sketch.webp`}
        alt=""
      />
      <img
        ref={persona}
        className="f-prop f-persona"
        src={`${AT}card01-jul22.webp`}
        alt=""
      />
      <img ref={grid} className="f-prop" src={`${AT}grid-aug13.webp`} alt="" />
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
          <Tiles sheet={WALL} />
        </div>
      </div>
      <div ref={dim} className="f-dim" />
      <div ref={bento} className="f-prop f-bento">
        {BENTO.map((spot) => (
          <div
            key={`${spot[0]} ${spot[1]}`}
            style={{
              left: `${(spot[0] / BW) * 100}%`,
              top: `${(spot[1] / BH) * 100}%`,
              width: `${(spot[2] / BW) * 100}%`,
              height: `${(spot[3] / BH) * 100}%`,
            }}
          >
            {THEMES.map((name) => (
              <i
                key={name}
                style={crop(`${CARDS}theme-${name}.webp`, spot, BW, BH)}
              />
            ))}
          </div>
        ))}
      </div>
      <div ref={solo} className="f-prop f-solo">
        <i />
        <svg viewBox="0 0 24 24">
          <path d="M5 2.5v17l4.6-4.4 3 6.9 3.2-1.4-3-6.8h6.4z" />
        </svg>
      </div>
      <div ref={year} className="f-prop f-tiles">
        <Tiles sheet={TILES_2026} />
      </div>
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
