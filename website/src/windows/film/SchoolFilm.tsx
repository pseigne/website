// Every class is a book on a shelf. Each subject comes down in turn, then a new shelf
// starts at Virginia. A book in color turns to show the project it became.
import {
  useRef,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { Link } from "react-router-dom";
import { SECONDS } from "../../data/songs";
import { CLASS_PROJECTS, uva, wisconsin } from "../content";
import { BOOK_COLORS } from "./scenes";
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
const COVERS: { name: string; ink: string; art: ReactNode }[] = [
  {
    name: "Syllabus Analyzer",
    ink: "#fff",
    art: <img className="f-screen" src="/images/syllabus.webp" alt="" />,
  },
  { name: "35 Seconds Shorter", ink: "#fff", art: <Bars /> },
  {
    name: "Who Gets Faster?",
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
    ink: "#f7e6d0",
    art: <Family />,
  },
];
const paint = (color: string, ink: string) =>
  ({ "--book": color, "--ink": ink }) as CSSProperties;
/** Math comes down with economics, so these are the shelf's groups per scene. */
const SUBJECTS = [[0], [1, 2], [3]];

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
    const sink = seg(p, 0.05, 0.7);
    const gap = wide ? 26 : 8;
    // Where a subject stands once it is down: the same place as Virginia's shelf.
    const vx = wide ? w * 0.47 : 16;
    const vw = wide ? w * 0.53 - 64 : w - 32;
    const vb = h * (wide ? 0.86 : 0.95);

    (boards.current!.children[1] as HTMLElement).style.visibility = wide
      ? "hidden"
      : "visible";
    const stand = boards.current!.children[2] as HTMLElement;
    stand.style.transform = `translate3d(${(wide ? vx - 24 : 0) + (1 - seg(p, 0.35, 0.8)) * w}px, ${vb}px, 0)`;
    rows.forEach(([from, to], row) => {
      const mine = BOOKS.slice(from, to);
      const gaps = mine.filter((b, i) => i && b.group !== mine[i - 1].group);
      const total = mine.reduce((sum, b) => sum + b.thick, 0);
      const unit = (room - gaps.length * gap) / total;
      const floor =
        (wide ? h * 0.88 : h * (row ? 0.955 : 0.69)) + sink * h * 0.9;
      const board = boards.current!.children[row] as HTMLElement;
      board.style.transform = `translate3d(0, ${floor}px, 0)`;
      board.style.opacity = String(seg(open, 0, 0.3));
      let x = left;
      mine.forEach((book, n) => {
        if (n && book.group !== mine[n - 1].group) x += gap;
        const i = from + n;
        const element = shelf.current!.children[i] as HTMLElement;
        const slot = book.thick * unit;
        const tall = big * book.tall;

        const scene = SUBJECTS.findIndex((groups) =>
          groups.includes(book.group),
        );
        const set = BOOKS.filter((b) => SUBJECTS[scene].includes(b.group));
        const place = set.indexOf(book);
        const each = Math.min(
          vw / set.reduce((sum, b) => sum + b.thick, 0),
          big * 0.17,
        );
        const wide1 = book.thick * each;
        const before = set
          .slice(0, place)
          .reduce((sum, b) => sum + b.thick * each, 0);
        const late = (place / set.length) * 0.28;
        const down =
          seg(p, scene + 0.2 + late, scene + 0.67 + late) *
          (1 - seg(p, scene + 1.03 + late, scene + 1.4 + late));
        // Books land one after another when the window opens.
        const land = 1 - seg(open, (i / 21) * 0.5, (i / 21) * 0.5 + 0.5);
        const scale = mix(s, 1, down);
        const thick = mix(slot / s, wide1, down);
        const px = mix(x, vx + before, down);
        // From the shelf up into place, and back down past the edge.
        const py = mix(floor, vb, down) - land * h * 0.7;
        element.style.width = `${thick}px`;
        element.style.height = `${tall}px`;
        element.style.setProperty("--cover", `${big * 0.72}px`);
        // A book near the edge moves left as it turns, so its cover fits.
        element.style.setProperty(
          "--shift",
          `${Math.min(0, w - 70 - (px + thick + big * 0.68))}px`,
        );
        element.style.fontSize = `${mix(Math.min(slot * 0.5, high / 15.5) / s, Math.min(wide1 * 0.5, big / 15.5), down)}px`;
        element.style.transform = `translate3d(${px}px, ${py - tall}px, 0) scale(${scale}) rotateZ(${land * -10 + Math.sin(Math.PI * down) * 5}deg)`;
        element.style.opacity = String(seg(1 - land, 0, 0.4));
        element.style.pointerEvents = down > 0.98 ? "auto" : "none";
        x += slot;
      });
    });
    // The subject under each part of the shelf
    let at = left;
    const total = BOOKS.reduce((sum, b) => sum + b.thick, 0);
    const unit = (room - gap * 3) / total;
    SHELF.forEach((_, group) => {
      const element = names.current!.children[group] as HTMLElement;
      element.style.transform = `translate3d(${at}px, ${h * 0.88 + 12 + sink * h * 0.9}px, 0)`;
      element.style.opacity = wide ? String(seg(open, 0.6, 1)) : "0";
      at +=
        BOOKS.filter((b) => b.group === group).reduce(
          (sum, b) => sum + b.thick * unit,
          0,
        ) + gap;
    });

    // Virginia opens from the bottom corner
    const wipe = seg(p, 3.05, 3.75);
    next.current!.style.clipPath = `circle(${wipe * Math.hypot(w, h) * 1.02}px at 100% 100%)`;
    const vh = h * (wide ? 0.68 : 0.42);
    const [line, ...fresh] = [...next.current!.children] as HTMLElement[];
    line.style.transform = `translate3d(${wide ? vx - 24 : 0}px, ${vb}px, 0)`;
    fresh.forEach((element, i) => {
      const t = seg(p, 3.42 + i * 0.09, 3.72 + i * 0.09);
      const thick = vw * 0.18;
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
        <div className="f-board" />
      </div>
      <div ref={shelf} className="f-books">
        {BOOKS.map(({ name, group, made }) => {
          const cover = COVERS[made];
          if (!cover)
            return (
              <div key={name} className="f-book" data-group={group}>
                <span>{name}</span>
              </div>
            );
          const { slug } = CLASS_PROJECTS[made].project;
          return (
            <Link
              key={name}
              className="f-book"
              to={`/projects/${slug}`}
              state={{ fromPortfolio: true }}
              tabIndex={-1}
              style={paint(BOOK_COLORS[slug], cover.ink)}
            >
              <div className="f-turn">
                <span>{name}</span>
                <div className="f-cover">
                  <h3>{cover.name}</h3>
                  {cover.art}
                  <p>Pierce Seigne</p>
                </div>
              </div>
            </Link>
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
