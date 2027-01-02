/* eslint-disable react-refresh/only-export-components */
// More full bleed versions: sketch to launch, Charlottesville and the other projects.
// Whatever moves under a mouse also has a button, for a finger.
import { useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Minus, Plus, RotateCw } from "lucide-react";
import { albemarle, nearby } from "../../data/albemarle";
import { SECONDS } from "../../data/songs";
import { mapLocations, usStates } from "../../data/usMap";
import { useOver, useScrub } from "../live";
import { Stage, times, vars, type Design } from "../kit";
import {
  all,
  CARDS,
  clockAt,
  paint,
  place,
  process,
  useMinutes,
  WORK,
} from "./bleedMore";
import { Picks } from "./project";

const design = (
  id: string,
  name: string,
  why: string,
  render: () => ReactNode,
): Design => ({ id, name, why, grows: true, render });

/* Sketch to launch */
/** Two lines where a tile is narrow. */
const Title = () => (
  <h2>
    Sketch <span>to launch</span>
  </h2>
);
const STAGES = ["Sketch", "Launch"] as const;
/** The languages in my own card, as parts of a circle. */
const SLICES: [part: number, color: string][] = [
  [54, "#1fc35f"],
  [17, "#3b82f6"],
  [12, "#f2b417"],
  [9, "#ef4b4b"],
  [8, "#9b5cf6"],
];
/** An uneven circle, like one drawn by hand, and a little past closed. */
const handCircle = (r: number, seed: number) =>
  `M${times(40, (i) => {
    const a = (i / 37) * 2 * Math.PI - 1.9;
    const wobble =
      r + Math.sin(a * 2 + seed) * 2.1 + Math.sin(a * 5 + seed) * 0.8 + i / 22;
    return `${(100 + wobble * Math.cos(a)).toFixed(1)} ${(100 + wobble * Math.sin(a)).toFixed(1)}`;
  }).join("L")}`;
function Donut() {
  const [built, set, events] = useOver();
  const starts = SLICES.map((_, i) =>
    SLICES.slice(0, i).reduce((sum, [part]) => sum + part, 0),
  );
  return (
    <Stage {...process} cls="d-bleed b-donut" {...events}>
      <div data-built={built || undefined} aria-hidden="true">
        <svg viewBox="0 0 200 200">
          <g className="b-built">
            {SLICES.map(([part, color], i) => (
              <circle
                key={color}
                cx="100"
                cy="100"
                r="71"
                pathLength="100"
                stroke={color}
                strokeDasharray={`${built ? part - 0.8 : 0} 100`}
                strokeDashoffset={built ? -starts[i] : 0}
              />
            ))}
          </g>
          <g className="b-pencil">
            <path d={handCircle(91, 0.4)} />
            <path d={handCircle(51, 2.1)} />
            <path d="M100 9.500 99 49M188 118l-37-5M44 170l25-30M11 88l38 5M54 24l20 32" />
          </g>
        </svg>
      </div>
      <Title />
      <div className="b-stage-picks">
        <Picks
          label="Show"
          options={STAGES}
          value={built ? "Launch" : "Sketch"}
          onPick={(stage) => set(stage === "Launch")}
        />
      </div>
    </Stage>
  );
}

const THREE = [
  ["Sketch", `${CARDS}wireframe-v0.1-sketch.webp`],
  ["Prototype", `${CARDS}card02.webp`],
  ["Launch", "/images/coder-cards/card-v2.webp"],
] as const;
const THREE_NAMES = THREE.map(([name]) => name);
function Steps() {
  const [over, scrub] = useScrub(THREE.length);
  const [kept, setKept] = useState(0);
  const at = over ?? kept;
  return (
    <Stage {...process} cls="d-bleed b-steps" {...scrub}>
      <div aria-hidden="true">
        {THREE.map(([name, src], i) => (
          <img
            key={name}
            src={src}
            alt=""
            draggable={false}
            data-on={i <= at || undefined}
          />
        ))}
      </div>
      <h2>Sketch to launch</h2>
      <div className="b-stage-picks">
        <Picks
          label="Show"
          options={THREE_NAMES}
          value={THREE_NAMES[at]}
          onPick={(name) => setKept(THREE_NAMES.indexOf(name))}
        />
      </div>
    </Stage>
  );
}

