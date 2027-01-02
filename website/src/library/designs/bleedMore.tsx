/* eslint-disable react-refresh/only-export-components */
// The fifth round for the tiles that aren't projects.
import { useEffect, useState, type ReactNode } from "react";
import { mapLocations, usStates } from "../../data/usMap";
import { tools } from "../../data/tools";
import { byMouse, useScrub } from "../live";
import { Stage, times, vars, type Design } from "../kit";
import { follow, stateOf } from "./bleed";
import * as Icons from "./projectIcons";

const design = (
  id: string,
  name: string,
  why: string,
  render: () => ReactNode,
): Design => ({ id, name, why, grows: true, render });

/* Sketch to launch */
export const process = {
  to: "/projects/coder-cards",
  about: "From sketch to launch",
  hue: "purple",
} as const;
export const CARDS = "/projects/coder-cards/";
/** Each box I drew, and the tile it became: left, top, right, bottom, in a 900 by 565
 * sketch and an 880 by 660 card. */
type Box = [l: number, t: number, r: number, b: number];
const BOXES: [drawn: Box, real: Box][] = [
  [[37, 33, 264, 289], [8, 41, 254, 290]],
  [[275, 33, 618, 166], [263, 41, 617, 136]],
  [[623, 33, 736, 97], [626, 145, 726, 238]],
  [[740, 33, 868, 97], [735, 145, 872, 238]],
  [[623, 105, 736, 169], [626, 41, 872, 136]],
  [[742, 105, 870, 169], [735, 145, 872, 238]],
  [[280, 171, 613, 338], [263, 145, 617, 393]],
  [[625, 177, 868, 266], [8, 300, 254, 393]],
  [[37, 290, 274, 406], [263, 402, 617, 548]],
  [[281, 343, 613, 425], [626, 247, 872, 342]],
  [[623, 272, 870, 462], [626, 351, 872, 600]],
  [[32, 420, 268, 536], [8, 557, 254, 652]],
  [[281, 431, 614, 529], [8, 402, 254, 548]],
  [[628, 468, 864, 527], [626, 610, 872, 651]],
]; // prettier-ignore
const AT_REST = [0, 6, 10];
function DrawnIn() {
  const [point, setPoint] = useState<[number, number] | null>(null);
  return (
    <Stage
      {...process}
      cls="d-bleed b-drawn"
      onPointerMove={(event) => {
        if (!byMouse(event)) return;
        const { currentTarget, clientX, clientY } = event;
        const box = currentTarget
          .querySelector(".b-sheet")!
          .getBoundingClientRect();
        setPoint([
          ((clientX - box.left) / box.width) * 900,
          ((clientY - box.top) / box.height) * 565,
        ]);
      }}
      onPointerLeave={() => setPoint(null)}
    >
      <div className="b-sheet" aria-hidden="true">
        <img src={`${CARDS}wireframe-tile-grid-sketch.webp`} alt="" />
        {BOXES.map(([[l, t, r, b], [x, y, x2, y2]], i) => {
          const near =
            point &&
            Math.hypot(
              Math.max(l - point[0], 0, point[0] - r),
              Math.max(t - point[1], 0, point[1] - b),
            ) < 70;
          // The part of the card that fills this box.
          const zoom = Math.max((r - l) / (x2 - x), (b - t) / (y2 - y));
          return (
            <i
              key={i}
              data-on={(point ? near : AT_REST.includes(i)) || undefined}
              style={{
                left: `${l / 9}%`,
                top: `${t / 5.65}%`,
                width: `${(r - l) / 9}%`,
                height: `${(b - t) / 5.65}%`,
              }}
            >
              <img
                src={`${CARDS}final-sep13.webp`}
                alt=""
                style={{
                  width: `${((880 * zoom) / (r - l)) * 100}%`,
                  left: `${((-x * zoom) / (r - l)) * 100}%`,
                  top: `${((-y * zoom) / (b - t)) * 100}%`,
                }}
              />
            </i>
          );
        })}
      </div>
      <h2>Sketch to launch</h2>
    </Stage>
  );
}
const STEPS = [
  "wireframe-v0.1-sketch",
  "card01-jul22",
  "card02",
  "card03",
  "wireframe-tile-grid-sketch",
  "final-sep13",
];
const Strip = () => (
  <Stage {...process} cls="d-bleed b-strip" {...follow}>
    <div aria-hidden="true">
      {STEPS.map((step) => (
        <img key={step} src={`${CARDS}${step}.webp`} alt="" draggable={false} />
      ))}
    </div>
    <h2>Sketch to launch</h2>
  </Stage>
);
const Curl = () => (
  <Stage {...process} cls="d-bleed b-curl">
    <img src="/images/coder-cards/card-v2.webp" alt="" draggable={false} />
    <div aria-hidden="true">
      <img
        src={`${CARDS}wireframe-v0.1-sketch.webp`}
        alt=""
        draggable={false}
      />
    </div>
    <i aria-hidden="true" />
    <h2>Sketch to launch</h2>
  </Stage>
);

