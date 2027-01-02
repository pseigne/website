/* eslint-disable react-refresh/only-export-components */
// Fifth round: the picture fills the whole tile, with as few words as it can carry.
import {
  useState,
  type ComponentProps,
  type PointerEvent,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import { usStates } from "../../data/usMap";
import {
  clockOf,
  CUTOFFS,
  CUTOFF,
  FIRST,
  RUNNERS,
  SEASONS,
} from "../../windows/film/trackerData";
import { WINDOWS } from "../../windows/content";
import { useScrub } from "../live";
import { Stage, times, vars, type Design } from "../kit";
import { Picks, Top, WINTERS } from "./project";
import * as Icons from "./projectIcons";

type Events = Partial<
  Pick<
    ComponentProps<typeof Stage>,
    "onPointerDown" | "onPointerMove" | "onPointerLeave" | "onPointerCancel"
  >
>;
/** Keeps --mx and --my under the pointer, from 0 to 1, until it leaves. */
export const follow: Events = {
  onPointerMove: (event: PointerEvent<HTMLElement>) => {
    const tile = event.currentTarget;
    const box = tile.getBoundingClientRect();
    tile.dataset.follow = "";
    tile.style.setProperty(
      "--mx",
      ((event.clientX - box.left) / box.width).toFixed(3),
    );
    tile.style.setProperty(
      "--my",
      ((event.clientY - box.top) / box.height).toFixed(3),
    );
  },
  onPointerLeave: (event: PointerEvent<HTMLElement>) => {
    const tile = event.currentTarget;
    delete tile.dataset.follow;
    tile.style.removeProperty("--mx");
    tile.style.removeProperty("--my");
  },
};

/** A project: its name along the top, over a picture that reaches every edge. */
function Poster({
  id,
  cls,
  to,
  top,
  ask,
  fact,
  events = {},
  at,
  controls,
  children,
}: {
  id: string;
  cls: string;
  to: string;
  top: ComponentProps<typeof Top>;
  ask?: ReactNode;
  /** One number, for a tile with room for it. */
  fact?: [big: string, label: string];
  events?: Events;
  at?: number;
  /** Buttons, over everything else. They work the same with a finger. */
  controls?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Stage
      cls={`d-project d-project-${id} d-bleed ${cls}`}
      hue="gray"
      to={to}
      about={top.name}
      {...events}
    >
      <div className="b-art" data-at={at} aria-hidden="true">
        {children}
      </div>
      <div className="p-in" data-at={at} data-crowded>
        <Top {...top} />
        {ask && <h2>{ask}</h2>}
        {fact && (
          <dl className="p-more b-fact">
            <dt>{fact[0]}</dt>
            <dd>{fact[1]}</dd>
          </dl>
        )}
      </div>
      {controls}
    </Stage>
  );
}

/* Neon */
const neon = {
  id: "neon",
  to: WINDOWS.neon.path,
  top: {
    icon: () => <i className="b-emblem" />,
    name: "Neon.ai Website",
    short: "Neon.ai",
    tools: ["React", "TypeScript"],
  } satisfies ComponentProps<typeof Top>,
};
const IDENTITY = "Redesigned Neon AI’s Website and Brand Identity";
const VISITORS: [string, string] = ["Thousands", "of visitors a month"];
const PARTS = ["The website", "The logo", "The font", "The line", "The color"];
function NeonBands() {
  const [at, scrub] = useScrub(5);
  const [kept, setKept] = useState(1);
  const open = useNavigate();
  const shown = at ?? kept;
  return (
    <Poster
      {...neon}
      cls="b-bands"
      ask={IDENTITY}
      fact={VISITORS}
      events={scrub}
      controls={
        <div className="b-parts" role="group" aria-label="Parts of the brand">
          {PARTS.map((part, i) => (
            <button
              key={part}
              data-part
              data-on={shown === i || undefined}
              aria-label={part}
              aria-pressed={shown === i}
              // The one that is open goes to the project, like the rest of the tile.
              onClick={() =>
                shown === i
                  ? open(neon.to, { state: { fromPortfolio: true } })
                  : setKept(i)
              }
            />
          ))}
        </div>
      }
    >
      <div data-scrub>
        {[
          <img
            key="site"
            src="/projects/neon-ai/live/home.webp"
            alt=""
            draggable={false}
          />,
          <i key="logo" className="b-emblem" />,
          <b key="font">Aa</b>,
          <b key="line">
            Own
            <br />
            your AI.
          </b>,
          <i key="gradient" className="b-emblem" />,
        ].map((part, i) => (
          <span key={i} data-on={shown === i || undefined}>
            {part}
          </span>
        ))}
      </div>
    </Poster>
  );
}
const PAINTS = ["Gradient", "Purple", "Red", "Blue", "White"];
function NeonPaint() {
  const [at, scrub] = useScrub(5);
  const [kept, setKept] = useState(0);
  const shown = at ?? kept;
  return (
    <Poster
      {...neon}
      cls="b-paint"
      ask={IDENTITY}
      fact={VISITORS}
      at={shown}
      events={{
        ...scrub,
        onPointerMove: (event) => {
          follow.onPointerMove!(event);
          scrub.onPointerMove(event);
        },
      }}
      controls={
        <div className="b-swatches" role="group" aria-label="Brand color">
          {PAINTS.map((name, i) => (
            <button
              key={name}
              aria-label={name}
              aria-pressed={shown === i}
              onClick={() => setKept(i)}
            />
          ))}
        </div>
      }
    >
      {times(5, (i) => (
        <span key={i} data-on={i <= shown || undefined}>
          <i className="b-emblem" />
        </span>
      ))}
    </Poster>
  );
}
const LINES = ["Redesigned", "Neon AI’s Website", "and Brand Identity"];
const NeonType = () => (
  <Poster
    {...neon}
    cls="b-type"
    ask={
      <>
        {LINES.map((line) => (
          <span key={line} aria-hidden="true">
            {[...line].map((letter, i) => (
              <i key={i}>{letter}</i>
            ))}
          </span>
        ))}
      </>
    }
    events={{
      onPointerMove: ({ currentTarget, clientX, clientY }) => {
        const { width } = currentTarget.getBoundingClientRect();
        for (const letter of currentTarget.querySelectorAll<HTMLElement>(
          "h2 i",
        )) {
          const box = letter.getBoundingClientRect();
          const far = Math.hypot(
            box.left + box.width / 2 - clientX,
            (box.top + box.height / 2 - clientY) * 1.4,
          );
          const near = Math.max(0, 1 - far / (width * 0.3));
          letter.style.setProperty("--near", near.toFixed(2));
        }
      },
      onPointerLeave: ({ currentTarget }) =>
        currentTarget
          .querySelectorAll<HTMLElement>("h2 i")
          .forEach((letter) => letter.style.removeProperty("--near")),
    }}
  >
    <i className="b-emblem" />
  </Poster>
);

/* Beyond the Ballot Box */
const ballot = {
  id: "ballot",
  to: WINDOWS.ballot.path,
  top: {
    icon: Icons.Trend,
    name: "Beyond the Ballot Box",
    short: "The Ballot Box",
    tools: ["Python", "SQL"],
  } satisfies ComponentProps<typeof Top>,
};
const TYPES = [
  ["both", "Both"],
  ["give", "Only donate"],
  ["vote", "Only vote"],
  ["neither", "Neither"],
] as const;
const QUESTION = "Do the places that donate also vote?";
const Counties = ({ lit }: { lit?: number | null }) =>
  TYPES.map(([type], i) => (
    <i
      key={type}
      className="b-counties"
      data-group={type}
      data-dim={(lit != null && lit !== i) || undefined}
      style={{ maskImage: `url(/images/counties/${type}.svg)` }}
    />
  ));
function BallotSweep() {
  const [over, setOver] = useState<number | null>(null);
  const [kept, setKept] = useState<number | null>(null);
  const at = over ?? kept;
  return (
    <Poster
      {...ballot}
      cls="b-sweep"
      ask={QUESTION}
      fact={["58 million", "rows of donations"]}
      controls={
        <div
          className="b-types"
          role="group"
          aria-label="Show the counties that do"
        >
          {TYPES.map(([type, name], i) => (
            <button
              key={type}
              data-group={type}
              data-dim={(at !== null && at !== i) || undefined}
              aria-pressed={kept === i}
              onClick={() => setKept(kept === i ? null : i)}
              onPointerEnter={(event) =>
                event.pointerType === "mouse" && setOver(i)
              }
              onPointerLeave={() => setOver(null)}
            >
              {name}
            </button>
          ))}
        </div>
      }
    >
      <Counties lit={at} />
    </Poster>
  );
}
function BallotFour() {
  const [over, setOver] = useState<[number, number] | null>(null);
  return (
    <Poster
      {...ballot}
      cls="b-four"
      events={{
        onPointerMove: ({ currentTarget, clientX, clientY }) => {
          const box = currentTarget
            .querySelector(".b-art > div")!
            .getBoundingClientRect();
          setOver([
            clientX < box.left + box.width / 2 ? 0 : 1,
            clientY < box.top + box.height / 2 ? 0 : 1,
          ]);
        },
        onPointerLeave: () => setOver(null),
      }}
    >
      <div
        style={{
          gridTemplateColumns: over
            ? over[0]
              ? "1fr 2fr"
              : "2fr 1fr"
            : "1fr 1fr",
          gridTemplateRows: over
            ? over[1]
              ? "1fr 2fr"
              : "2fr 1fr"
            : "1fr 1fr",
        }}
      >
        {TYPES.map(([type, name], i) => (
          <span
            key={type}
            data-group={type}
            data-on={(over && over[0] + over[1] * 2 === i) || undefined}
          >
            <i style={{ maskImage: `url(/images/counties/${type}.svg)` }} />
            <b>{name}</b>
          </span>
        ))}
      </div>
    </Poster>
  );
}
const BallotZoom = () => (
  <Poster {...ballot} cls="b-zoom" ask={QUESTION}>
    <div>
      <Counties />
    </div>
  </Poster>
);

/* NCAA tracker */
const tracker = {
  id: "tracker",
  to: WINDOWS.tracker.path,
  top: {
    icon: Icons.Stopwatch,
    name: "NCAA Qualification Tracker",
    short: "NCAA Tracker",
    tools: ["React", "Python"],
  } satisfies ComponentProps<typeof Top>,
};
function TrackerClock() {
  const [who, setWho] = useState<"Men" | "Women">("Men");
  const [length, setLength] = useState<"Mile" | "5000m">("Mile");
  const name = `${who}’s ${length === "Mile" ? "mile" : length}`;
  const event = CUTOFFS.find((one) => one.name === name)!;
  return (
    <Poster
      {...tracker}
      cls="b-clock"
      ask={
        <>
          {clockOf(event.times[SEASONS - 1])}
          {/* Only where there is no room for the switches. */}
          <small>{name}</small>
        </>
      }
      controls={
        <div className="b-picks">
          <Picks
            label="Who"
            options={["Men", "Women"]}
            value={who}
            onPick={setWho}
          />
          <Picks
            label="Event"
            options={["Mile", "5000m"]}
            value={length}
            onPick={setLength}
          />
        </div>
      }
    >
      {times(7, (i) => (
        <u key={i} />
      ))}
    </Poster>
  );
}
const { times: MILE } = CUTOFFS[0];
const [FAST, SLOW] = [Math.min(...MILE), Math.max(...MILE)];
function TrackerSeasons() {
  const [at, scrub] = useScrub(SEASONS, "y");
  const season = at ?? SEASONS - 1;
  return (
    <Poster
      {...tracker}
      cls="b-seasons"
      ask={
        <>
          {clockOf(MILE[season])}
          <small>in {FIRST + season}</small>
        </>
      }
      events={scrub}
    >
      <div data-scrub>
        {MILE.map((mark, i) => (
          <i
            key={i}
            data-on={i === season || undefined}
            style={vars({
              "--far": `${95 - ((mark - FAST) / (SLOW - FAST)) * 45}%`,
            })}
          />
        ))}
      </div>
    </Poster>
  );
}
/** The bend of a track seen from above, with its middle off the corner of the tile. */
const BEND = { x: 455, y: 330, first: 92, lane: 24 };
const onBend = (lane: number, degrees: number) => {
  const r = BEND.first + (lane + 0.5) * BEND.lane;
  const a = (degrees * Math.PI) / 180;
  return [BEND.x + r * Math.cos(a), BEND.y + r * Math.sin(a)] as const;
};
const PACK = RUNNERS.map(({ x, y }, i) => {
  const lane = Math.round((x - 874.5) / 20.5);
  // The leaders are the furthest around, and the line is at 16th.
  return { at: onBend(lane, 247 - ((y - 343.5) / 540) * 112), out: i > CUTOFF };
});
const TrackerBend = () => {
  const [x1, y1] = onBend(-0.5, 247);
  const [x2, y2] = onBend(7.5, 247);
  return (
    <Poster
      {...tracker}
      cls="b-bend"
      ask={
        <>
          Top 16
          <br />
          go to nationals
        </>
      }
    >
      <svg viewBox="0 0 467 268" preserveAspectRatio="xMaxYMax slice">
        <circle
          cx={BEND.x}
          cy={BEND.y}
          r={BEND.first + 4 * BEND.lane}
          strokeWidth={8 * BEND.lane}
        />
        {times(9, (i) => (
          <circle
            key={i}
            cx={BEND.x}
            cy={BEND.y}
            r={BEND.first + i * BEND.lane}
          />
        ))}
        <line x1={x1} y1={y1} x2={x2} y2={y2} />
        <g style={{ transformOrigin: `${BEND.x}px ${BEND.y}px` }}>
          {PACK.map(({ at: [cx, cy], out }, i) => (
            <path key={i} d={`M${cx} ${cy}h0`} data-out={out || undefined} />
          ))}
        </g>
      </svg>
    </Poster>
  );
};

/* The runner study */
const study = {
  id: "study",
  to: WINDOWS.study.path,
  top: {
    icon: Icons.Cap,
    name: "AI & ML Final Class Project",
    short: "AI & ML Project",
    tools: ["Python", "scikit-learn"],
  } satisfies ComponentProps<typeof Top>,
};
const FASTER = "Do weather and school make you faster?";
const WEATHER = [
  ["Cold", 0, Icons.Snow],
  ["Mild", 3, null],
  ["Warm", 5, Icons.Sun],
] as const;
function StudyDots() {
  const [over, scrub] = useScrub(WINTERS.length);
  const [kept, setKept] = useState<number | null>(null);
  const at = over ?? kept;
  return (
    <Poster
      {...study}
      cls="b-dots"
      ask={
        at === null ? (
          FASTER
        ) : (
          <>
            {WINTERS[at][0]}°F winters:
            <br />
            {WINTERS[at][1]} sec faster a year
          </>
        )
      }
      fact={["9.5%", "explained by the best model"]}
      events={scrub}
      controls={
        <div className="b-weather" role="group" aria-label="Winters">
          {WEATHER.map(([name, step, Icon]) => (
            <button
              key={name}
              aria-pressed={kept === step}
              onClick={() => setKept(kept === step ? null : step)}
            >
              {Icon && <Icon />}
              {name}
            </button>
          ))}
        </div>
      }
    >
      <div
        data-read={at !== null || undefined}
        style={vars({ "--at": at ?? 2 })}
      >
        <i />
        <i />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M-2 49L102 54" />
        </svg>
      </div>
    </Poster>
  );
}
function StudyWinters() {
  const [at, scrub] = useScrub(WINTERS.length);
  return (
    <Poster
      {...study}
      cls="b-winters"
      ask={
        at === null ? (
          FASTER
        ) : (
          <>
            {WINTERS[at][0]}°F winters
            <br />
            {WINTERS[at][1]} sec faster a year
          </>
        )
      }
      events={scrub}
    >
      <div>
        {WINTERS.map(([temp, gain], i) => (
          <span
            key={temp}
            data-on={i === at || undefined}
            style={vars({ "--tall": `${(gain / 17) * 50}%`, "--i": i })}
          />
        ))}
        <Icons.Snow />
        <Icons.Sun />
      </div>
    </Poster>
  );
}
/** 19 of 200 is the 9.5% that the best model could explain. */
const LIT = [
  7, 18, 24, 41, 53, 66, 72, 89, 97, 104, 112, 121, 133, 146, 151, 165, 178,
  184, 196,
];
const StudyCrowd = () => (
  <Poster
    {...study}
    cls="b-crowd"
    ask={
      <>
        My best model
        <br />
        explained 9.5%
      </>
    }
  >
    <svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice">
      {times(200, (i) => (
        <g
          key={i}
          transform={`translate(${(i % 20) * 10 + 5} ${Math.floor(i / 20) * 10 + 5})`}
          data-lit={LIT.includes(i) || undefined}
        >
          <path d="M-2.700 4.400c1-1.200 1.300-3 1.500-4.800h2.400c.2 1.800.5 3.600 1.500 4.800z" />
          <circle cy="-2" r="2" />
        </g>
      ))}
    </svg>
  </Poster>
);

const design = (
  id: string,
  name: string,
  why: string,
  render: () => ReactNode,
): Design => ({ id, name, why, grows: true, render });
/** State shapes, for the location tile. */
export const stateOf = (id: string) =>
  usStates.find((state) => state.id === id)!.path;
export const POSTERS = {
  neon: [
    design(
      "bands",
      "Parts of the brand",
      "Move across or tap to open each part: the site, the logo, the font and the line.",
      () => <NeonBands />,
    ),
    design(
      "paint",
      "One logo, every color",
      "Each brand color washes over the tile. Move across it, or press a color.",
      () => <NeonPaint />,
    ),
    design(
      "type",
      "The font is the tile",
      "Letters get heavy near your mouse. No pictures at all.",
      () => <NeonType />,
    ),
  ],
  ballot: [
    design(
      "sweep",
      "Big map",
      "Press one of the four types to leave only its counties lit.",
      () => <BallotSweep />,
    ),
    design(
      "four",
      "Four colors",
      "Each type gets its own corner. Point at one and it grows.",
      () => <BallotFour />,
    ),
    design(
      "zoom",
      "Up close",
      "Counties fill the tile, and hovering pulls back to the whole country.",
      () => <BallotZoom />,
    ),
  ],
  tracker: [
    design(
      "clock",
      "Just the time",
      "One huge cutoff, with two switches for the event.",
      () => <TrackerClock />,
    ),
    design(
      "seasons",
      "Every cutoff in a race",
      "A lane for every season since 2013. Move up and down to read one.",
      () => <TrackerSeasons />,
    ),
    design(
      "bend",
      "The bend",
      "The 50 fastest milers on a track. The 16 past the line make it.",
      () => <TrackerBend />,
    ),
  ],
  study: [
    design(
      "dots",
      "Every runner, edge to edge",
      "All the dots fill the tile. Move across or press a button to compare winters.",
      () => <StudyDots />,
    ),
    design(
      "winters",
      "Cold to warm",
      "A column for each kind of winter, and they barely change.",
      () => <StudyWinters />,
    ),
    design(
      "crowd",
      "The answer in people",
      "A crowd where 9.5% are lit up. It gives the result, not the question.",
      () => <StudyCrowd />,
    ),
  ],
};
