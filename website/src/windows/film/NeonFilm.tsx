// Deciding what goes on Neon's site. The old headline's products come off the page, the
// page becomes one of many, and three panels turn from the old words to the new ones to
// the facts behind them. Then the brand's rules take over the whole window, and the
// live pages glide through it.
import { useRef, type RefObject } from "react";
import {
  Award,
  House,
  Mail,
  Newspaper,
  Play,
  ScrollText,
  Users,
} from "lucide-react";
import { clamp, mix, place, seg, useDraw, type Draw } from "./engine";
import NeonBackground from "./NeonBackground";

const AT = "/projects/neon-ai/";
/** The four products in the old headline. */
const LISTED = ["AI Teams", "Enterprise Agents", "AI Companions", "Avatars"];
const OLD_PAGES = [
  ["Home", House],
  ["About", Users],
  ["Demos", Play],
  ["News", Newspaper],
  ["Patents", ScrollText],
  ["Contact", Mail],
] as const;
/** The two menus that are new, with each page's picture from the site's own menu. */
const MENUS = [
  {
    menu: "Platform",
    pages: [
      ["CCAI", "ccai"],
      ["BrainForge", "brainforge"],
      ["Private AI", "private-ai"],
    ],
  },
  {
    menu: "Solutions",
    pages: [
      ["Advising and planning", "advising"],
      ["Custom AI experts", "experts"],
      ["Document review", "review"],
      ["Code personalization", "code"],
    ],
  },
];
/** Each panel: what the old site said, what the new one says and its picture there, and a
 *  fact with a small chart of it. All of it is wording from the two sites. */
