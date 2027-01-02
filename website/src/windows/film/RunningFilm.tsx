// The race videos fill the window and play by themselves. Scrolling slides the next one in.
import { useEffect, useRef, type RefObject } from "react";
import { clamp, mix, seg, still, useDraw, type Draw } from "./engine";
import { setAt } from "./float";
import { Footage, type Clip } from "./RunningFootage";
import "./athletics.css";

const GROUND = "23,17,15";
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
/** The place in the window that whoever the shot follows should be near, and how big. */
type View = {
  x: number;
  y: number;
  zoom: number;
  /** How far the picture may start from the left, where words cover it. */
  slack?: number;
};

const line = (x: number, a: number, b: number) => clamp((x - a) / (b - a));
/** The video of each scene, and where whoever it follows should be: across and down as
 *  parts of the picture, then how much bigger than the window it is. */
const SCREENS: [clip: Clip, x: number, y: number, zoom: number][] = [
  ["start", 0.5, 0.4, 1],
  ["teams", 0.64, 0.44, 1],
  ["race", 0.68, 0.42, 1.12],
  ["woods", 0.68, 0.45, 1.08],
];
/** What I made stands in front of the last one. */
const LAST = SCREENS.length - 1;

export default function RunningFilm({
  draws,
}: {
  draws: RefObject<Set<Draw>>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reels = useRef<HTMLDivElement>(null);
  const made = useRef<HTMLDivElement>(null);
  const footage = useRef<Footage | null>(null);
  const grain = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const element = canvas.current!;
    const film = new Footage(
      reels.current!,
      () => element.dispatchEvent(new Event("film-wake", { bubbles: true })),
      !still(),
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

  useDraw(draws, ({ p, w, h, open, hero }) => {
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
    // A tall window shows less of the picture, so I go further to the left in it.
    const tall = h > w ? 0.1 : 0;

    /** Fills a box with a video, cropped around whoever the shot follows. */
    const show = (clip: Clip, box: Box, view: View) => {
      const frame = film.at(clip);
      if (!frame) return null;
      const scale = Math.max(box.w / 960, box.h / 540) * view.zoom;
      const fw = 960 * scale;
      const fh = 540 * scale;
      const x = clamp(
        view.x - frame.fx * fw,
        box.x + box.w - fw,
        box.x + (view.slack ?? 0),
      );
      const y = clamp(view.y - frame.fy * fh, box.y + box.h - fh, box.y);
      g.drawImage(frame.picture, x, y, fw, fh);
      return { ...frame, x, y, scale };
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

    // On a phone the picture is under the words.
    const listed = clamp(1 - Math.abs(p - 1) * 1.6);
    const top = wide
      ? 0
      : h * mix(mix(0.36, h < 640 ? 0.54 : 0.46, listed), 0.46, hero);
    const box: Box = { x: 0, y: top, w, h: h - top };
    const at = Math.min(p, LAST);
    const from = Math.floor(at);
    const slide = seg(at - from, 0.12, 0.88);
    const screen = (i: number, zoom = 1) => {
      const [clip, x, y, close] = SCREENS[i];
      return show(clip, box, {
        x: w * (wide ? (i ? x - (i > 1 ? tall : 0) : mix(x, 0.7, hero)) : 0.5),
        y: box.y + box.h * y,
        zoom: close * zoom,
        slack: wide
          ? w * (0.26 - (i > 1 ? tall * 1.4 : 0)) * (i ? 1 : hero)
          : 0,
      });
    };
    // The next video slides over this one, and both keep moving a little underneath.
    g.save();
    g.translate(-w * 0.3 * slide, 0);
    const shown = open > 0 && screen(from, 1 + 0.12 * hero);
    g.restore();
    if (slide > 0) {
      const edge = w * (1 - slide);
      g.save();
      g.beginPath();
      g.rect(edge, box.y, w - edge, box.h);
      g.clip();
      g.translate(edge * 0.4, 0);
      // Keeps the part of the picture that shows from running out on the left.
      g.fillStyle = `rgb(${GROUND})`;
      g.fillRect(-w, 0, w * 3, h);
      screen(from + 1);
      g.restore();
    }

    // Which one is me
    const tag =
      shown && from === 0 && shown.shot === 0
        ? (1 - seg(hero, 0, 0.2)) *
          (1 - line(p, 0, 0.1)) *
          (1 - line(shown.second, 2.2, 2.5))
        : 0;
    if (shown && tag > 0) {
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

    // Dark behind the words
    if (wide) {
      const beside = Math.max(hero, seg(p, 0.05, 0.5));
      shade(
        [0, 0],
        [w * 0.72, 0],
        [
          [0, 1],
          [0.37, 1],
          [0.62, 0.62],
          [1, 0],
        ],
        beside,
      );
      shade(
        [0, h],
        [0, h * 0.35],
        [
          [0, 0.92],
          [0.42, 0.74],
          [1, 0],
        ],
        1 - beside,
      );
    } else
      shade(
        [0, top],
        [0, top + h * 0.2],
        [
          [0, 1],
          [0.3, 0.7],
          [1, 0],
        ],
        1,
      );
    // The last video goes dark behind what I made.
    const night = seg(p, 3.1, 3.7);
    if (night > 0) {
      g.fillStyle = `rgba(${GROUND},${night * 0.82})`;
      g.fillRect(0, 0, w, h);
    }

    // A little grain, since the video is smaller than the window
    if (grain.current) {
      g.fillStyle = g.createPattern(grain.current, "repeat")!;
      g.fillRect(0, 0, w, h);
    }

    const room = h * (h > 640 ? 0.455 : 0.63);
    [...made.current!.children].forEach((child, i) => {
      const t = seg(p, 3.3 + i * 0.1, 3.8 + i * 0.1);
      const [x, y, part] = (wide ? WIDE : TALL)[i];
      const ratio = MADE[i][1];
      const unit = wide ? Math.min(w, h * 1.75) : Math.min(w, (h - room) * 1.3);
      const mw = part * unit;
      const top = wide
        ? y * h
        : Math.min(mix(room, h, y), h - 12 - mw / ratio / 2);
      // They come up from below, one after another.
      const size = mix(0.86, 1, t);
      setAt(
        child,
        [x * w, top + (1 - t) * h * 0.6, mw, mw / ratio],
        `scale(${size}) rotate(${(1 - t) * (i % 2 ? 7 : -7)}deg)`,
        clamp(t * 4),
      );
    });
    return film.rest();
  });
  return (
    <div className="f-set">
      <div ref={reels} className="f-reels" aria-hidden="true" />
      <canvas
        ref={canvas}
        className="f-canvas"
        role="img"
        aria-label="Videos of me racing for Wisconsin on the track and in cross country, and of two teams after a race. One of them has the Big Ten trophy and shirts that say 2024 men’s cross country champions."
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
