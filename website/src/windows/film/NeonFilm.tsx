// Deciding what goes on Neon's site. The old headline's products come off the page, the
// page becomes one of many, and three panels turn from the old words to the new ones to
// the facts behind them. Then the brand's rules take over the whole window, and the
// live pages glide through it.
import { useRef, type RefObject } from "react";
import { clamp, mix, place, seg, useDraw, type Draw } from "./engine";

const AT = "/projects/neon-ai/";
/** The four products in the old headline. */
const LISTED = ["AI Teams", "Enterprise Agents", "AI Companions", "Avatars"];
const OLD_PAGES = ["Home", "About", "Demos", "News", "Patents", "Contact"];
/** The two menus that are new, and the pages in them. */
const MENUS = [
  ["Platform", "Private AI", "CCAI", "BrainForge"],
  [
    "Solutions",
    "Advising and planning",
    "Custom AI experts",
    "Document review",
    "Code personalization",
  ],
];
/** Each panel: what the old site said, what the new one says, and a fact beside it.
 *  All of it is wording from the two sites. */
const PANELS = [
  {
    old: "Create AI Personas with BrainForge",
    verb: "Forge",
    text: "BrainForge turns your documents, code and conversations into private expert models.",
    fact: "17",
    means: "granted patents in conversational AI",
  },
  {
    old: "CCAI, Collaborative Conversational Artificial Intelligence",
    verb: "Convene",
    text: "CCAI seats several experts in one conversation, and you if you want a seat.",
    fact: "2000",
    means: "the year Neon was founded, in Bellevue, Washington",
  },
  {
    old: "Local Bare-Metal, Unlimited Runs",
    verb: "Own",
    text: "It runs on your workstation, rack or private cloud.",
    fact: "$0",
    means: "in per-token fees on your own hardware",
  },
];
const STATUS = [
  ["Advising and planning", "Live at CU Boulder"],
  ["Coder Cards", "Free and public"],
  ["Code personalization", "In development"],
];
/** The brand's colors, and the one job each has. */
const JOBS = [
  ["#6b3fd6", "Purple", "something to press"],
  ["#19c2e6", "Cyan", "data"],
  ["#d92d48", "Red", "an error"],
];
/** Screenshots of the live site. The first three are one long homepage. The rest join
 *  them in rows of three. */
const LIVE = [
  "home",
  "forge",
  "teams",
  "brainforge",
  "ccai",
  "solutions",
  "research",
  "platform",
  "about",
];
/** Where each page sits in the rows: column, then row. The homepage is in the first column, beside the words. */
const SEATS = [
  [0, 1],
  [0, 0],
  [2, 0],
  [1, 0],
  [1, 1],
  [2, 1],
  [1, 2],
  [0, 2],
  [2, 2],
];
const PAGE = 1.6;
/** Lines like the ones on the site, and the ring some of them end in. */
const LINES = [
  "M620 -20C760 90 900 150 1460 150",
  "M560 -20C740 150 860 260 1460 262",
  "M500 20C700 160 800 330 1090 360",
  "M440 60C660 210 780 470 1460 480",
  "M400 150C620 280 760 590 1000 640",
  "M360 260C580 380 760 690 1460 700",
  "M320 380C560 500 720 820 1460 815",
];
const RINGS: Record<number, [number, number]> = {
  2: [1107, 364],
  4: [1017, 645],
};

