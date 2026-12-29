// Every class is a book on a shelf. Five come down and turn to show the project they
// became, then a new shelf starts at Virginia.
import {
  useRef,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { SECONDS } from "../../data/songs";
import { CLASS_PROJECTS, uva, wisconsin } from "../content";
import { mix, seg, useDraw, type Draw } from "./engine";

/** Spine-sized names, in the order of data/coursework.ts. */
const SHELF: { group: string; books: string[] }[] = [
  {
    group: "Computer science",
    books: [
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
    books: [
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
  { group: "Math", books: ["Calculus I & II", "Linear Algebra"] },
  {
    group: "History",
    books: [
      "Weimar & the Rise of Nazism",
      "Western Christianity",
      "First World War",
      "Early Medieval England",
      "Crime & Punishment",
    ],
  },
];
const CLASSES = wisconsin.groups.flatMap((group) => group.courses);
const BOOKS = SHELF.flatMap(({ books }, group) =>
  books.map((name) => ({ name, group })),
).map((book, i) => ({
  ...book,
  /** Which project this class became, or -1. */
  made: CLASS_PROJECTS.findIndex(({ course }) => course === CLASSES[i]),
  thick: 1 + (((i * 5) % 7) / 7) * 0.45,
  tall: 0.86 + (((i * 3) % 5) / 5) * 0.17,
}));

const Bars = () => (
  <div className="f-bars">
    {SECONDS.map((s, i) => (
      <i
        key={i}
        style={{ height: `${(s / 250.4) * 100}%` }}
        data-after={i > 14 || undefined}
      />
    ))}
  </div>
);
/** Four generations. One ancestor marks everyone after them. */
const Family = () => {
  const rows = [8, 4, 2, 1];
  const x = (row: number, i: number) => ((i + 0.5) / rows[row]) * 320;
  const y = (row: number) => 24 + row * 78;
  const marked = (row: number, i: number) => i === [5, 2, 1, 0][row];
  return (
    <svg viewBox="0 0 320 282">
      {rows
        .slice(0, 3)
        .flatMap((n, row) =>
          Array.from({ length: n }, (_, i) => (
            <path
              key={`${row} ${i}`}
              d={`M${x(row, i)} ${y(row)}V${y(row) + 39}H${x(row + 1, i >> 1)}V${y(row + 1)}`}
              data-marked={marked(row, i) || undefined}
            />
          )).sort((a, b) =>
            a.props["data-marked"] ? 1 : b.props["data-marked"] ? -1 : 0,
          ),
        )}
      {rows.flatMap((n, row) =>
        Array.from({ length: n }, (_, i) => (
          <circle
            key={`${row} ${i}`}
            cx={x(row, i)}
            cy={y(row)}
            r={12 + row * 3}
            data-marked={marked(row, i) || undefined}
          />
        )),
      )}
    </svg>
  );
};
/** One cover per project, in the order of the classes. */
const COVERS: { name: string; color: string; ink: string; art: ReactNode }[] = [
  {
    name: "Syllabus Analyzer",
    color: "#0f6b66",
    ink: "#fff",
    art: <img className="f-screen" src="/images/syllabus.webp" alt="" />,
  },
  { name: "35 Seconds Shorter", color: "#1f2f4d", ink: "#fff", art: <Bars /> },
  {
    name: "Who Gets Faster?",
    color: "#c9e265",
    ink: "#17171a",
    art: (
      <dl className="f-links">
        {["Temperature", "Altitude", "Selectivity"].map((factor) => (
          <div key={factor}>
            <dt>{factor}</dt>
            <dd />
          </div>
        ))}
        <b>Almost no link</b>
      </dl>
    ),
  },
  {
    name: "Beyond the Ballot Box",
    color: "#f4b83f",
    ink: "#17171a",
    art: (
      <div className="f-map">
        {["neither", "vote", "give", "both"].map((group) => (
          <i key={group} data-group={group} />
        ))}
      </div>
    ),
  },
  {
    name: "A Heresy of Blood",
    color: "#2a0f14",
    ink: "#f7e6d0",
    art: <Family />,
  },
];
const paint = (color: string, ink: string) =>
  ({ "--book": color, "--ink": ink }) as CSSProperties;
/** How far a book turns to show its cover, leaving a little of the spine in view. */
const TURN = -68;
const RAD = (TURN * Math.PI) / 180;

export default function SchoolFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const shelf = useRef<HTMLDivElement>(null);
  const names = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLDivElement>(null);
  const boards = useRef<HTMLDivElement>(null);

  useDraw(draws, ({ p, w, h, open }) => {
    const wide = w > 820;
    const left = wide ? 64 : 16;
    const room = w - left * 2;
    // A phone needs two shelves. The second starts partway through economics.
    const rows = wide
      ? [[0, 21]]
      : [
          [0, 11],
          [11, 21],
        ];
    const high = h * (wide ? 0.45 : 0.23);
    const big = wide ? Math.min(h * 0.72, w * 0.5) : h * 0.45;
    const s = high / big;
    const sink = seg(p, 0.05, 0.8);
    const gap = wide ? 26 : 8;

    (boards.current!.lastElementChild as HTMLElement).style.visibility = wide
      ? "hidden"
      : "visible";
    rows.forEach(([from, to], row) => {
      const mine = BOOKS.slice(from, to);
      const gaps = mine.filter((b, i) => i && b.group !== mine[i - 1].group);
      const total = mine.reduce((sum, b) => sum + b.thick, 0);
      const unit = (room - gaps.length * gap) / total;
      const base = wide ? h * 0.88 : h * (row ? 0.955 : 0.69);
      const down = wide
        ? h * 0.93 - (base - high)
        : h * (row ? 1.3 : 0.95) - (base - high);
      const floor = base + sink * down;
      const board = boards.current!.children[row] as HTMLElement;
      board.style.transform = `translate3d(0, ${floor}px, 0)`;
      board.style.opacity = String(seg(open, 0, 0.3));
      let x = left;
      mine.forEach((book, n) => {
        if (n && book.group !== mine[n - 1].group) x += gap;
        const i = from + n;
        const element = shelf.current!.children[i] as HTMLElement;
        const slot = book.thick * unit;
        const thick = slot / s;
        const tall = big * book.tall;
        const cover = big * 0.72;
        const j = book.made;
        const out =
          j < 0
            ? 0
            : seg(p, j + 0.12, j + 0.92) * (1 - seg(p, j + 1.08, j + 1.75));
        // Books land one after another when the window opens.
        const land = 1 - seg(open, (i / 21) * 0.5, (i / 21) * 0.5 + 0.5);
        element.style.width = `${thick}px`;
        element.style.height = `${tall}px`;
        element.style.setProperty("--cover", `${cover}px`);
        element.style.fontSize = `${Math.min(slot * 0.5, high / 15.5) / s}px`;
        const scale = mix(s, 1, out);
        // The right edge of the spine is the hinge everything turns on.
        const hinge = {
          x:
            (wide ? w * 0.7 : w / 2) -
            (cover * -Math.sin(RAD) - thick * Math.cos(RAD)) / 2,
          y: wide ? h * 0.47 : h * 0.69,
        };
        const px = mix(x + slot, hinge.x, seg(out, 0.1, 1));
        const py =
          mix(floor - (tall * s) / 2, hinge.y, seg(out, 0, 0.9)) -
          land * h * 0.7;
        element.style.transform = `translate3d(${px - thick}px, ${py - tall / 2}px, 0) scale(${scale}) rotateY(${TURN * seg(out, 0.3, 1)}deg) rotateZ(${land * -10}deg)`;
        element.style.zIndex = out > 0.02 ? "5" : "1";
        element.style.opacity = String(seg(1 - land, 0, 0.4));
        const face = element.lastElementChild as HTMLElement;
        if (j >= 0) face.style.visibility = out > 0.05 ? "visible" : "hidden";
        x += slot;
      });
    });
    // The subject under each part of the shelf
    let at = left;
    const total = BOOKS.reduce((sum, b) => sum + b.thick, 0);
    const unit = (room - gap * 3) / total;
    SHELF.forEach((_, group) => {
      const element = names.current!.children[group] as HTMLElement;
      element.style.transform = `translate3d(${at}px, ${h * 0.88 + 12 + sink * h * 0.2}px, 0)`;
      element.style.opacity = wide ? String(seg(open, 0.6, 1)) : "0";
      at +=
        BOOKS.filter((b) => b.group === group).reduce(
          (sum, b) => sum + b.thick * unit,
          0,
        ) + gap;
    });

    // Virginia opens from the bottom corner
    const wipe = seg(p, 5.05, 5.75);
    next.current!.style.clipPath = `circle(${wipe * Math.hypot(w, h) * 1.02}px at 100% 100%)`;
    const vx = wide ? w * 0.5 : 16;
    const vw = wide ? w * 0.5 - 64 : w - 32;
    const vb = h * (wide ? 0.86 : 0.95);
    const vh = h * (wide ? 0.68 : 0.42);
    const [line, ...fresh] = [...next.current!.children] as HTMLElement[];
    line.style.transform = `translate3d(${wide ? vx - 24 : 0}px, ${vb}px, 0)`;
    fresh.forEach((element, i) => {
      const t = seg(p, 5.42 + i * 0.09, 5.72 + i * 0.09);
      const thick = vw * 0.185;
      const tall = vh * [0.92, 1, 0.86, 0.96][i];
      const lean = i === 3 ? 9 : 0;
      element.style.width = `${thick}px`;
      element.style.height = `${tall}px`;
      element.style.fontSize = `${Math.min(thick * 0.36, tall / 11.5)}px`;
      const x = vx + i * thick * 1.02 + (lean ? vh * 0.86 * 0.158 : 0);
      element.style.transform = `translate3d(${x}px, ${vb - tall - (1 - t) * h}px, 0) rotateZ(${(1 - t) * 14 - lean}deg)`;
    });
  });

  return (
    <div className="f-set" aria-hidden="true">
      <div ref={boards}>
        <div className="f-board" />
        <div className="f-board" />
      </div>
      <div ref={shelf} className="f-books">
        {BOOKS.map(({ name, group, made }) => {
          const cover = COVERS[made];
          return (
            <div
              key={name}
              className="f-book"
              data-group={group}
              style={cover && paint(cover.color, cover.ink)}
            >
              <span>{name}</span>
              {cover && (
                <div className="f-cover">
                  <h3>{cover.name}</h3>
                  {cover.art}
                  <p>Pierce Seigne</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div ref={names} className="f-subjects">
        {SHELF.map(({ group }) => (
          <span key={group}>{group}</span>
        ))}
      </div>
      <div ref={next} className="f-next">
        <div className="f-board" />
        {uva.groups[0].courses.map((course, i) => (
          <div key={course.code} className="f-book" data-new={i}>
            <span>{course.title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
