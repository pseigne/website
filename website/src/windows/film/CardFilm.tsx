// The finished card flies apart into its tiles, back to the sketch it came from,
// then puts itself together again and joins all the others.
import { useRef, type RefObject } from "react";
import { vars } from "../../library/kit";
import { clamp, mix, place, seg, useDraw, type Draw } from "./engine";

const CARD = "/images/coder-cards/01.webp";
const AT = "/projects/coder-cards/";
/** Each tile on the card: left, top, width, height, on a 1200 by 1120 card. */
const PIECES = [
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
];
const CW = 1200;
const CH = 1120.4;
/** Five across, three down. The middle one is the card you just saw. */
const WALL = [2, 3, 4, 5, 6, 7, 8, 1, 9, 10, 11, 12, 13, 14, 15];

export default function CardFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const card = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const pieces = useRef<HTMLDivElement>(null);
  const sketch = useRef<HTMLImageElement>(null);
  const persona = useRef<HTMLImageElement>(null);
  const wall = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);

  useDraw(draws, ({ p, w, h, open }) => {
    const spot = place(w, h, CW / CH);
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
    // Apart after the first scene, together again by the fourth.
    const apart = p < 1.5 ? seg(p, 0.05, 0.85) : 1 - seg(p, 2.05, 3);
    const arriving = p > 1.5;
    const enter = seg(open, 0, 1);
    const tilt = p < 1.5 ? 1 : 1 - seg(p, 2.4, 3);
    const away = seg(p, 3.04, 3.05);
    put(
      card.current!,
      spot.width,
      spot.height,
      `rotateX(${tilt * 9}deg) rotateY(${mix(-46, -17, enter) * tilt}deg) rotateZ(${tilt * 2}deg) scale(${mix(0.86, 1, enter)})`,
      1 - away,
    );
    plate.current!.style.opacity = String(
      arriving ? seg(p, 2.75, 2.95) : 1 - seg(p, 0.02, 0.25),
    );
    [...pieces.current!.children].forEach((child, i) => {
      const [x, y, pw, ph] = PIECES[i];
      // Pieces further from the middle leave first and travel further.
      const dx = (x + pw / 2 - CW / 2) / CW;
      const dy = (y + ph / 2 - CH / 2) / CH;
      const lag = ((i * 7) % 15) / 15;
      const go = clamp(apart * 1.5 - lag * 0.5);
      const t = go * go * (3 - 2 * go);
      const element = child as HTMLElement;
      const reach = spot.width * (arriving ? 1.35 : 1.25);
      element.style.transform = arriving
        ? `translate3d(${dx * reach * t}px, ${dy * reach * t}px, ${(300 - lag * 700) * t}px) rotateX(${(lag - 0.5) * 160 * t}deg) rotateY(${dx * 150 * t}deg)`
        : `translate3d(${dx * reach * t}px, ${dy * reach * t}px, ${(420 + lag * 420) * t}px) rotateX(${-dy * 70 * t}deg) rotateY(${dx * 80 * t}deg)`;
      element.style.opacity = String(clamp((1 - t) * 4));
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
    const tall = spot.height * 1.04;
    put(
      persona.current!,
      tall * (820 / 1630),
      tall,
      // It arrives from below, then drops back behind the tiles.
      `translate3d(0, ${(1 - rise) * h * 0.9}px, ${-leave * 1500}px) rotateY(${mix(70, -8, rise) - leave * 60}deg) rotateZ(${leave * 6}deg)`,
      clamp(rise * 3) * (1 - seg(p, 2.35, 2.75)),
    );

    // Pull back from one card to all of them
    const back = seg(p, 3.05, 4);
    const small = spot.width * (spot.wide ? 0.5 : 0.52);
    const grid = wall.current!;
    grid.style.setProperty("--card", `${small}px`);
    const scale = mix(spot.width / small, 1, back);
    grid.style.left = `${spot.x}px`;
    grid.style.top = `${spot.y}px`;
    grid.style.transform = `translate(-50%, -50%) scale(${scale}) rotateX(${back * 34}deg) rotateZ(${back * -18}deg)`;
    grid.style.visibility = away > 0 ? "visible" : "hidden";
    [...grid.children].forEach((child, i) => {
      if (WALL[i] === 1) return;
      const ring = Math.max(
        Math.abs((i % 5) - 2),
        Math.abs(Math.floor(i / 5) - 1),
      );
      (child as HTMLElement).style.opacity = String(
        seg(back, ring * 0.12, 0.3 + ring * 0.2),
      );
    });
    shade.current!.style.opacity = String(back);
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
        <div ref={plate} className="f-plate" />
        <div ref={pieces} className="f-pieces">
          {PIECES.map(([x, y, pw, ph]) => (
            <div
              key={`${x} ${y}`}
              style={{
                left: `${(x / CW) * 100}%`,
                top: `${(y / CH) * 100}%`,
                width: `${(pw / CW) * 100}%`,
                height: `${(ph / CH) * 100}%`,
                backgroundImage: `url(${CARD})`,
                backgroundSize: `${(CW / pw) * 100}% ${(CH / ph) * 100}%`,
                backgroundPosition: `${pw === CW ? 0 : (x / (CW - pw)) * 100}% ${(y / (CH - ph)) * 100}%`,
              }}
            />
          ))}
        </div>
      </div>
      <div ref={wall} className="f-wall" style={vars({ "--card": "200px" })}>
        {WALL.map((n) => (
          <img
            key={n}
            src={`/images/coder-cards/${String(n).padStart(2, "0")}.webp`}
            alt=""
          />
        ))}
      </div>
      <div ref={shade} className="f-shade" />
    </div>
  );
}