/** When I commit, from 0 at the top to 100 at the bottom. */
const busy = (x: number) => {
  const hill = (at: number, wide: number, tall: number) =>
    tall * Math.exp(-(((x - at) / wide) ** 2));
  return 88 - hill(0.2, 0.09, 22) - hill(0.5, 0.11, 46) - hill(0.82, 0.13, 66);
};
const SMOOTH = times(81, (i) => `${(i / 80) * 100} ${busy(i / 80)}`).join("L");
const SHAKY = times(
  81,
  (i) =>
    `${(i / 80) * 100} ${busy(i / 80) + Math.sin(i * 1.9) * 1.1 + Math.sin(i * 0.7) * 1.3}`,
).join("L");
const STOPS = 60;
function Pencil() {
  const [over, scrub] = useScrub(STOPS);
  const [kept, setKept] = useState(0.56);
  const at = over === null ? kept : 0.04 + (over / (STOPS - 1)) * 0.92;
  return (
    <Stage {...process} cls="d-bleed b-line" {...scrub}>
      <div className="b-chart" aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path className="b-fill" d={`M0 100L${SMOOTH}L100 100z`} />
          <path className="b-top" d={`M${SMOOTH}`} />
        </svg>
      </div>
      <Title />
      <div
        className="b-drawing"
        aria-hidden="true"
        data-following={over !== null || undefined}
        style={vars({ "--at": `${at * 100}%`, "--on": `${busy(at)}%` })}
      >
        <div>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d={`M${SHAKY}`} />
            <path d="M3 8 3.700 50 3.200 95.500 50 96.300 99 95.300" />
          </svg>
          {/* The same title, dark where it is on paper. */}
          <Title />
        </div>
        <svg className="b-tip" viewBox="0 0 60 220">
          <path d="M30 0 6 46h48z" fill="#f3d3a4" />
          <path d="M30 0 21.600 16h16.800z" fill="#17171a" />
          <path d="M6 46h16v130H6z" fill="#ffc62e" />
          <path d="M22 46h16v130H22z" fill="#ffd966" />
          <path d="M38 46h16v130H38z" fill="#eaa600" />
          <path d="M6 176h48v16H6z" fill="#b9bdc9" />
          <path
            d="M6 192h48v16a12 12 0 0 1-12 12H18a12 12 0 0 1-12-12z"
            fill="#f08a9a"
          />
        </svg>
      </div>
      <div className="b-stage-picks">
        <Picks
          label="Show"
          options={STAGES}
          value={at > 0.5 ? "Sketch" : "Launch"}
          onPick={(stage) => setKept(stage === "Sketch" ? 0.92 : 0.08)}
        />
      </div>
    </Stage>
  );
}

const LINEUP = [
  "wireframe-v0.1-sketch",
  "card01-jul22",
  "card02",
  "card03",
  "final-sep13",
];
function Lineup() {
  const [at, scrub] = useScrub(LINEUP.length);
  return (
    <Stage {...process} cls="d-bleed b-lineup" {...scrub}>
      <div aria-hidden="true" data-scrub>
        {LINEUP.map((name, i) => (
          <img
            key={name}
            src={`${CARDS}${name}.webp`}
            alt=""
            draggable={false}
            data-on={i === at || undefined}
            style={vars({ "--i": i })}
          />
        ))}
      </div>
      <Title />
    </Stage>
  );
}

