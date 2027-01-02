// Neon's homepage as it was in June 2026 and as it is now, both built as real pages that fit
// whatever size the tile is. Parts with the same name in `data-m` turn into each other.
import { useLayoutEffect, useRef } from "react";
import NeonBackground from "../../windows/film/NeonBackground";

const LOGOS: Record<string, string> = {
  spatialpoint: "/projects/neon-ai/pages/spatialpoint.webp",
  cu: "/projects/neon-ai/pages/cu.webp",
  futurewise: "/projects/neon-ai/pages/futurewise.webp",
  vocs: "/projects/neon-ai/pages/vocs.webp",
  atom: "/projects/neon-ai/pages/atom.webp",
  collegio: "/projects/neon-ai/pages/collegio.webp",
};
/** Where the old page's stars are, on its 1200 by 838 screen. */
const STARS =
  "896 63 792 67 918 72 979 106 443 112 659 119 873 133 339 134 334 135 721 150 1006 162 638 165 468 166 463 167 997 182 677 188 723 188 721 193 927 232 117 264 224 268 939 324 962 379 19 406 928 420 742 456 1007 464 721 469 760 470 268 476 796 478 750 480 362 482 68 483 387 484 865 491 696 495 924 498 881 511 439 528 317 535 960 556 863 562 322 650"
    .split(" ")
    .map(Number);

const Out = () => (
  <svg viewBox="0 0 10 10">
    <path d="M1.5 8.5 8 2M2.8 1.8H8.2V7.2" />
  </svg>
);
const Logo = () => (
  <>
    <img
      data-m="emblem"
      src="/images/neon-brand/emblem.svg"
      alt=""
      draggable={false}
    />
    <b data-m="name">Neon.ai</b>
  </>
);
const Menu = () => (
  <svg data-m="menu" className="n-menu" viewBox="0 0 20 14">
    <path d="M1 2h18M1 12h18" />
  </svg>
);
/** Logos of companies on both pages. Where one is on both, it moves. */
const Companies = ({ names }: { names: string[] }) => (
  <div className="n-logos">
    {names.map((name) => (
      <img
        key={name}
        data-m={name}
        src={LOGOS[name]}
        alt=""
        draggable={false}
      />
    ))}
  </div>
);

const Before = () => (
  <div className="n-page n-old">
    <svg
      className="n-stars"
      viewBox="0 0 1200 838"
      preserveAspectRatio="xMidYMid slice"
    >
      {STARS.map(
        (x, i) =>
          i % 2 === 0 && (
            <circle
              key={i}
              cx={x}
              cy={STARS[i + 1]}
              r={0.8 + ((i / 2) % 3) * 0.25}
            />
          ),
      )}
    </svg>
    <header>
      <Logo />
      <nav>
        <span data-m="nav-1">Home</span>
        <span data-m="nav-2">About</span>
        <span data-m="nav-3">Contact</span>
        <span data-m="nav-4">News</span>
      </nav>
      <span className="n-button" data-m="contact">
        See A Demo
      </span>
      <Menu />
    </header>
    <div className="n-hero">
      <i className="n-glow" />
      <div className="n-head">
        <span data-m="line-1">AI Teams, Enterprise Agents,</span>{" "}
        <span data-m="line-2">AI Companions, and Avatars</span>{" "}
        <span>You Truly Own.</span>
      </div>
      <p className="n-text" data-m="text">
        Build private, custom AI experts,
        <br />
        secure enterprise agents, and AI’s with personalities.
        <br />
        Powered by fine-tuned custom LLMs you control - with zero token fees.
      </p>
      <div className="n-buttons">
        <span className="n-button" data-m="go">
          Book a Free Consultation <Out />
        </span>
        <span className="n-button" data-m="what">
          What does Neon do?
        </span>
      </div>
    </div>
    <div className="n-trusted">
      <span>Trusted by</span>
      <Companies names={["spatialpoint", "cu", "futurewise", "vocs"]} />
    </div>
  </div>
);

const STATS: [value: string, what: string][] = [
  ["17", "granted patents in conversational AI"],
  ["2000", "founded in Bellevue, Washington"],
  ["$0", "in per-token fees on your own hardware"],
  ["BSD-3", "open-source roots, source code for licensees"],
];
const After = () => (
  <div className="n-page n-new">
    <NeonBackground ref={null} />
    <header>
      <Logo />
      <nav>
        <span data-m="nav-1">Platform</span>
        <span data-m="nav-2">Solutions</span>
        <span data-m="nav-3">Demos</span>
        <span>Research</span>
        <span data-m="nav-4">News</span>
        <span>About</span>
      </nav>
      <span className="n-button" data-m="contact">
        Contact <Out />
      </span>
      <Menu />
    </header>
    <div className="n-hero">
      <div className="n-head">
        <span data-m="line-1">Own your AI.</span>
        <span data-m="line-2">Don’t rent it.</span>
      </div>
      <p className="n-text" data-m="text">
        Expert AIs trained on your data and run on your hardware. They help you
        decide, with an audit trail.
      </p>
      <div className="n-buttons">
        <span className="n-button" data-m="go">
          Get Started <Out />
        </span>
        <span className="n-button" data-m="what">
          What We Do <Out />
        </span>
      </div>
    </div>
    <div className="n-stats">
      {STATS.map(([value, what]) => (
        <div key={value}>
          <b>{value}</b>
          <span>{what}</span>
        </div>
      ))}
    </div>
    <Companies names={["futurewise", "vocs", "atom", "collegio", "cu"]} />
  </div>
);

/** Where a part is on its page, leaving out any move it is in the middle of. */
function place(el: HTMLElement, page: HTMLElement) {
  let left = 0;
  let top = 0;
  let at: HTMLElement | null = el;
  while (at && at !== page) {
    left += at.offsetLeft;
    top += at.offsetTop;
    at = at.offsetParent as HTMLElement | null;
  }
  return { left, top, width: el.offsetWidth, height: el.offsetHeight };
}

/** Tells every part where its other self is, so CSS can move it there and back. */
function pair(box: HTMLElement) {
  const [old, now] = box.children as unknown as HTMLElement[];
  const parts = [...old.querySelectorAll<HTMLElement>("[data-m]")].flatMap(
    (from) => {
      const to = now.querySelector<HTMLElement>(`[data-m="${from.dataset.m}"]`);
      // Drawings have no place of their own to read, and they don't need to move.
      if (!to || !(from instanceof HTMLElement) || !(to instanceof HTMLElement))
        return [];
      return [{ from, to, a: place(from, old), b: place(to, now) }];
    },
  );
  for (const { from, to, a, b } of parts) {
    // A part only one of the pages has room for just fades.
    const both = a.width > 0 && b.width > 0;
    const set = (el: HTMLElement, me: typeof a, other: typeof a) => {
      el.style.setProperty("--dx", `${both ? other.left - me.left : 0}px`);
      el.style.setProperty("--dy", `${both ? other.top - me.top : 0}px`);
      el.style.setProperty("--sx", `${both ? other.width / me.width : 1}`);
      el.style.setProperty("--sy", `${both ? other.height / me.height : 1}`);
    };
    set(from, a, b);
    set(to, b, a);
  }
}

export default function NeonPages() {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = ref.current!;
    const watch = new ResizeObserver(() => pair(box));
    watch.observe(box);
    box
      .querySelectorAll("header, .n-hero, .n-head, .n-logos")
      .forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, []);
  return (
    <div className="n-pages" ref={ref} aria-hidden="true">
      <Before />
      <After />
    </div>
  );
}