export default function NeonFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const first = useRef<HTMLDivElement>(null);
  const update = useRef<HTMLImageElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const pages = useRef<HTMLDivElement>(null);
  const menus = useRef<HTMLDivElement>(null);
  const panels = useRef<HTMLDivElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const night = useRef<HTMLDivElement>(null);
  const lines = useRef<SVGSVGElement>(null);
  const live = useRef<HTMLDivElement>(null);
  const emblem = useRef<HTMLImageElement>(null);
  const type = useRef<HTMLDivElement>(null);
  const jobs = useRef<HTMLDivElement>(null);

  useDraw(draws, ({ p, w, h, open }) => {
    const spot = place(w, h, 1200 / 860);
    const width = spot.wide ? Math.min(w * 0.5, h * 0.95) : spot.width;
    const put = (
      element: HTMLElement,
      ww: number,
      hh: number,
      transform: string,
      opacity: number,
    ) => {
      element.style.width = `${ww}px`;
      element.style.height = `${hh}px`;
      element.style.left = `${spot.x - ww / 2}px`;
      element.style.top = `${spot.y - hh / 2}px`;
      element.style.transform = transform;
      element.style.opacity = String(opacity);
      element.style.visibility = opacity < 0.005 ? "hidden" : "visible";
    };
    /** The same, placed by its top left corner inside the picture's area. */
    const aw = spot.wide ? Math.min(w * 0.5, h * 1.05) : w * 0.9;
    const ah = spot.wide ? h * 0.76 : h * 0.54;
    const lay = (
      element: HTMLElement,
      x: number,
      y: number,
      ww: number,
      hh: number,
      transform: string,
      opacity: number,
    ) => {
      put(element, ww, hh, transform, opacity);
      element.style.left = `${spot.x - aw / 2 + x}px`;
      element.style.top = `${spot.y - ah / 2 + y}px`;
    };
    const gap = spot.wide ? 12 : 7;
    const font = spot.wide ? clamp(aw / 42, 13, 19) : 13;

    // Pages: the ones the site had, then two menus of new ones
    const across = spot.wide ? 6 : 3;
    const pw = (aw - gap * (across - 1)) / across;
    const ph = spot.wide ? ah * 0.27 : ah * 0.17;
    const under = (ph + gap) * (6 / across) + gap;
    const clear = seg(p, 2.05, 2.5);
    [...pages.current!.children].forEach((child, i) => {
      const t = seg(p, 1.28 + i * 0.05, 1.62 + i * 0.05);
      const element = child as HTMLElement;
      element.style.fontSize = `${font}px`;
      lay(
        element,
        (i % across) * (pw + gap),
        Math.floor(i / across) * (ph + gap),
        pw,
        ph,
        `translate3d(0, ${-clear * h * 0.7}px, ${(1 - t) * -500}px) rotateX(${(1 - t) * 60}deg)`,
        t * (1 - clear),
      );
    });
    const mw = (aw - gap) / 2;
    const rows = MENUS[1].length;
    const mh = (ah - under - gap * (rows - 1)) / rows;
    [...menus.current!.children].forEach((menu, m) =>
      [...menu.children].forEach((child, i) => {
        const wait = 1.36 + i * 0.06 + m * 0.05;
        const t = seg(p, wait, wait + 0.24);
        const element = child as HTMLElement;
        element.style.fontSize = `${font}px`;
        lay(
          element,
          m * (mw + gap),
          under + i * (mh + gap),
          mw,
          mh,
          `translate3d(${(1 - t) * (m ? 1 : -1) * 60}px, ${(1 - t) * -mh + clear * h * 0.8}px, 0) rotateX(${(1 - t) * -80}deg)`,
          clamp(t * 2) * (1 - clear),
        );
      }),
    );

    const enter = seg(open, 0, 1);
    const flat = seg(p, 0, 0.9);
    // The homepage shrinks until it is one page of the site.
    const shrink = seg(p, 1.05, 1.6);
    const tall = width / (1200 / 860);
    const small = pw / width;
    put(
      first.current!,
      width,
      tall,
      `translate3d(${shrink * (pw / 2 - aw / 2)}px, ${shrink * (ph / 2 - ah / 2)}px, 0) rotateY(${mix(mix(-50, -20, enter), 0, flat)}deg) rotateX(${mix(8, 0, flat)}deg) scale(${mix(1, small, shrink)})`,
      1 - seg(p, 1.5, 1.68),
    );
    // A diagonal edge, like the before and after tile
    const cut = mix(-30, 130, seg(p, 0.45, 0.98));
    update.current!.style.clipPath = `polygon(0 0, ${cut + 15}% 0, ${cut - 15}% 100%, 0 100%)`;
    [...words.current!.children].forEach((child, i) => {
      const rise = seg(p, 0.08 + i * 0.04, 0.32 + i * 0.04);
      const fall = seg(p, 0.45 + i * 0.05, 0.85 + i * 0.05);
      const side = i % 2 ? 1 : -1;
      const line = i < 2 ? -1 : 1;
      const element = child as HTMLElement;
      element.style.fontSize = `${width / 24}px`;
      put(
        element,
        width * 0.44,
        width * 0.13,
        `translate3d(${side * width * 0.25}px, ${line * width * 0.09 + fall * h}px, ${rise * 160}px) rotateZ(${side * (rise * 3 + fall * 40)}deg) rotateX(${(1 - rise) * 70}deg)`,
        clamp(rise * 2) * (1 - seg(fall, 0.8, 1)),
      );
    });

    // Three panels turn twice: old words, new words, facts. They leave for the rules.
    const facts = seg(p, 3.1, 3.75);
    const gone = seg(p, 4.05, 4.6);
    const tallest = (ah - gap * 2) / 3;
    const each = mix(tallest, ah * 0.19, facts);
    [...panels.current!.children].forEach((child, i) => {
      const come = seg(p, 2.12 + i * 0.06, 2.45 + i * 0.06);
      const one = seg(p, 2.55 + i * 0.08, 2.8 + i * 0.08);
      const two = seg(p, 3.12 + i * 0.1, 3.42 + i * 0.1);
      const turn = two > 0 ? two : one;
      const face = (one < 0.5 ? 0 : 1) + (two < 0.5 ? 0 : 1);
      const element = child as HTMLElement;
      element.style.fontSize = `${font}px`;
      lay(
        element,
        0,
        i * (each + gap),
        aw,
        each,
        `translate3d(${gone * w * 0.7}px, ${(1 - come) * h}px, ${Math.sin(Math.PI * turn) * 90}px) rotateX(${turn < 0.5 ? turn * 180 : turn * 180 - 180}deg)`,
        clamp(come * 3) * (1 - gone),
      );
      [...element.children].forEach((side, n) => {
        (side as HTMLElement).style.visibility =
          n === face && come > 0 && gone < 1 ? "visible" : "hidden";
      });
    });
    const from = ah * 0.57 + gap * 3;
    const line = (ah - from - gap * 2) / 3;
    [...status.current!.children].forEach((child, i) => {
      const t = seg(p, 3.5 + i * 0.08, 3.76 + i * 0.08);
      const element = child as HTMLElement;
      element.style.fontSize = `${font}px`;
      lay(
        element,
        0,
        from + i * (line + gap),
        aw,
        line,
        `translate3d(${gone * w * 0.7}px, ${(1 - t) * 90}px, 0)`,
        t * (1 - gone),
      );
    });

    // The rules: a sheet of blocks that runs to the window's edges
    const x0 = spot.wide ? Math.round(w * 0.47) : 0;
    const y0 = spot.wide ? 0 : Math.round(h * 0.42);
    const rw = w - x0;
    const rh = h - y0;
    const upper = rh * 0.56;
    const half = rw / 2;
    const fold = seg(p, 5.04, 5.5);
    const box = (
      element: HTMLElement,
      x: number,
      y: number,
      ww: number,
      hh: number,
      transform = "none",
    ) => {
      element.style.left = `${x}px`;
      element.style.top = `${y}px`;
      element.style.width = `${ww}px`;
      element.style.height = `${hh}px`;
      element.style.transform = transform;
      element.style.visibility = p > 4.05 ? "visible" : "hidden";
    };
    const slide = (i: number) => 1 - seg(p, 4.08 + i * 0.09, 4.6 + i * 0.09);
    // The dark block grows until it is the whole window, and its logo goes to the corner.
    const lift = `translateY(${-slide(0) * h * 1.05}px)`;
    box(
      night.current!,
      mix(x0, 0, fold),
      mix(y0, 0, fold),
      mix(half, w, fold),
      mix(upper, h, fold),
      lift,
    );
    night.current!.closest(".f-stage")!.toggleAttribute("data-brand", p > 5.4);
    const size = mix(Math.min(half, upper) * 0.56, 46, fold);
    const cx = mix(x0 + half / 2, 64 + 23, fold);
    const cy = mix(y0 + upper / 2, 56, fold);
    const spin = slide(0) * -120;
    box(
      emblem.current!,
      cx - size / 2,
      cy - size / 2,
      size,
      size,
      `${lift} rotate(${spin}deg)`,
    );
    // A phone's corner belongs to the title.
    emblem.current!.style.opacity = String(spot.wide ? 1 : 1 - fold);
    box(
      type.current!,
      x0 + half,
      y0,
      half,
      upper,
      `translateX(${(slide(1) + fold) * half * 1.05}px)`,
    );
    type.current!.style.fontSize = `${Math.min(half, upper * 1.2) / 10}px`;
    [...jobs.current!.children].forEach((child, i) => {
      const away = seg(p, 5.04 + i * 0.04, 5.4 + i * 0.04);
      box(
        child as HTMLElement,
        x0 + Math.round((rw / 3) * i),
        y0 + upper,
        Math.ceil(rw / 3) + 1,
        rh - upper + 1,
        `translateY(${(slide(2 + i) + away) * (rh - upper) * 1.05}px)`,
      );
    });

    [...lines.current!.children].forEach((child, i) => {
      const t = seg(p, 5.3 + i * 0.04, 5.8 + i * 0.04);
      const element = child as SVGGElement;
      const path = element.firstElementChild as SVGPathElement;
      path.style.strokeDashoffset = String(1 - t);
      element.style.visibility = t > 0 ? "visible" : "hidden";
      const ring = element.children[1] as SVGCircleElement | undefined;
      if (ring) ring.style.opacity = String(clamp((t - 0.9) * 10));
    });

    // The live pages. The headline fills the window, then the page backs off and
    // scrolls, then every page lines up in rows, then the homepage comes forward.
    const page = spot.wide ? Math.min(w * 0.55, h * 1.14) : w * 0.9;
    const middle = spot.wide ? w * 0.71 : w / 2;
    const level = spot.wide ? h / 2 : h * 0.71;
    const near = seg(p, 5.42, 5.96);
    const scroll = seg(p, 6.06, 6.46);
    const line3 = seg(p, 6.44, 6.94);
    const forth = seg(p, 7.08, 7.8);
    const pt = page / PAGE;
    const seat = spot.wide ? 0.66 : 0.6;
    const pitch = 14;
    [...live.current!.children].forEach((child, i) => {
      const element = child as HTMLElement;
      element.style.width = `${page}px`;
      element.style.height = `${pt}px`;
      element.style.left = `${middle - page / 2}px`;
      element.style.top = `${level - pt / 2}px`;
      const [col, row] = SEATS[i];
      // On the long homepage
      const stack = i < 3 ? i * (pt + pitch) - scroll * 2 * (pt + pitch) : 0;
      const big = mix(2.1, 1, near);
      const fromX = i < 3 ? (1 - near) * page * 0.5 : (col - 1) * page * 1.5;
      const fromY =
        i < 3 ? stack * big + (1 - near) * pt * 0.35 : (row - 1) * pt * 1.9;
      // In the rows, each column a little lower than the last
      const rowX =
        (col - (spot.wide ? 0 : 0.5)) * (page * seat + pitch) +
        (spot.wide ? w * 0.67 - middle : 0);
      const rowY = (row - 1) * (pt * seat + pitch) + col * pt * 0.12;
      const back = i === 0 ? 0 : forth;
      const x = mix(mix(fromX, rowX, line3), i === 0 ? 0 : rowX * 1.5, forth);
      const y = mix(mix(fromY, rowY, line3), i === 0 ? 0 : rowY * 1.5, forth);
      const scale = mix(mix(big, seat, line3), i === 0 ? 1 : seat, forth);
      const lean = line3 * (1 - forth);
      const seen =
        i < 3
          ? seg(p, 5.42, 5.6)
          : seg(p, 6.5 + (i - 3) * 0.03, 6.72 + (i - 3) * 0.03);
      element.style.transform = `translate3d(${x}px, ${y}px, ${-back * 500}px) rotateY(${lean * -16}deg) rotateX(${lean * 7}deg) scale(${scale})`;
      element.style.zIndex = i === 0 ? "2" : "1";
      const opacity = seen * (1 - seg(p, 7.1, 7.55) * (i === 0 ? 0 : 1));
      element.style.opacity = String(opacity);
      element.style.visibility = opacity < 0.005 ? "hidden" : "visible";
    });
  });
  return (
    <div className="f-set" aria-hidden="true">
      <div ref={first} className="f-prop f-site">
        <img src={`${AT}june-2026-hero.webp`} alt="" />
        <img ref={update} src={`${AT}summer-2026-hero.webp`} alt="" />
      </div>
      <div ref={words}>
        {LISTED.map((name) => (
          <div key={name} className="f-prop f-word">
            {name}
          </div>
        ))}
      </div>
      <div ref={pages}>
        {OLD_PAGES.map((name) => (
          <div key={name} className="f-prop f-page">
            {name}
          </div>
        ))}
      </div>
      <div ref={menus}>
        {MENUS.map(([menu, ...rest]) => (
          <div key={menu}>
            <div className="f-prop f-page" data-new="menu">
              {menu}
            </div>
            {rest.map((name) => (
              <div key={name} className="f-prop f-page" data-new="page">
                {name}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div ref={panels}>
        {PANELS.map(({ old, verb, text, fact, means }) => (
          <div key={verb} className="f-prop f-panel">
            <div>{old}</div>
            <div>
              <b>{verb}</b>
              <p>
                {text}
                <small>Before: “{old}”</small>
              </p>
            </div>
            <div>
              <b>{fact}</b>
              <p>{means}</p>
            </div>
          </div>
        ))}
      </div>
      <div ref={status}>
        {STATUS.map(([name, state]) => (
          <div key={name} className="f-prop f-status">
            <b>{name}</b>
            <span>{state}</span>
          </div>
        ))}
      </div>
      <div ref={jobs}>
        {JOBS.map(([color, name, job]) => (
          <div
            key={name}
            className="f-block f-job"
            style={{ background: color }}
          >
            <b>{name}</b>
            <span>means {job}</span>
          </div>
        ))}
      </div>
      <div ref={type} className="f-block f-type">
        <b>Aa</b>
        <span>Unbounded</span>
      </div>
      <div ref={night} className="f-block f-night" />
      <svg
        ref={lines}
        className="f-lines"
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMid slice"
      >
        {LINES.map((d, i) => (
          <g key={d} data-lit={i in RINGS || undefined}>
            <path d={d} pathLength={1} strokeDasharray={1} />
            {RINGS[i] && <circle cx={RINGS[i][0]} cy={RINGS[i][1]} r={17} />}
          </g>
        ))}
      </svg>
      <div ref={live} className="f-live">
        {LIVE.map((name) => (
          <img key={name} src={`${AT}live/${name}.webp`} alt="" />
        ))}
      </div>
      <img
        ref={emblem}
        className="f-block"
        src="/images/neon-brand/emblem.svg"
        alt=""
      />
    </div>
  );
}