/* Charlottesville */
const [VT, WI, VA] = mapLocations;
const Zoom = ({
  out,
  onFlip,
}: {
  out: boolean;
  onFlip: (out: boolean) => void;
}) => (
  <button
    className="b-round b-out"
    aria-label={
      out ? "Zoom in on Charlottesville" : "Zoom out to Vermont and Wisconsin"
    }
    onClick={() => onFlip(!out)}
  >
    {out ? <Plus strokeWidth={3} /> : <Minus strokeWidth={3} />}
  </button>
);
/** All but Alaska and Hawaii. */
const LOWER_48 = usStates.filter(({ id }) => id !== "02" && id !== "15");
function Cville() {
  const [out, flip, events] = useOver();
  const minutes = useMinutes();
  return (
    <Stage {...place} cls="d-bleed b-cville" {...events}>
      <svg viewBox="0 0 975 610" aria-hidden="true">
        <g data-out={out || undefined}>
          {LOWER_48.map(({ id, path }) => (
            <path key={id} d={path} data-state={id} />
          ))}
          <path className="b-near" d={nearby} />
          <path className="b-home" d={albemarle} />
          <path className="b-pin" d={`M${VA.x} ${VA.y}h0`} />
          {[VT, WI].map(({ name, x, y }) => (
            <path key={name} className="b-pin b-was" d={`M${x} ${y}h0`} />
          ))}
        </g>
        <text data-out={out || undefined} x="852" y="88" textAnchor="end">
          Vermont
        </text>
        <text data-out={out || undefined} x="530" y="212" textAnchor="end">
          Wisconsin
        </text>
      </svg>
      <h2>
        Charlottesville<span>, VA</span>
        <small>{clockAt(minutes)}</small>
      </h2>
      <Zoom out={out} onFlip={flip} />
    </Stage>
  );
}

const columns = (count: number, from: number, gap: number) =>
  times(count, (i) => from + i * gap);
