// Deciding what goes on Neon's site. The old page becomes one of many, and the pictures of
// the new ones, the products and the facts behind them float past. Then the brand's rules take over the whole window, and the
// live pages glide through it.
import { useRef, type ReactNode, type RefObject } from "react";
import { Award } from "lucide-react";
import { clamp, mix, place, seg, still, useDraw, type Draw } from "./engine";
import NeonBackground from "./NeonBackground";

const AT = "/projects/neon-ai/";
const OLD_PAGES = ["Home", "About", "Demos", "News", "Patents", "Contact"];
/** A picture that floats: its middle and its width, as parts of the area it floats in, and
 *  its height for its width. One spot for a wide window and one for a phone. */
type Float = { wide: Place; phone: Place; tilt: number };
type Place = [x: number, y: number, width: number];
const art = (name: string) => `${AT}float/${name}.webp`;
/** The new pages, with each one's picture from the site's own menu. Products come first. */
const NEW_PAGES: (Float & { name: string; art: string; tall: number })[] = [
  {
    name: "CCAI",
    art: "ccai",
    tall: 337 / 346,
    wide: [0.23, 0.35, 0.36],
    phone: [0.23, 0.3, 0.36],
    tilt: -3,
  },
  {
    name: "BrainForge",
    art: "brainforge",
    tall: 337 / 497,
    wide: [0.74, 0.32, 0.44],
    phone: [0.74, 0.29, 0.46],
    tilt: 3,
  },
  {
    name: "Private AI",
    art: "private-ai",
    tall: 385 / 561,
    wide: [0.52, 0.8, 0.46],
    phone: [0.5, 0.735, 0.5],
    tilt: -2,
  },
  {
    name: "Advising and planning",
    art: "advising",
    tall: 369 / 436,
    wide: [0.23, 0.27, 0.36],
    phone: [0.24, 0.23, 0.38],
    tilt: -2,
  },
  {
    name: "Custom AI experts",
    art: "experts",
    tall: 341 / 424,
    wide: [0.75, 0.24, 0.36],
    phone: [0.76, 0.23, 0.38],
    tilt: 2,
  },
  {
    name: "Document review",
    art: "review",
    tall: 352 / 409,
    wide: [0.27, 0.77, 0.29],
    phone: [0.24, 0.735, 0.33],
    tilt: 3,
  },
  {
    name: "Code personalization",
    art: "code",
    tall: 266 / 414,
    wide: [0.75, 0.74, 0.42],
    phone: [0.75, 0.735, 0.44],
    tilt: -2,
  },
];
/** Each product: what the old site called it, and the verb, sentence and picture it has now.
 *  All of it is wording from the two sites. */
