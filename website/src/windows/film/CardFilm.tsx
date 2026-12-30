// This year's card comes apart, back to the sketch it started from. The card that
// launched builds itself and redraws into version 2, which turns out to be a few tiles
// from a wall of every design. Then the 2026 tiles, then all the cards.
import { useRef, type RefObject } from "react";
import { vars } from "../../library/kit";
import { clamp, mix, place, seg, useDraw, type Draw } from "./engine";
import { EVERY_TILE, TILES_2026, type Sheet } from "./tiles";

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
/** Five across, three down. This year's card is in the middle. */
const WALL = [
  `${CARDS}02.webp`,
  `${CARDS}03.webp`,
  `${CARDS}04.webp`,
  "/images/coder-card-2026-rose.webp",
  `${CARDS}06.webp`,
  `${CARDS}07.webp`,
  `${CARDS}12.webp`,
  THIS_YEAR.src,
  SECOND.src,
  `${CARDS}10.webp`,
  `${CARDS}08.webp`,
  `${CARDS}16.webp`,
  "/images/coder-card-2026-mono.webp",
  `${CARDS}17.webp`,
  `${CARDS}14.webp`,
];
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

export default function CardFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const card = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const pieces = useRef<HTMLDivElement>(null);
  const sketch = useRef<HTMLImageElement>(null);
  const persona = useRef<HTMLImageElement>(null);
  const every = useRef<HTMLDivElement>(null);
  const year = useRef<HTMLDivElement>(null);
  const wall = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);

  useDraw(draws, ({ p, w, h, open }) => {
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
    const leave = seg(p, 2.05, 2.75);
    const high = spot.height * 1.04;
    put(
      persona.current!,
      high * (820 / 1630),
      high,
      // It arrives from below, then drops back behind the tiles.
      `translate3d(0, ${(1 - rise) * h * 0.9}px, ${-leave * 1500}px) rotateY(${mix(70, -8, rise) - leave * 60}deg) rotateZ(${leave * 6}deg)`,
      clamp(rise * 3) * (1 - seg(p, 2.35, 2.75)),
    );

    // Every tile design. It starts close enough to read and ends with all of them.
    const sheet = every.current!;
    const ew = spot.wide
      ? Math.min(w * 0.53, h * 0.9 * (EVERY_TILE.w / EVERY_TILE.h))
      : w * 0.94;
    const past = seg(p, 5.02, 5.5);
    put(
      sheet,
      ew,
      (ew * EVERY_TILE.h) / EVERY_TILE.w,
      `translate3d(${(1 - pull) * ew * 0.35}px, ${(1 - pull) * ew * -0.25}px, ${-past * 1600}px) rotateX(${mix(24, 5, pull)}deg) rotateY(${mix(-26, -9, pull)}deg) rotateZ(${mix(7, 1.5, pull)}deg) scale(${mix(3.4, 1, pull)})`,
      p > 4.05 ? 1 - seg(p, 5.05, 5.4) : 0,
    );
    if (p > 4 && p < 5.5)
      [...sheet.children].forEach((child, i) => {
        const [x, y, tw, th] = EVERY_TILE.tiles[i];
        const dx = (x + tw / 2) / EVERY_TILE.w - 0.5;
        const dy = (y + th / 2) / EVERY_TILE.h - 0.5;
        const wait = Math.hypot(dx, dy) * 0.45 + ((i * 7) % 11) * 0.012;
        const t = seg(p, 4.08 + wait, 4.38 + wait);
        const element = child as HTMLElement;
        element.style.opacity = String(clamp(t * 2));
        element.style.transform = `translate3d(0, 0, ${(1 - t) * 260}px) rotateY(${(1 - t) * 90}deg)`;
      });

    // The 2026 tiles. The blue one arrives alone, then takes its place.
    const bento = year.current!;
    const yw = place(w, h, TILES_2026.w / TILES_2026.h).width;
    const scatter = seg(p, 6.03, 6.5);
    const settle = seg(p, 5.5, 5.9);
    put(
      bento,
      yw,
      (yw * TILES_2026.h) / TILES_2026.w,
      `rotateY(${mix(-16, -7, settle)}deg) rotateX(${mix(8, 3, settle)}deg)`,
      p > 5.05 ? 1 - seg(p, 6.25, 6.5) : 0,
    );
    if (p > 5 && p < 6.55)
      [...bento.children].forEach((child, i) => {
        const [x, y, tw, th] = TILES_2026.tiles[i];
        const dx = ((x + tw / 2) / TILES_2026.w - 0.5) * yw;
        const dy = ((y + th / 2) / TILES_2026.w - 0.5) * yw;
        const element = child as HTMLElement;
        if (i === LEAD) {
          const come = seg(p, 5.12, 5.5);
          element.style.transform = `translate3d(${mix(-dx, 0, settle) + dx * scatter * 2}px, ${mix(-dy, 0, settle) + dy * scatter * 2}px, ${(1 - come) * -900 + scatter * 500}px) rotateY(${(1 - come) * 180}deg) scale(${mix(1.9, 1, settle)})`;
          element.style.opacity = String(come > 0.5 ? 1 : 0);
          return;
        }
        const t = seg(p, 5.45 + i * 0.035, 5.72 + i * 0.035);
        const go = 1 - t + scatter;
        element.style.transform = `translate3d(${dx * go * 1.8}px, ${dy * go * 1.8}px, ${go * 520}px) rotateX(${-go * 40}deg) rotateY(${go * 50}deg)`;
        element.style.opacity = String(clamp(t * 2));
      });

    // Pull back from one card to all of them
    const out = seg(p, 6.45, 7);
    const small = spot.width * 0.5;
    const grid = wall.current!;
    grid.style.setProperty("--card", `${small}px`);
    const scale = mix(spot.width / small, 1, out);
    grid.style.left = `${spot.x}px`;
    grid.style.top = `${spot.y}px`;
    grid.style.transform = `translate(-50%, -50%) scale(${scale}) rotateX(${out * 34}deg) rotateZ(${out * -18}deg)`;
    grid.style.visibility = p > 6.15 ? "visible" : "hidden";
    grid.style.opacity = String(seg(p, 6.15, 6.45));
    [...grid.children].forEach((child, i) => {
      if (WALL[i] === THIS_YEAR.src) return;
      const ring = Math.max(
        Math.abs((i % 5) - 2),
        Math.abs(Math.floor(i / 5) - 1),
      );
      (child as HTMLElement).style.opacity = String(
        seg(out, (ring - 1) * 0.1, 0.25 + ring * 0.15),
      );
    });
    shade.current!.style.opacity = String(
      p < 5.5
        ? seg(p, 4.05, 4.25) * (1 - seg(p, 4.7, 4.95))
        : seg(p, 6.36, 6.62),
    );
  });

  return (
    <div className="f-set" aria-hidden="true">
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
      <div ref={every} className="f-prop f-tiles">
        <Tiles sheet={EVERY_TILE} />
      </div>
      <div ref={year} className="f-prop f-tiles">
        <Tiles sheet={TILES_2026} />
      </div>
      <div ref={wall} className="f-wall" style={vars({ "--card": "200px" })}>
        {WALL.map((src) => (
          <img key={src} src={src} alt="" />
        ))}
      </div>
      <div ref={shade} className="f-shade" />
    </div>
  );
}