const Rotunda = () => (
  <svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMax meet">
    <path d="M-900-900h2100v1200h-2100z" fill="#ffc38a" />
    <circle cx="232" cy="62" r="30" fill="#fff1c4" />
    <path
      d="M-700 150h400c90-50 150-20 210-40s100-30 160 4 90 10 140-16 110-10 160 16 130-10 230 30v160h-1300z"
      fill="#8a6fb0"
    />
    <path
      d="M-700 186h400c110-34 180 6 260-16s120-20 190 2 120-14 190-4 150-10 260 20v120h-1300z"
      fill="#4f4a8c"
    />
    <path d="M-700 222h1700v90h-1700z" fill="#3f9a5a" />
    <path d="M118 222h64l44 90H74z" fill="#f2dcc0" />
    <path d="M84 140a66 62 0 0 1 132 0z" fill="#fff" />
    <path d="M84 140a66 62 0 0 1 66-62v62z" fill="#e6e8f2" />
    <path d="M76 138h148v9H76z" fill="#fff" />
    <path d="M70 147h160v72H70z" fill="#b4472f" />
    <path d="M92 168 150 138l58 30z" fill="#fff" />
    <path d="m112 164 38-19 38 19z" fill="#e6e8f2" />
    <path d="M92 168h116v8H92z" fill="#fff" />
    <path d="M96 176h108v43H96z" fill="#7d2c1c" />
    {columns(6, 97, 19.4).map((x) => (
      <path key={x} d={`M${x} 176h9v43h-9z`} fill="#fff" />
    ))}
    <path d="M86 219h128v5H86zM80 224h140v6H80zM74 230h152v7H74z" fill="#fff" />
    {[-60, 20, 280, 352].map((x) => (
      <g key={x}>
        <path d={`M${x - 4} 206h8v32h-8z`} fill="#5c3a26" />
        <circle cx={x} cy="184" r="31" fill="#24643d" />
      </g>
    ))}
  </svg>
);
const Steeple = () => (
  <svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMax meet">
    <path d="M-900-900h2100v1200h-2100z" fill="#a9dcf5" />
    <path
      d="M-700 190h400L-170 90-80 160 40 60l80 76 70-46 130 90 110-70 170 90v130h-1300z"
      fill="#2f7d55"
    />
    <path
      d="M-700 220h400c130-50 200 0 300-20s140-20 210 0 170-30 390 10v110h-1300z"
      fill="#1f5f3f"
    />
    <path d="M-700 246h1700v60h-1700z" fill="#79b85a" />
    <path d="M143 96 150 40l7 56z" fill="#3b4457" />
    <path d="M138 96h24v26h-24z" fill="#fff" />
    <path d="M132 122h36v46h-36z" fill="#eef1f6" />
    <circle cx="150" cy="140" r="8" fill="#3b4457" />
    <path d="m104 192 46-34 46 34z" fill="#3b4457" />
    <path d="M110 190h80v62h-80z" fill="#fff" />
    <path d="M141 252v-26a9 9 0 0 1 18 0v26z" fill="#b3261e" />
    <path d="M120 206h11v22h-11zM169 206h11v22h-11z" fill="#3b4457" />
    {[
      [60, 210, 30, "#e8502f"],
      [20, 224, 24, "#f5a623"],
      [236, 208, 32, "#f5a623"],
      [282, 224, 25, "#e8502f"],
      [-60, 214, 30, "#d93a2b"],
      [352, 212, 30, "#f7c244"],
    ].map(([x, y, r, fill]) => (
      <g key={x}>
        <path d={`M${+x - 3} ${y}h6v${+r + 14}h-6z`} fill="#5c3a26" />
        <circle cx={x} cy={y} r={r} fill={`${fill}`} />
      </g>
    ))}
  </svg>
);
const Capitol = () => (
  <svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMax meet">
    <path d="M-900-900h2100v1200h-2100z" fill="#f2545b" />
    <circle cx="60" cy="96" r="38" fill="#ffd9a0" />
    <path d="M-700 204h1700v20h-1700z" fill="#8f1d2c" />
    <path d="M147 42h6v24h-6z" fill="#ffd34d" />
    <path d="M138 66h24v16h-24z" fill="#fff" />
    <path d="M110 132a40 50 0 0 1 80 0z" fill="#fff" />
    <path d="M110 132a40 50 0 0 1 40-50v50z" fill="#e9e4ea" />
    <path d="M104 132h92v7h-92zM112 139h76v34h-76z" fill="#fff" />
    {columns(6, 117, 12.4).map((x) => (
      <path key={x} d={`M${x} 143h5v26h-5z`} fill="#c9bfcb" />
    ))}
    <path d="M44 184h212v40H44z" fill="#e9e4ea" />
    <path d="M100 184 150 160l50 24zM100 184h100v40H100z" fill="#fff" />
    {columns(6, 107, 16).map((x) => (
      <path key={x} d={`M${x} 190h7v34h-7z`} fill="#c9bfcb" />
    ))}
    {[54, 72, 214, 232].map((x) => (
      <path key={x} d={`M${x} 194h10v18h-10z`} fill="#b5a6b8" />
    ))}
    <path d="M-700 224h1700v90h-1700z" fill="#2b7fc0" />
    <path
      d="M110 238h80M130 250h110M60 250h40M84 264h130M20 238h46M220 236h50"
      fill="none"
      stroke="#8cc7ee"
      strokeWidth="4"
      strokeLinecap="round"
    />
  </svg>
);
const TOWNS = [
  ["Vermont", Steeple],
  ["Wisconsin", Capitol],
  ["Charlottesville", Rotunda],
] as const;
function Towns() {
  const [out, flip, events] = useOver();
  return (
    <Stage {...place} cls="d-bleed b-towns" {...events}>
      <ol data-out={out || undefined}>
        {TOWNS.map(([name, Scene], i) => (
          <li key={name} aria-hidden={(i < 2 && !out) || undefined}>
            <div aria-hidden="true">
              <Scene />
            </div>
            <b>{name}</b>
          </li>
        ))}
      </ol>
      <Zoom out={out} onFlip={flip} />
    </Stage>
  );
}

