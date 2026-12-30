// Every Wisconsin class is a block in a W, with one stroke for each subject. Scrolling
// drops the second half of the W, and the half that is left becomes the V for Virginia.
import { useRef, useState, type RefObject } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { CLASS_PROJECTS, uva, wisconsin } from "../content";
import { BLOCK_COLORS } from "./scenes";
import { mix, seg, useDraw, type Draw } from "./engine";

/** Short class names, in the order of data/coursework.ts. */
const SUBJECTS: { group: string; short: string; names: string[] }[] = [
  {
    group: "Computer science",
    short: "CS",
    names: [
      "Programming I",
      "Programming II",
      "Programming III",
      "Computer Engineering",
      "Human-Computer Interaction",
      "Building User Interfaces",
    ],
  },
  {
    group: "Economics and data",
    short: "Econ",
    names: [
      "Micro & Macroeconomics",
      "Intermediate Micro & Macro",
      "Statistics in Economics",
      "Programming for Data",
      "Applied Econometrics",
      "Econometrics with AI",
      "Data Analysis & Big Data",
      "Digital Globe: GIS",
    ],
  },
  {
    group: "Math",
    short: "Math",
    names: ["Calculus I & II", "Linear Algebra"],
  },
  {
    group: "History",
    short: "History",
    names: [
      "Weimar & the Rise of Nazism",
      "Western Christianity",
      "First World War",
      "Early Medieval England",
      "Crime & Punishment",
    ],
  },
];
const CLASSES = wisconsin.groups.flatMap((group) => group.courses);
const BLOCKS = SUBJECTS.flatMap(({ names }, stroke) =>
  names.map((name, row) => ({ name, stroke, row, of: names.length })),
).map((block, i) => {
  const made = CLASS_PROJECTS.find(({ course }) => course === CLASSES[i]);
  const color = made && BLOCK_COLORS[made.project.slug];
  return {
    ...block,
    slug: made?.project.slug,
    color: color?.[0] ?? "#ffffff",
    ink: color?.[1] ?? "#17171a",
  };
});
/** Virginia's four, down the first stroke of the V and then down the second. */
const FRESH = ["#e57200", "#ffffff", "#8fc1ea", "#e57200"];

/** One stroke of a letter: where its left edge is at the top and at the bottom. */
type Stroke = {
  top: number;
  bottom: number;
  band: number;
  y: number;
  h: number;
};
/** How far a stroke leans, as a share of its width. */
const LEAN = 0.6;
/** The strokes of a W, or of a V, which is a W's first two. */
const letter = (
  count: number,
  x: number,
  y: number,
  w: number,
  h: number,
): Stroke[] => {
  const band = w / (count * (1 + LEAN));
  const lean = band * LEAN;
  return Array.from({ length: count }, (_, i) => {
    const at = x + i * (band + lean);
    return i % 2
      ? { top: at + lean, bottom: at, band, y, h }
      : { top: at, bottom: at + lean, band, y, h };
  });
};
/** Cuts an element to the part of a stroke between two heights, 0 to 1. */
const cut = (
  element: HTMLElement,
  { top, bottom, band, y, h }: Stroke,
  from: number,
  to: number,
  gap: number,
) => {
  const a = mix(top, bottom, from);
  const b = mix(top, bottom, to);
  const left = Math.min(a, b);
  const tall = (to - from) * h - gap;
  element.style.left = `${left}px`;
  element.style.top = `${y + from * h}px`;
  element.style.width = `${band + Math.abs(a - b)}px`;
  element.style.height = `${tall}px`;
  element.style.clipPath = `polygon(${a - left}px 0, ${a - left + band}px 0, ${b - left + band}px 100%, ${b - left}px 100%)`;
  element.style.padding = `0 ${Math.abs(a - b) / 2 + band * 0.11}px`;
  return tall;
};

/** Sets the name in a block as large as it can be and still fit. */
const fit = (block: HTMLElement, most: number, tall: number) => {
  const label = block.firstElementChild as HTMLElement;
  const room =
    block.offsetWidth - 2 * parseFloat(getComputedStyle(block).paddingLeft);
  for (let size = most; size >= 9; size -= 0.5) {
    label.style.fontSize = `${size}px`;
    if (label.offsetHeight <= tall && label.offsetWidth <= room + 1) return;
  }
};