const PANELS = [
  {
    old: "Create AI Personas with BrainForge",
    verb: "Forge",
    art: "forge",
    text: "BrainForge turns your documents into private expert models.",
    fact: "17",
    means: "granted patents",
    Chart: Patents,
  },
  {
    old: "CCAI, Collaborative Conversational Artificial Intelligence",
    verb: "Convene",
    art: "convene",
    text: "CCAI seats several experts in one conversation.",
    fact: "2000",
    means: "the year Neon was founded",
    Chart: Years,
  },
  {
    old: "Local Bare-Metal, Unlimited Runs",
    verb: "Own",
    art: "own",
    text: "It runs on your workstation, rack or private cloud.",
    fact: "$0",
    means: "in per-token fees on your own hardware",
    Chart: Fees,
  },
];
const STATUS = [
  ["Advising and planning", "Live at CU Boulder", `${AT}art/advising.webp`],
  ["Coder Cards", "Free and public", "/images/coder-cards/card-v2.webp"],
  ["Code personalization", "In development", `${AT}art/code.webp`],
];
/** One seal for each patent. */
function Patents() {
  return (
    <div className="f-seals">
      {Array.from({ length: 17 }, (_, i) => (
        <Award key={i} />
      ))}
    </div>
  );
}
/** A mark for every year from 2000 to 2026. */
function Years() {
  return (
    <svg viewBox="0 0 200 84" className="f-chart">
      {Array.from({ length: 27 }, (_, i) => (
        <path
          key={i}
          d={`M${10 + i * 6.92} 58v${i % 26 ? -14 : -36}`}
          stroke={i % 26 ? "#6b3fd6" : "#19c2e6"}
          strokeWidth={i % 26 ? 2.5 : 4}
        />
      ))}
      <text x="8" y="78">
        2000
      </text>
      <text x="192" y="78" textAnchor="end">
        2026
      </text>
    </svg>
  );
}
/** A fee for every question climbs. Your own hardware does not. */
function Fees() {
  return (
    <svg viewBox="0 0 200 84" className="f-chart">
      <path d="M10 68C80 66 140 46 190 12" stroke="#d92d48" strokeWidth="4" />
      <path d="M10 74H190" stroke="#19c2e6" strokeWidth="4" />
      <text x="10" y="20">
        Pay per token
      </text>
      <text x="190" y="66" textAnchor="end">
        Neon
      </text>
    </svg>
  );
}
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

    // Pages: the ones the site had, then two menus of new ones with their pictures
    const across = spot.wide ? 6 : 3;
    const pw = (aw - gap * (across - 1)) / across;
    const ph = spot.wide ? 58 : 32;
    const clear = seg(p, 2.05, 2.5);
    const name = spot.wide ? 40 : 24;
    const title = spot.wide ? 38 : 0;
    // The pictures are as large as the height that is left allows.
    let top = (ph + gap) * (6 / across);
    const room = ah - top - (title + name) * 2 - gap;
    const wants = MENUS.map(
      ({ pages: { length: n } }, m) =>
        ((aw - gap * (n - 1)) / n) * (m ? 392 / 459 : 385 / 620),
    );
    const fit = Math.min(1, room / (wants[0] + wants[1]));
    const above = spot.wide ? (room - (wants[0] + wants[1]) * fit) / 2 : 0;
    top += above;
    [...pages.current!.children].forEach((child, i) => {
      const t = seg(p, 1.28 + i * 0.05, 1.62 + i * 0.05);
      const element = child as HTMLElement;
      element.style.fontSize = `${Math.min(font, 15)}px`;
      lay(
        element,
        (i % across) * (pw + gap),
        above + Math.floor(i / across) * (ph + gap),
        pw,
        ph,
        `translate3d(0, ${-clear * h * 0.7}px, ${(1 - t) * -500}px) rotateX(${(1 - t) * 60}deg)`,
        t * (1 - clear),
      );
    });
    [...menus.current!.children].forEach((menu, m) => {
      const [head, ...cards] = [...menu.children] as HTMLElement[];
      const each = (aw - gap * (cards.length - 1)) / cards.length;
      const tall = wants[m] * fit + (m && !spot.wide ? 36 : name);
      const show = (element: HTMLElement, wait: number, ...at: number[]) => {
        const t = seg(p, wait, wait + 0.24);
        element.style.fontSize = `${Math.min(font, 16)}px`;
        lay(
          element,
          at[0],
          at[1],
          at[2],
          at[3],
          `translate3d(${(1 - t) * (m ? 1 : -1) * 60}px, ${(1 - t) * 60 + clear * h * 0.8}px, 0) scale(${mix(0.86, 1, t)})`,
          clamp(t * 2) * (1 - clear) * (at[3] ? 1 : 0),
        );
      };
      show(head, 1.36 + m * 0.14, 0, top, aw, title);
      cards.forEach((element, i) =>
        show(
          element,
          1.42 + m * 0.14 + i * 0.05,
          i * (each + gap),
          top + title,
          each,
          tall,
        ),
      );
      top += title + tall + gap;
    });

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
      `translate3d(${shrink * (pw / 2 - aw / 2)}px, ${shrink * (above + ph / 2 - ah / 2)}px, 0) rotateY(${mix(mix(-50, -20, enter), 0, flat)}deg) rotateX(${mix(8, 0, flat)}deg) scale(${mix(1, small, shrink)})`,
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

    // Three panels turn twice: old words, new words with their picture, facts. They sit
    // side by side like the cards on the site, or in rows on a phone.
    const facts = seg(p, 3.1, 3.75);
    const gone = seg(p, 4.05, 4.6);
    const col = (aw - gap * 2) / 3;
    const tallest = spot.wide
      ? Math.min(ah * 0.86, col * 1.62)
      : (ah - gap * 2) / 3;
    const short = spot.wide ? Math.min(ah * 0.5, 300) : ah * 0.19;
    const each = mix(tallest, short, facts);
    const lower = spot.wide ? Math.min(ah * 0.42, 250) : 0;
    const from = spot.wide
      ? mix((ah - tallest) / 2, (ah - short - lower - gap) / 2, facts)
      : 0;
    [...panels.current!.children].forEach((child, i) => {
      const come = seg(p, 2.12 + i * 0.06, 2.45 + i * 0.06);
      const one = seg(p, 2.55 + i * 0.08, 2.8 + i * 0.08);
      const two = seg(p, 3.12 + i * 0.1, 3.42 + i * 0.1);
      const turn = two > 0 ? two : one;
      const face = (one < 0.5 ? 0 : 1) + (two < 0.5 ? 0 : 1);
      const element = child as HTMLElement;
      element.style.fontSize = `${font}px`;
      const angle = turn < 0.5 ? turn * 180 : turn * 180 - 180;
      lay(
        element,
        spot.wide ? i * (col + gap) : 0,
        spot.wide ? from : i * (each + gap),
        spot.wide ? col : aw,
        each,
        `translate3d(${gone * w * 0.7}px, ${(1 - come) * h}px, ${Math.sin(Math.PI * turn) * 90}px) ${spot.wide ? "rotateY" : "rotateX"}(${angle}deg)`,
        clamp(come * 3) * (1 - gone),
      );
      [...element.children].forEach((side, n) => {
        (side as HTMLElement).style.visibility =
          n === face && come > 0 && gone < 1 ? "visible" : "hidden";
      });
    });
    const under = ah * 0.57 + gap * 3;
    const line = (ah - under - gap * 2) / 3;
    [...status.current!.children].forEach((child, i) => {
      const t = seg(p, 3.5 + i * 0.08, 3.76 + i * 0.08);
      const element = child as HTMLElement;
      element.style.fontSize = `${font}px`;
      lay(
        element,
        spot.wide ? i * (col + gap) : 0,
        spot.wide ? from + short + gap : under + i * (line + gap),
        spot.wide ? col : aw,
        spot.wide ? lower : line,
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

    // The site's own background draws itself in.
    const [, marks, flow] = lines.current!.children;
    lines.current!.style.visibility = p > 5.2 ? "visible" : "hidden";
    (marks as SVGGElement).style.opacity = String(seg(p, 5.45, 5.9));
    [...flow.children].forEach((child, i) => {
      const t = seg(p, 5.24 + i * 0.02, 5.7 + i * 0.02);
      const [path, ring] = child.children as unknown as SVGElement[];
      path.style.strokeDashoffset = String(1 - t);
      path.style.opacity = t > 0 ? "1" : "0";
      if (ring) ring.style.opacity = String(clamp((t - 0.9) * 10));
    });

    // The live pages. The headline fills the window, then the page backs off and
    // scrolls, then every page lines up in rows, then the homepage comes forward.
    const page = spot.wide ? Math.min(w * 0.53, h * 1.14) : w * 0.9;
    const middle = spot.wide ? w * 0.69 : w / 2;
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
        {OLD_PAGES.map(([name, Icon]) => (
          <div key={name} className="f-prop f-page">
            <Icon size={18} />
            {name}
          </div>
        ))}
      </div>
      <div ref={menus}>
        {MENUS.map(({ menu, pages }) => (
          <div key={menu}>
            <div className="f-prop f-menu">{menu}</div>
            {pages.map(([name, art]) => (
              <div key={name} className="f-prop f-new">
                <img src={`${AT}art/${art}.webp`} alt="" />
                <span>{name}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div ref={panels}>
        {PANELS.map(({ old, verb, art, text, fact, means, Chart }) => (
          <div key={verb} className="f-prop f-panel">
            <div>“{old}”</div>
            <div>
              <img src={`${AT}art/${art}.webp`} alt="" />
              <div>
                <b>{verb}</b>
                <p>{text}</p>
              </div>
            </div>
            <div>
              <Chart />
              <div>
                <b>{fact}</b>
                <p>{means}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div ref={status}>
        {STATUS.map(([name, state, picture], i) => (
          <div key={name} className="f-prop f-status">
            <img src={picture} alt="" />
            <div>
              <b>{name}</b>
              <span data-building={i === 2 || undefined}>{state}</span>
            </div>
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
      <NeonBackground ref={lines} />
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