/* More work */
const [SONGS, STUDY, RUN, BALLOT, TRACKER, PAGE, CARD, , TIME] = WORK;
/** A piece of each project's own picture, 120 by 80. */
const SNIPS: [work: (typeof WORK)[number], art: ReactNode][] = [
  [
    SONGS,
    SECONDS.slice(4, 18).map((s, i) => (
      <rect
        key={i}
        x={i * 8.7}
        y={58 - (s - 197) * 0.75}
        width="7.400"
        height="90"
        fill={
          i > 10 ? "var(--hi)" : "color-mix(in srgb, var(--ink) 34%, var(--bg))"
        }
      />
    )),
  ],
  [
    TRACKER,
    times(6, (i) => (
      <circle
        key={i}
        cx="118"
        cy="92"
        r={22 + i * 17}
        fill="none"
        stroke={
          i === 3
            ? "var(--hi)"
            : "color-mix(in srgb, var(--ink) 50%, transparent)"
        }
        strokeWidth={i === 3 ? 9 : 2}
      />
    )),
  ],
  [
    CARD,
    [
      [8, 10, 32, 42, "#8f86d8"],
      [44, 10, 42, 18, "#2f7d55"],
      [44, 32, 42, 58, "#fff"],
      [8, 56, 32, 34, "#f2e48a"],
      [90, 10, 40, 30, "#58b89c"],
      [90, 44, 40, 46, "#e8a9a6"],
    ].map(([x, y, w, h, fill], i) => (
      <rect key={i} x={x} y={y} width={w} height={h} rx="5" fill={`${fill}`} />
    )),
  ],
  [
    TIME,
    times(70, (i) => (
      <circle
        key={i}
        cx={(i % 10) * 12 + 6}
        cy={Math.floor(i / 10) * 12 + 4}
        r="4.300"
        fill={
          i < 38
            ? "var(--ink)"
            : "color-mix(in srgb, var(--ink) 30%, transparent)"
        }
      />
    )),
  ],
  [
    RUN,
    <g key="track" fill="none" stroke="var(--hi)" strokeWidth="7">
      <rect x="14" y="16" width="130" height="52" rx="26" />
      <rect x="27" y="29" width="104" height="26" rx="13" strokeWidth="3" />
    </g>,
  ],
  [
    STUDY,
    <g key="dots">
      {times(64, (i) => (
        <circle
          key={i}
          cx={(i * 37.7) % 120}
          cy={42 + Math.sin(i * 2.4) * 15 + Math.sin(i * 5.1) * 15}
          r="3.100"
          fill="var(--hi)"
          opacity="0.75"
        />
      ))}
      <path d="M0 38 120 45" stroke="var(--ink)" strokeWidth="4" />
    </g>,
  ],
  [
    PAGE,
    <g key="page">
      <path d="M26 14h68v80H26z" fill="#fff" />
      <path
        d="M36 28h30M36 41h48M36 52h48M36 63h34"
        stroke="var(--snip-page, #0d5e5a)"
        strokeWidth="5"
      />
    </g>,
  ],
  [
    BALLOT,
    <g key="map">
      {(
        [
          ["both", "#58d6a7"],
          ["give", "#ffc14d"],
          ["vote", "#d39aff"],
          ["neither", "#93a2ea"],
        ] as const
      ).map(([type, fill]) => (
        <foreignObject key={type} x="0" y="2" width="130" height="82">
          <i
            className="b-snip-map"
            style={{
              background: `var(--snip-${type}, ${fill})`,
              maskImage: `url(/images/counties/${type}.svg)`,
            }}
          />
        </foreignObject>
      ))}
    </g>,
  ],
];
const Snips = () => (
  <Stage {...all} cls="d-bleed b-snips">
    <div aria-hidden="true">
      {SNIPS.map(([work, art], i) => (
        <span key={work[0]} style={paint(work, i)}>
          <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice">
            {art}
          </svg>
        </span>
      ))}
    </div>
    <h2>More work</h2>
  </Stage>
);
function OneByOne() {
  const [at, setAt] = useState(4);
  const work = WORK[at];
  const Icon = work[1];
  const go = (by: number) => setAt((at + by + WORK.length) % WORK.length);
  return (
    <Stage {...all} cls="d-bleed b-solo">
      <div key={at} aria-hidden="true" style={paint(work, at)}>
        <Icon />
      </div>
      <h2 style={paint(work, at)}>
        <small>More work</small>
        {work[0]}
      </h2>
      <div
        className="b-arrows"
        style={paint(work, at)}
        role="group"
        aria-label="Projects"
      >
        <button
          className="b-round"
          aria-label="Previous project"
          onClick={() => go(-1)}
        >
          <ArrowLeft strokeWidth={3} />
        </button>
        <button
          className="b-round"
          aria-label="Next project"
          onClick={() => go(1)}
        >
          <ArrowRight strokeWidth={3} />
        </button>
      </div>
    </Stage>
  );
}
/** One wedge of a wheel with ten, 100 across, pointing up. */
const WEDGE = (() => {
  const a = Math.PI / WORK.length;
  const [x, y] = [100 * Math.sin(a), 100 * Math.cos(a)];
  return `M0 0L${-x} ${-y}A100 100 0 0 1 ${x} ${-y}z`;
})();
function Wheel() {
  const [turn, setTurn] = useState(0);
  const top = WORK[turn % WORK.length];
  return (
    <Stage {...all} cls="d-bleed b-wheel">
      <div aria-hidden="true">
        <svg viewBox="-100 -100 200 200">
          <g style={{ rotate: `${turn * -36}deg` }}>
            {WORK.map((work, i) => {
              const Icon = work[1];
              return (
                <g
                  key={work[0]}
                  transform={`rotate(${i * 36})`}
                  style={paint(work, i)}
                >
                  <path d={WEDGE} fill="var(--bg)" />
                  <svg x="-13" y="-85" width="26" height="26">
                    <Icon />
                  </svg>
                </g>
              );
            })}
          </g>
          <circle r="54" fill="#17173a" />
        </svg>
      </div>
      <h2>More work</h2>
      <p>{top[0]}</p>
      <button
        className="b-round"
        aria-label="Turn the wheel"
        onClick={() => setTurn(turn + 1)}
      >
        <RotateCw strokeWidth={3} />
      </button>
    </Stage>
  );
}