const PRODUCTS = [
  {
    old: "Create AI Personas with BrainForge",
    verb: "Forge",
    art: "forge",
    text: "BrainForge turns your documents into private expert models.",
  },
  {
    old: "CCAI, Collaborative Conversational Artificial Intelligence",
    verb: "Convene",
    art: "convene",
    text: "CCAI seats several experts in one conversation.",
  },
  {
    old: "Local Bare-Metal, Unlimited Runs",
    verb: "Own",
    art: "own",
    text: "It runs on your workstation, rack or private cloud.",
  },
];
const FACTS = [
  { fact: "17", means: "granted patents", Chart: Patents },
  { fact: "2000", means: "the year Neon was founded", Chart: Years },
  { fact: "$0", means: "in per-token fees on your own hardware", Chart: Fees },
];
const STATUS: (Float & {
  name: string;
  state: string;
  src: string;
  tall: number;
})[] = [
  {
    name: "Coder Cards",
    state: "Free and public",
    src: "/images/coder-cards/card-v2.webp",
    tall: 1400 / 1500,
    wide: [0.28, 0.28, 0.5],
    phone: [0.27, 0.24, 0.5],
    tilt: -4,
  },
  {
    name: "Advising and planning",
    state: "Live at CU Boulder",
    src: art("advising"),
    tall: 369 / 436,
    wide: [0.77, 0.27, 0.34],
    phone: [0.77, 0.23, 0.36],
    tilt: 3,
  },
  {
    name: "Code personalization",
    state: "In development",
    src: art("code"),
    tall: 266 / 414,
    wide: [0.5, 0.79, 0.4],
    phone: [0.5, 0.72, 0.36],
    tilt: -2,
  },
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
    <svg viewBox="0 0 200 60" className="f-chart">
      {Array.from({ length: 27 }, (_, i) => (
        <path
          key={i}
          d={`M${4 + i * 7.38} 38v${i % 26 ? -14 : -34}`}
          stroke={i % 26 ? "#a78bfa" : "#19c2e6"}
          strokeWidth={i % 26 ? 2.5 : 4}
        />
      ))}
      <text x="2" y="56">
        2000
      </text>
      <text x="198" y="56" textAnchor="end">
        2026
      </text>
    </svg>
  );
}
/** A fee for every question climbs. Your own hardware does not. */
function Fees() {
  return (
    <svg viewBox="0 0 200 84" className="f-chart">
      <path d="M4 70C76 68 138 46 194 8" stroke="#ff6b81" strokeWidth="4" />
      <path d="M4 78H196" stroke="#19c2e6" strokeWidth="4" />
      <text x="26" y="34">
        Pay per token
      </text>
      <text x="196" y="68" textAnchor="end">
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
/** What Neon's site and demos looked like next to each other, all taken from the live pages. */
const LOGOS = [
  ["site", "#000000"],
  ["compare", "#fcf8f5"],
  ["shield", "#191c22"],
  ["ccai", "#0a0d13"],
];
const GRADIENTS = [
  ["#33c6f3", "#ab63d6"],
  ["#0d7a86", "#6b3aa8"],
  ["#4ecad6", "#c084e0"],
  ["#5558e3", "#7c4fe8"],
];
const FONTS = [
  ["inter", "#0f0f0f"],
  ["geist", "#f1f1fc"],
  ["system", "#191b1f"],
];
const MIXED = [LOGOS.slice(0, 2), LOGOS.slice(2), GRADIENTS, FONTS];
/** The live homepage, in the three parts it stops at. */
const HOME = ["home", "forge", "teams"];
/** The pages that open around it. */
const PAGES = [
  ["platform", "neon.ai/platform"],
  ["brainforge", "neon.ai/platform/brainforge"],
  ["ccai", "neon.ai/platform/ccai"],
  ["solutions", "neon.ai/solutions"],
  ["research", "neon.ai/research"],
];
/** A screenshot's height for its width. */
const PAGE = 680 / 1280;

/** A browser window. */
const Browser = ({ url, children }: { url: string; children: ReactNode }) => (
  <div className="f-prop f-browser">
    <div className="f-bar">
      <i />
      <i />
      <i />
      <span>{url}</span>
    </div>
    <div className="f-view">{children}</div>
  </div>
);
export default function NeonFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const first = useRef<HTMLDivElement>(null);
  const update = useRef<HTMLImageElement>(null);
  const facts = useRef<HTMLDivElement>(null);
  const pages = useRef<HTMLDivElement>(null);
  const menus = useRef<HTMLDivElement>(null);
  const panels = useRef<HTMLDivElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const mixed = useRef<HTMLDivElement>(null);
  const night = useRef<HTMLDivElement>(null);
  const lines = useRef<SVGSVGElement>(null);
  const live = useRef<HTMLDivElement>(null);
  const home = useRef<HTMLDivElement>(null);
  const emblem = useRef<HTMLImageElement>(null);
  const type = useRef<HTMLDivElement>(null);
  const jobs = useRef<HTMLDivElement>(null);

  useDraw(draws, ({ p: at, w, h, open, stop, time }) => {
    // The logos that didn't match are one extra scene the other pictures wait through.
    const p = at < 4 ? at : Math.max(4, at - 1);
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
    const aw = spot.wide
      ? Math.min(w * 0.5, h * 1.05, (w - 66 - spot.x) * 2)
      : w * 0.9;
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

    // Everything in the next three scenes floats: it drifts a little by itself, and what
    // is nearer moves further as you scroll.
    const calm = still();
    const drift = (i: number, size: number) =>
      calm ? 0 : Math.sin(time * 0.7 + i * 2.1) * size;
    const float = (
      element: HTMLElement,
      i: number,
      [x, y, wide]: Place,
      ratio: number,
      tilt: number,
      come: number,
      leave: number,
    ) => {
      // A short window makes them smaller, so that each one stays whole.
      const tallest = ah / 2 - font * 3.4;
      const ww = Math.min(aw * wide, tallest / ratio, 330);
      const near = 0.6 + (i % 3) * 0.35;
      element.style.fontSize = `${font}px`;
      put(
        element,
        ww,
        ww * ratio,
        `translate3d(${(x - 0.5) * aw}px, ${(y - 0.5) * ah + (1 - come) * h * 0.5 * near - leave * h * 0.7 * near + drift(i, 7)}px, 0) rotateZ(${tilt + (1 - come) * tilt * 4 + drift(i + 1, 0.8)}deg) scale(${mix(0.7, 1, come)})`,
        clamp(come * 1.6) * (1 - clamp(leave * 1.5)),
      );
    };

    // Pages: the ones the site had, then a picture for each new one. The products come
    // first, and one more scroll brings what people build with them.
    const clear = seg(p, 2.05, 2.5);
    const swap = stop(2);
    const row = spot.wide ? 34 : 22;
    [...pages.current!.children].forEach((child, i) => {
      const t = seg(p, 1.28 + i * 0.05, 1.62 + i * 0.05);
      const element = child as HTMLElement;
      element.style.fontSize = `${spot.wide ? clamp(aw / 34, 14, 19) : 13}px`;
      lay(
        element,
        (i * aw) / 6,
        0,
        aw / 6,
        row,
        `translate3d(0, ${-clear * h * 0.4 + (1 - t) * 30}px, 0)`,
        t * (1 - clear) * (1 - clamp(swap * 2.5)),
      );
    });
    [...menus.current!.children].forEach((child, i) => {
      const { wide, phone, tall, tilt } = NEW_PAGES[i];
      const build = i > 2;
      const n = build ? i - 3 : i;
      float(
        child as HTMLElement,
        i,
        spot.wide ? wide : phone,
        tall,
        tilt,
        build
          ? seg(swap, 0.35 + n * 0.08, 0.76 + n * 0.08)
          : seg(p, 1.42 + n * 0.08, 1.8 + n * 0.08),
        build ? clear : seg(swap, n * 0.08, 0.5 + n * 0.08),
      );
    });

    const enter = seg(open, 0, 1);
    const flat = seg(p, 0, 0.9);
    // The homepage shrinks until it is one page of the site.
    const shrink = seg(p, 1.05, 1.6);
    const tall = width / (1200 / 860);
    put(
      first.current!,
      width,
      tall,
      `translate3d(${(shrink * -aw * 5) / 12}px, ${shrink * (row / 2 - ah / 2)}px, 0) rotateY(${mix(mix(-50, -20, enter), 0, flat)}deg) rotateX(${mix(8, 0, flat)}deg) scale(${mix(1, aw / 6 / width, shrink)})`,
      1 - seg(p, 1.4, 1.62),
    );
    // A diagonal edge, like the before and after tile
    const cut = mix(-30, 130, seg(p, 0.45, 0.98));
    update.current!.style.clipPath = `polygon(0 0, ${cut + 15}% 0, ${cut - 15}% 100%, 0 100%)`;

    // Three products, one under the other and going from side to side. What the old site
    // called each one floats up first, and what it says now takes its place.
    const done = seg(p, 3.05, 3.5);
    [...panels.current!.children].forEach((child, i) => {
      const come = seg(p, 2.14 + i * 0.05, 2.42 + i * 0.05);
      const turn = seg(p, 2.52 + i * 0.09, 2.84 + i * 0.09);
      const element = child as HTMLElement;
      const each = ah / 3;
      element.style.fontSize = `${font}px`;
      lay(
        element,
        spot.wide ? (i % 2 ? aw * 0.08 : 0) : 0,
        i * each,
        spot.wide ? aw * 0.92 : aw,
        each,
        `translate3d(0, ${(1 - come) * h * 0.6 - done * h * (0.5 + i * 0.15) + drift(i, 5)}px, 0)`,
        clamp(come * 2) * (1 - clamp(done * 1.4)),
      );
      const [before, picture, after] = [...element.children] as HTMLElement[];
      before.style.opacity = String(1 - clamp(turn * 2.2));
      before.style.transform = `translate3d(0, ${-turn * 50}px, 0) rotateZ(${i % 2 ? 2 : -2}deg)`;
      const side = i % 2 ? 1 : -1;
      picture.style.opacity = after.style.opacity = String(
        clamp(turn * 2 - 0.8),
      );
      picture.style.transform = `translate3d(${side * (1 - turn) * 90}px, ${drift(i + 4, 4)}px, 0) rotateZ(${side * (2 + (1 - turn) * 10)}deg)`;
      after.style.transform = `translate3d(${-side * (1 - turn) * 60}px, 0, 0)`;
    });

    // Three facts, then three projects and how far along each one is.
    const gone = seg(at, 4.05, 4.6);
    const next = stop(4);
    [...facts.current!.children].forEach((child, i) => {
      const come = seg(p, 3.3 + i * 0.1, 3.7 + i * 0.1);
      const leave = seg(next, i * 0.08, 0.5 + i * 0.08);
      const element = child as HTMLElement;
      const each = ah / 3;
      const ww = spot.wide ? Math.min(aw * 0.86, 560) : aw;
      element.style.fontSize = `${font}px`;
      lay(
        element,
        spot.wide ? ((aw - ww) * i) / 2 : 0,
        i * each,
        ww,
        each,
        `translate3d(0, ${(1 - come) * h * 0.5 - leave * h * (0.6 + i * 0.1) + drift(i, 5)}px, 0)`,
        clamp(come * 1.6) * (1 - clamp(leave * 1.5)),
      );
    });
    [...status.current!.children].forEach((child, i) => {
      const { wide, phone, tall, tilt } = STATUS[i];
      float(
        child as HTMLElement,
        i,
        spot.wide ? wide : phone,
        tall,
        tilt,
        seg(next, 0.35 + i * 0.1, 0.76 + i * 0.1),
        gone,
      );
    });

    // Four rows of things that should have matched. They leave as the rules slide in.
    const names = spot.wide ? 34 : 24;
    const between = spot.wide ? 14 : 8;
    const bar = Math.min(
      (ah - names * 3 - between * 6) / 4,
      spot.wide ? 108 : 70,
    );
    let drop = (ah - (bar * 4 + names * 3 + between * 3)) / 2;
    [...mixed.current!.children].forEach((row, n) => {
      const [head, ...tiles] = [...row.children] as HTMLElement[];
      const titled = n !== 1;
      const leave = seg(at, 5.06 + n * 0.05, 5.44 + n * 0.05);
      head.style.fontSize = `${spot.wide ? 17 : 14}px`;
      lay(
        head,
        0,
        drop,
        aw,
        names,
        "none",
        titled ? seg(at, 4.5 + n * 0.08, 4.72 + n * 0.08) * (1 - leave) : 0,
      );
      if (titled) drop += names;
      const each = (aw - between * (tiles.length - 1)) / tiles.length;
      tiles.forEach((tile, i) => {
        const wait = 4.44 + n * 0.09 + i * 0.03;
        const t = seg(at, wait, wait + 0.24);
        const side = (i + n) % 2 ? 1 : -1;
        lay(
          tile,
          i * (each + between),
          drop,
          each,
          bar,
          `translate3d(${side * (1 - t) * 90}px, ${(1 - t) * h * 0.5 + leave * h * 0.7}px, 0) rotate(${side * ((1 - t) * 24 + leave * 18)}deg)`,
          clamp(t * 3) * (1 - leave),
        );
      });
      drop += bar + between;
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

    // The homepage opens in a browser and scrolls. It then makes room for the other
    // pages, and comes back at the end. Every window stays whole the entire time.
    const frame = 26;
    // Clear of the dots on the right, which have a backing of their own.
    const page = spot.wide
      ? Math.min(w * 0.52, h * 1.3, (w - 66 - spot.x) * 2)
      : w * 0.9;
    const view = page * PAGE;
    const whole = view + frame;
    const near = seg(p, 5.42, 5.94);
    const spread = seg(p, 6.12, 6.66);
    const forth = seg(p, 7.1, 7.76);
    // The last words on a phone are longer, so the window sits lower under them.
    const dip = spot.wide
      ? 0
      : forth * Math.max(0, h - 14 - whole / 2 - spot.y);
    const columns = 2;
    const cell = Math.min(
      (page - gap) / columns / page,
      ((spot.wide ? h * 0.84 : ah) - gap * 2) / 3 / whole,
    );
    [...live.current!.children].forEach((child, i) => {
      const element = child as HTMLElement;
      const x = ((i % columns) - 0.5) * (page * cell + gap);
      const y = (Math.floor(i / columns) - 1) * (whole * cell + gap);
      const late = i ? seg(p, 6.14 + i * 0.05, 6.6 + i * 0.05) : spread;
      const t = late * (1 - forth);
      put(
        element,
        page,
        whole,
        `translate3d(${x * t}px, ${y * t + (1 - near) * h * 0.9 + dip}px, 0) scale(${mix(i ? cell * 0.7 : 1, cell, t)})`,
        i ? clamp(t * 1.6) : clamp(near * 3),
      );
      element.style.zIndex = i ? "1" : "2";
    });
    const down = stop(7) * (1 - spread);
    [...home.current!.children].forEach((part, i) => {
      (part as HTMLElement).style.transform =
        `translate3d(0, ${(i - down) * 100}%, 0)`;
    });
    return !calm && at > 1.2 && at < 4.7;
  });
  return (
    <div className="f-set" aria-hidden="true">
      <div ref={first} className="f-prop f-site">
        <img src={`${AT}june-2026-hero.webp`} alt="" />
        <img ref={update} src={`${AT}summer-2026-hero.webp`} alt="" />
      </div>
      <div ref={pages}>
        {OLD_PAGES.map((name) => (
          <div key={name} className="f-prop f-page">
            {name}
          </div>
        ))}
      </div>
      <div ref={menus}>
        {NEW_PAGES.map(({ name, art: picture }) => (
          <div key={name} className="f-prop f-float">
            <img src={art(picture)} alt="" />
            <b>{name}</b>
          </div>
        ))}
      </div>
      <div ref={panels}>
        {PRODUCTS.map(({ old, verb, art: picture, text }) => (
          <div key={verb} className="f-prop f-product">
            <div>“{old}”</div>
            <img src={art(picture)} alt="" />
            <div>
              <b>{verb}</b>
              <p>{text}</p>
            </div>
          </div>
        ))}
      </div>
      <div ref={facts}>
        {FACTS.map(({ fact, means, Chart }) => (
          <div key={fact} className="f-prop f-fact">
            <div>
              <b>{fact}</b>
              <p>{means}</p>
            </div>
            <Chart />
          </div>
        ))}
      </div>
      <div ref={status}>
        {STATUS.map(({ name, state, src }, i) => (
          <div key={name} className="f-prop f-float">
            <img src={src} alt="" />
            <b>
              {name}
              <span data-building={i === 2 || undefined}>{state}</span>
            </b>
          </div>
        ))}
      </div>
      <div ref={mixed}>
        {MIXED.map((row, n) => (
          <div key={n}>
            <div className="f-prop f-menu">
              {["Logos", "", "Gradients", "Fonts"][n]}
            </div>
            {row.map(([name, color]) => (
              <div
                key={name}
                className="f-prop f-mixed"
                style={{
                  background:
                    n === 2
                      ? `linear-gradient(100deg, ${name}, ${color})`
                      : color,
                }}
              >
                {n !== 2 && (
                  <img
                    src={`${AT}mixed/${n < 2 ? "logo" : "font"}-${name}.webp`}
                    alt=""
                  />
                )}
              </div>
            ))}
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
        <Browser url="neon.ai">
          <div ref={home} className="f-home">
            {HOME.map((part) => (
              <img key={part} src={`${AT}live/${part}.webp`} alt="" />
            ))}
          </div>
          <img className="f-nav" src={`${AT}live/home-bar.webp`} alt="" />
        </Browser>
        {PAGES.map(([name, url]) => (
          <Browser key={name} url={url}>
            <img src={`${AT}live/${name}.webp`} alt="" />
          </Browser>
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