/* Before and after */
export const redesign = {
  to: "/projects/neon-ai",
  about: "Neon.ai, before and after",
  hue: "indigo",
  tone: "dark",
} as const;
export const OLD = "/projects/neon-ai/june-2026-hero.webp";
export const NEW = "/projects/neon-ai/v2-home-dec-2026.webp";
const Lens = () => (
  <Stage {...redesign} cls="d-bleed b-lens" {...follow}>
    <img src={OLD} alt="" draggable={false} />
    <img src={NEW} alt="" draggable={false} />
    <i aria-hidden="true" />
    <b>Before</b>
    <b>After</b>
  </Stage>
);
const SLICES = 7;
function Slices() {
  const [at, scrub] = useScrub(SLICES);
  return (
    <Stage {...redesign} cls="d-bleed b-slices" {...scrub}>
      <div aria-hidden="true">
        {times(SLICES, (i) => (
          <span
            key={i}
            data-on={i >= (at ?? 3) || undefined}
            style={vars({ "--i": i })}
          >
            <i style={{ backgroundImage: `url(${OLD})` }} />
            <i style={{ backgroundImage: `url(${NEW})` }} />
          </span>
        ))}
      </div>
      <b>Before</b>
      <b>After</b>
    </Stage>
  );
}
const Replace = () => (
  <Stage {...redesign} cls="d-bleed b-replace">
    <img src={NEW} alt="" draggable={false} />
    <figure>
      <img src={OLD} alt="" draggable={false} />
      <figcaption>Before</figcaption>
    </figure>
  </Stage>
);