export default function SchoolFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const blocks = useRef<HTMLDivElement>(null);
  const names = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLDivElement>(null);
  const fresh = useRef<HTMLDivElement>(null);
  /** The window size the names were last fitted to. */
  const fitted = useRef({ blocks: "", fresh: "" });
  /** The stroke the mouse is over, which shows its classes. */
  const [over, setOver] = useState(-1);

  useDraw(draws, ({ p, w, h, open }) => {
    const wide = w > 820;
    // Beside the words, or under them on a phone.
    const [words, after] = blocks
      .current!.closest(".f-stage")!
      .querySelectorAll<HTMLElement>(".f-words section");
    const under = (section: HTMLElement, most: number) =>
      Math.max(h * most, section.offsetTop + section.offsetHeight + 18);
    const width = wide ? Math.min(w * 0.5, h * 1.1) : w - 40;
    const x = wide ? w * 0.7 - width / 2 : 20;
    const top = wide ? h * 0.2 : under(words, 0.4);
    const floor = wide ? h * 0.78 : h - 52;
    const old = letter(4, x, top, width, Math.max(80, floor - top));
    const vw = wide ? Math.min(w * 0.46, h * 0.88) : width;
    const vy = wide ? h * 0.12 : under(after, 0.44);
    const vh = wide ? h * 0.76 : h * 0.96 - vy;
    const made = letter(2, wide ? w * 0.7 - vw / 2 : x, vy, vw, vh);

    const size = `${w} ${h} ${top} ${document.fonts.status}`;
    const refit = wide && p < 0.03 && fitted.current.blocks !== size;
    if (refit) fitted.current.blocks = size;
    const move = seg(p, 0.3, 0.84);
    const swap = seg(p, 0.8, 0.94);
    blocks.current!.toggleAttribute("data-moving", p > 0.03);
    [...blocks.current!.children].forEach((child, i) => {
      const { stroke, row, of, color } = BLOCKS[i];
      const element = child as HTMLElement;
      const down = stroke % 2 === 0;
      // The W is written stroke by stroke when the window opens.
      const turn = down ? row / of : 1 - (row + 1) / of;
      const wait = stroke * 0.17 + turn * 0.17;
      const land = seg(open, wait, wait + 0.3);
      const half = stroke < 2;
      const a = old[stroke];
      const b = made[stroke % 2];
      const t = half ? move : 0;
      const tall = cut(
        element,
        {
          top: mix(a.top, b.top, t),
          bottom: mix(a.bottom, b.bottom, t),
          band: mix(a.band, b.band, t),
          y: mix(a.y, b.y, t),
          h: mix(a.h, b.h, t),
        },
        row / of,
        (row + 1) / of,
        // The blocks close up into Virginia's two for each stroke.
        half && row + 1 !== of / 2 ? mix(4, -1, t) : 4,
      );
      const away = half ? 0 : seg(p, 0.04 + i * 0.007, 0.42 + i * 0.007);
      const slide = (1 - land) * (down ? -1 : 1) * 70;
      element.style.transform = `translate3d(${away * w * 0.5 + (down ? 1 : -1) * slide * 0.3}px, ${slide + away * away * h * 1.1}px, 0) rotate(${away * (20 + ((i * 13) % 40))}deg)`;
      element.style.opacity = String(land * (1 - swap));
      element.style.visibility =
        away > 0.99 || swap > 0.99 ? "hidden" : "visible";
      element.style.pointerEvents = p < 0.05 ? "auto" : "none";
      if (half)
        element.style.background = `color-mix(in srgb, ${color}, ${FRESH[stroke * 2 + (row < of / 2 ? 0 : 1)]} ${seg(p, 0.35, 0.75) * 100}%)`;
      if (refit) fit(element, Math.min(24, a.band * 0.14), tall - 5);
    });
    const quiet = 1 - seg(p, 0.03, 0.2);
    old.forEach(({ bottom, band }, i) => {
      const element = names.current!.children[i] as HTMLElement;
      element.style.transform = `translate3d(${bottom}px, ${floor + (wide ? 14 : 8)}px, 0)`;
      element.style.width = `${band}px`;
      element.style.opacity = String(seg(open, 0.7, 1) * quiet);
    });

    // Virginia opens from the bottom corner
    const wipe = seg(p, 0.12, 0.72);
    next.current!.style.clipPath = `circle(${wipe * Math.hypot(w, h) * 1.02}px at 100% 100%)`;
    const refresh = fitted.current.fresh !== size;
    fitted.current.fresh = size;
    [...fresh.current!.children].forEach((child, i) => {
      const element = child as HTMLElement;
      const stroke = made[i >> 1];
      const tall = cut(
        element,
        stroke,
        (i % 2) / 2,
        (i % 2) / 2 + 0.5,
        i % 2 ? 0 : 4,
      );
      element.style.opacity = String(swap);
      element.style.visibility = swap < 0.01 ? "hidden" : "visible";
      if (refresh) fit(element, stroke.band * 0.14, tall * 0.8);
    });
  });

  return (
    <>
      <div className="f-set" aria-hidden="true">
        <div ref={next} className="f-next" />
        <div
          ref={blocks}
          className="f-blocks"
          onPointerLeave={() => setOver(-1)}
        >
          {BLOCKS.map(({ name, stroke, slug, color, ink }) => {
            const props = {
              className: "f-piece",
              style: { background: color, color: ink },
              "data-over": stroke === over || undefined,
              onPointerEnter: () => setOver(stroke),
            };
            return slug ? (
              <Link
                key={name}
                {...props}
                to={`/projects/${slug}`}
                state={{ fromPortfolio: true }}
                tabIndex={-1}
              >
                <span>
                  {name.slice(0, name.lastIndexOf(" ") + 1)}
                  <i>
                    {name.slice(name.lastIndexOf(" ") + 1)} <ArrowUpRight />
                  </i>
                </span>
              </Link>
            ) : (
              <div key={name} {...props}>
                <span>{name}</span>
              </div>
            );
          })}
        </div>
        <div ref={fresh}>
          {uva.groups[0].courses.map((course, i) => (
            <div
              key={course.code}
              className="f-piece"
              style={{ background: FRESH[i], color: "#17171a" }}
            >
              <span>{course.title.replace(/ I$/, "\u00a0I")}</span>
            </div>
          ))}
        </div>
        <div ref={names} className="f-subjects">
          {SUBJECTS.map(({ group, short }) => (
            <span key={group}>
              <span>{group}</span>
              <span>{short}</span>
            </span>
          ))}
        </div>
      </div>
      <div className="sr-only">
        {SUBJECTS.map(({ group, names }) => (
          <p key={group}>
            {group} classes: {names.join(", ")}
          </p>
        ))}
        <p>
          First semester at Virginia:{" "}
          {uva.groups[0].courses.map(({ title }) => title).join(", ")}
        </p>
      </div>
    </>
  );
}