export const NEW_POSTERS = {
  process: [
    design(
      "donut",
      "Circle to chart",
      "The circle from my sketch turns into the real chart. Hover or press Launch.",
      () => <Donut />,
    ),
    design(
      "steps",
      "Three steps",
      "My sketch, the prototype and the launched card, one button for each.",
      () => <Steps />,
    ),
    design(
      "pencil",
      "Pencil line",
      "My drawn line on one side and the finished chart on the other. The pencil follows you.",
      () => <Pencil />,
    ),
    design(
      "lineup",
      "Growing up",
      "Every version in a row, getting bigger until the one we launched.",
      () => <Lineup />,
    ),
  ],
  places: [
    design(
      "cville",
      "Map that zooms out",
      "Charlottesville in the middle of Virginia. Hover or press minus and it pulls back to the whole country.",
      () => <Cville />,
    ),
    design(
      "towns",
      "Three places",
      "The Rotunda fills the tile. Hover or press minus, and Vermont and Wisconsin come in.",
      () => <Towns />,
    ),
  ],
  projects: [
    design(
      "snips",
      "Pieces of each one",
      "The mosaic, with a piece of each project’s picture instead of an icon.",
      () => <Snips />,
    ),
    design(
      "solo",
      "One at a time",
      "A full tile for each project, with arrows to go through them.",
      () => <OneByOne />,
    ),
    design(
      "wheel",
      "Wheel",
      "A color for every project. The button turns it to the next one.",
      () => <Wheel />,
    ),
  ],
};