/* Location */
export const place = { about: "Location", hue: "green" } as const;
const zone = { timeZone: "America/New_York" } as const;
/** Minutes since midnight in Charlottesville. */
export function useMinutes() {
  const read = () => {
    const [h, m] = new Date()
      .toLocaleTimeString("en-GB", zone)
      .split(":")
      .map(Number);
    return h * 60 + m;
  };
  const [minutes, setMinutes] = useState(read);
  useEffect(() => {
    const timer = setInterval(() => setMinutes(read()), 10_000);
    return () => clearInterval(timer);
  }, []);
  return minutes;
}
export const clockAt = (minutes: number) => {
  const h = Math.floor(minutes / 60) % 24;
  return `${h % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};
const skyAt = (hour: number) =>
  hour < 6 || hour >= 20
    ? "night"
    : hour < 8
      ? "dawn"
      : hour < 17
        ? "day"
        : "dusk";
function Sky() {
  const real = useMinutes();
  const [at, scrub] = useScrub(48);
  const minutes = at === null ? real : at * 30;
  const day = (minutes / 60 - 6) / 14;
  const up = day >= 0 && day < 1;
  const along = up ? day : ((minutes / 60 + 4) % 24) / 10;
  return (
    <Stage {...place} cls="d-bleed b-sky" {...scrub}>
      <div
        data-sky={skyAt(minutes / 60)}
        aria-hidden="true"
        style={vars({
          "--sx": `${12 + along * 76}%`,
          "--sy": `${46 - Math.sin(along * Math.PI) * 34}%`,
        })}
      >
        {times(14, (i) => (
          <u
            key={i}
            style={{
              left: `${(i * 37 + 9) % 97}%`,
              top: `${(i * 23 + 5) % 52}%`,
            }}
          />
        ))}
        <i data-moon={!up || undefined} />
        <svg viewBox="0 0 228 200" preserveAspectRatio="none">
          <path d="M0 62C30 40 52 34 76 48s38 20 62-2 52-26 90 8v146H0z" />
          <path d="M0 96c26-20 48-22 74-6s44 10 68-8 54-12 86 10v108H0z" />
          <path d="M0 132c34-22 62-10 92 0s66-18 136 0v68H0z" />
        </svg>
      </div>
      <h2>
        {clockAt(minutes)}
        <small>Charlottesville, Virginia</small>
      </h2>
    </Stage>
  );
}
const HOMES = [
  ["50", "Vermont", "852 104 42 70"],
  ["55", "Wisconsin", "542 106 108 115"],
  ["51", "Virginia", "714 254 154 90"],
] as const;
function Homes() {
  const [at, scrub] = useScrub(3, "y");
  return (
    <Stage {...place} cls="d-bleed b-homes" {...scrub}>
      <ol>
        {HOMES.map(([id, name, view], i) => (
          <li key={id} data-on={(at ?? 2) === i || undefined}>
            <svg viewBox={view} aria-hidden="true">
              <path d={stateOf(id)} />
            </svg>
            <b>{name}</b>
          </li>
        ))}
      </ol>
    </Stage>
  );
}
const [VT, WI, VA] = mapLocations;
const Route = () => (
  <Stage {...place} cls="d-bleed b-route">
    <svg
      viewBox="570 78 340 300"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {usStates.map(({ id, path }) => (
        <path
          key={id}
          d={path}
          data-home={["50", "51", "55"].includes(id) || undefined}
        />
      ))}
      <path
        className="b-way"
        pathLength="1"
        d={`M${VT.x} ${VT.y}Q740 60 ${WI.x} ${WI.y}Q690 330 ${VA.x} ${VA.y}`}
      />
      {[VT, WI, VA].map(({ name, x, y }, i) => (
        <circle
          key={name}
          cx={x}
          cy={y}
          r={i === 2 ? 15 : 9}
          data-now={i === 2 || undefined}
        />
      ))}
    </svg>
    <h2>Charlottesville, Virginia</h2>
  </Stage>
);

/* More work */
export const all = {
  to: "/links",
  about: "all projects",
  hue: "indigo",
} as const;
export const WORK: [
  name: string,
  icon: () => ReactNode,
  bg: string,
  ink: string,
  hi: string,
][] = [
  ["Songs", Icons.Stats, "#141418", "#fff", "#8cbcf0"],
  ["Runner study", Icons.Cap, "#17492f", "#fff", "#b6e38c"],
  ["Running", Icons.Shoe, "#ffd34d", "#2c1504", "#8a3a10"],
  ["Ballot Box", Icons.Trend, "#1c2442", "#fff", "#ffc14d"],
  ["NCAA Tracker", Icons.Stopwatch, "#b8481f", "#fff", "#ffdf8f"],
  ["Syllabus", Icons.Page, "#0d5e5a", "#fff", "#9fe6d6"],
  ["Coder Cards", Icons.Card, "#b9c4fb", "#17173a", "#3a4db5"],
  ["Inquisition", Icons.Scroll, "#3b1420", "#fff", "#ff8c70"],
  ["Time", Icons.Calendar, "#b3141f", "#fff", "#ffc9c4"],
  ["Archive", Icons.Browser, "#f7cfd9", "#3a0716", "#a5123f"],
];
/** The tile each one is, in the order of WORK. A theme gives the piece that tile's colors. */
const TILE_OF = [
  "songs",
  "study",
  "paces",
  "ballot",
  "tracker",
  "syllabus",
  "coder",
  "history",
  "time",
  "archive",
];
export const paint = (work: (typeof WORK)[number], i: number) => {
  const [, , bg, ink, hi] = work;
  const of = `--of-${TILE_OF[WORK.indexOf(work)]}`;
  return vars({
    "--bg": `var(${of}, ${bg})`,
    "--ink": `var(${of}-ink, ${ink})`,
    "--hi": `var(${of}-hi, ${hi})`,
    "--i": i,
  });
};
const Mosaic = () => (
  <Stage {...all} cls="d-bleed b-mosaic">
    <div aria-hidden="true">
      {WORK.map((work, i) => {
        const Icon = work[1];
        return (
          <span key={work[0]} style={paint(work, i)}>
            <Icon />
          </span>
        );
      })}
    </div>
    <h2>More work</h2>
  </Stage>
);
function Spines() {
  const [at, scrub] = useScrub(7, "y");
  return (
    <Stage {...all} cls="d-bleed b-spines" {...scrub}>
      <h2>More work</h2>
      <ul data-scrub>
        {[WORK[0], WORK[1], WORK[2], WORK[3], WORK[4], WORK[5], WORK[8]].map(
          (work, i) => {
            const Icon = work[1];
            return (
              <li
                key={work[0]}
                style={paint(work, i)}
                data-on={i === at || undefined}
              >
                <Icon />
                {work[0]}
              </li>
            );
          },
        )}
      </ul>
    </Stage>
  );
}
const Posters = () => (
  <Stage {...all} cls="d-bleed b-posters">
    <h2>More work</h2>
    <div aria-hidden="true">
      {[WORK[8], WORK[5], WORK[2], WORK[4], WORK[3]].map((work, i) => {
        const Icon = work[1];
        return (
          <span key={work[0]} style={paint(work, i - 2)}>
            <Icon />
          </span>
        );
      })}
    </div>
  </Stage>
);

/* Experience with */
const skills = { about: "Experience with", hue: "blue" } as const;
type Tool = (typeof tools)[number];
const Logo = ({ tool: { box = 24, d } }: { tool: Tool }) => (
  <svg viewBox={`0 0 ${box} ${box}`} aria-hidden="true">
    <path d={d} />
  </svg>
);
function Doors() {
  const [at, scrub] = useScrub(tools.length);
  const [kept, setKept] = useState(0);
  const shown = at ?? kept;
  return (
    <Stage {...skills} cls="d-bleed b-doors" {...scrub}>
      <ul>
        {tools.map((tool, i) => (
          <li
            key={tool.id}
            data-on={i === shown || undefined}
            style={vars({ "--tool": tool.color })}
          >
            <button
              data-part
              aria-label={tool.name}
              aria-pressed={i === shown}
              onClick={() => setKept(i)}
            >
              <Logo tool={tool} />
              <b>{tool.name}</b>
            </button>
          </li>
        ))}
      </ul>
    </Stage>
  );
}
function OneTool() {
  const [at, scrub] = useScrub(tools.length);
  const tool = tools[at ?? 0];
  return (
    <Stage {...skills} cls="d-bleed b-one" {...scrub}>
      <div aria-hidden="true" style={vars({ "--tool": tool.color })}>
        <Logo tool={tool} />
        <p>
          {tools.map((other) => (
            <span key={other.id} data-on={other === tool || undefined}>
              <Logo tool={other} />
            </span>
          ))}
        </p>
      </div>
      <h2>{tool.name}</h2>
    </Stage>
  );
}
const PLACED = [
  [8, 56, -12],
  [25, 40, 9],
  [41, 60, -6],
  [58, 41, 12],
  [75, 60, -9],
  [92, 44, 8],
];
const Stickers = () => (
  <Stage {...skills} cls="d-bleed b-stickers">
    <ul>
      {tools.map((tool, i) => {
        const [x, y, turn] = PLACED[i];
        return (
          <li
            key={tool.id}
            aria-label={tool.name}
            style={vars({
              "--tool": tool.color,
              "--turn": `${turn}deg`,
              "--x": `${x}%`,
              "--y": `${y}%`,
            })}
          >
            <Logo tool={tool} />
          </li>
        );
      })}
    </ul>
  </Stage>
);

export const MORE_POSTERS = {
  process: [
    design(
      "drawn",
      "The boxes I drew",
      "My sketch of the grid. Each box you point at turns into the tile it became.",
      () => <DrawnIn />,
    ),
    design(
      "strip",
      "Every step",
      "Move across to slide from my first sketch to the card we launched.",
      () => <Strip />,
    ),
    design(
      "curl",
      "Turn the page",
      "The sketch covers the tile, and its corner lifts to show the card.",
      () => <Curl />,
    ),
  ],
  redesign: [
    design(
      "lens",
      "Lens",
      "The old site, with a circle on your mouse that shows the new one.",
      () => <Lens />,
    ),
    design(
      "slices",
      "Slices",
      "Strips of the old page flip over into the new one as you move.",
      () => <Slices />,
    ),
    design(
      "replace",
      "Old one falls off",
      "The new site fills the tile. The old one is a card on top that slides away.",
      () => <Replace />,
    ),
  ],
  places: [
    design(
      "sky",
      "The sky right now",
      "The Blue Ridge at my local time. Move across to go through a day.",
      () => <Sky />,
    ),
    design(
      "homes",
      "Three states",
      "Vermont, Wisconsin and Virginia. The one you point at opens up.",
      () => <Homes />,
    ),
    design(
      "route",
      "How I got here",
      "One line through the three places I’ve lived. It draws itself on hover.",
      () => <Route />,
    ),
  ],
  projects: [
    design(
      "mosaic",
      "Color blocks",
      "Every project’s color and icon, edge to edge.",
      () => <Mosaic />,
    ),
    design(
      "spines",
      "Names in color",
      "A stripe for each project, so you can read what they are.",
      () => <Spines />,
    ),
    design(
      "posters",
      "Color fan",
      "The fan you have now, with bold colors instead of screenshots.",
      () => <Posters />,
    ),
  ],
  tools: [
    design(
      "doors",
      "Color doors",
      "A full height stripe for each tool. Point at one or tap it to see its name.",
      () => <Doors />,
    ),
    design(
      "one",
      "One at a time",
      "One huge logo. Move across and the whole tile changes to the next.",
      () => <OneTool />,
    ),
    design(
      "stickers",
      "Stickers",
      "Big stickers running off the edges, like a laptop lid.",
      () => <Stickers />,
    ),
  ],
};
