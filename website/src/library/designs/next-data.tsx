/* eslint-disable react-refresh/only-export-components */
// Second round for the data tiles: songs, runners, small donors and the NCAA tracker.
import { useState, type PointerEvent } from "react";
import { Link } from "react-router-dom";
import {
  ChartLine,
  Cloud,
  GraduationCap,
  Moon,
  RefreshCw,
  Timer,
  Vote,
} from "lucide-react";
import DetailIndicator from "../../components/DetailIndicator";
import { byMouse } from "../live";
import { clock, SECONDS } from "../../data/songs";
import { Say, Shell, times, type Design } from "../kit";

const songs = {
  to: "/projects/tiktok-song-duration",
  about: "Hit songs since 2004",
  hue: "blue",
} as const;
/** TikTok reached the US in 2018, 14 years into the 20 the study covers. */
const TIKTOK = 14;
const x = (i: number) => i * 5;
const y = (s: number) => ((256 - s) / 78) * 100;
const path = (from: number, to: number) =>
  `M${SECONDS.slice(from, to + 1)
    .map((s, i) => `${x(from + i)} ${y(s)}`)
    .join("L")}`;
const area = (from: number, to: number) =>
  `${path(from, to)}L${x(to)} 100L${x(from)} 100Z`;
function SongLine() {
  const [at, setAt] = useState<number | null>(null);
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (!byMouse(event)) return;
    const box = event.currentTarget.getBoundingClientRect();
    const i = Math.round(((event.clientX - box.left) / box.width) * 20);
    setAt(Math.max(0, Math.min(20, i)));
  };
  return (
    <div
      className="d-plot"
      onPointerMove={move}
      onPointerLeave={() => setAt(null)}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        role="img"
        aria-label="The average hit song fell from 4:10 in 2004 to 3:21 in 2024. TikTok arrived in 2018."
      >
        <path d={area(0, TIKTOK)} fill="var(--before)" fillOpacity=".22" />
        <path d={area(TIKTOK, 20)} fill="var(--after)" fillOpacity=".34" />
        {(
          [
            [0, TIKTOK, "before"],
            [TIKTOK, 20, "after"],
          ] as const
        ).map(([from, to, side]) => (
          <path
            key={side}
            d={path(from, to)}
            fill="none"
            stroke={`var(--${side})`}
            strokeWidth="5"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      <span className="d-arrival" style={{ left: `${x(TIKTOK)}%` }}>
        <b>TikTok, 2018</b>
      </span>
      {at !== null && (
        <span
          className="d-readout"
          data-end={at > 10 || undefined}
          style={{ left: `${x(at)}%`, top: `${y(SECONDS[at])}%` }}
        >
          <b>
            {clock(SECONDS[at])} in {2004 + at}
          </b>
        </span>
      )}
    </div>
  );
}
export const songNext: Design[] = [
  {
    id: "tiktok",
    name: "Current, with TikTok marked",
    why: "The same chart in the new colors. The line changes color when TikTok arrives.",
    render: () => (
      <Shell
        {...songs}
        cls="d-tiktok"
        icon={ChartLine}
        label="Hit songs since 2004"
      >
        <h2 className="d-m">Hits got 35 seconds shorter.</h2>
        <SongLine />
      </Shell>
    ),
  },
  {
    id: "sides",
    name: "Before and after",
    why: "Two averages, with TikTok as the wall between them.",
    render: () => (
      <Shell {...songs} tone="soft" cls="d-sides">
        <div>
          <span>Before TikTok</span>
          <h2 className="d-xl">3:52</h2>
        </div>
        <div>
          <span>After</span>
          <b className="d-xl">3:17</b>
        </div>
        <p>The average hit song</p>
      </Shell>
    ),
  },
  {
    id: "years",
    name: "A bar for every year",
    why: "The easiest to read: every bar after 2018 is shorter.",
    render: () => (
      <Shell {...songs} tone="dark" cls="d-years">
        <h2 className="d-m">Hits got 35 seconds shorter.</h2>
        <div aria-hidden="true">
          {SECONDS.map((s, i) => (
            <i
              key={i}
              data-after={i > TIKTOK || undefined}
              style={{ height: `${((s - 160) / 92) * 100}%` }}
            />
          ))}
          <span>
            <b>TikTok, 2018</b>
          </span>
        </div>
      </Shell>
    ),
  },
];

const study = {
  to: "/projects/ncaa-performance-analysis",
  about: "College runners",
  hue: "green",
} as const;
const MODELS: [string, React.ReactNode][] = [
  [
    "Best subset",
    times(16, (i) => (
      <rect
        key={i}
        x={12 + (i % 8) * 10}
        y={14 + Math.floor(i / 8) * 14}
        width="7"
        height="11"
        rx="2"
        fill="currentColor"
        stroke="none"
        opacity={[3, 6, 9, 12, 14].includes(i) ? 0.25 : 1}
      />
    )),
  ],
  [
    "LASSO",
    <path
      key="l"
      d="M8 8C40 9 60 18 92 27M8 46C36 44 50 30 72 27M8 18C22 20 32 25 46 27M8 27H92"
    />,
  ],
  ["Boosted trees", <path key="b" d="M8 45h16V34h16V25h16v-7h16v-5h20" />],
  [
    "Random forest",
    [18, 50, 82].map((cx) => (
      <path
        key={cx}
        d={`M${cx} 8v12M${cx - 9} 32l9-12 9 12M${cx - 9} 32v12M${cx + 9} 32v12`}
      />
    )),
  ],
];
export const studyNext: Design[] = [
  {
    id: "question",
    name: "The question",
    why: "What I asked, and how much data I asked it of.",
    render: () => (
      <Shell {...study} tone="solid" cls="d-question">
        <h2 className="d-l">Can data predict who gets faster?</h2>
        <div>
          <span>
            <b>37,917</b>season bests
          </span>
          <span>
            <b>16</b>predictors
          </span>
          <span>
            <b>4</b>models
          </span>
        </div>
      </Shell>
    ),
  },
  {
    id: "models",
    name: "Four models",
    why: "The four methods, each drawn as what it does.",
    render: () => (
      <Shell {...study} tone="soft" cls="d-models">
        <h2 className="d-m">Four models, one question.</h2>
        <div>
          {MODELS.map(([name, art]) => (
            <figure key={name}>
              <svg
                viewBox="0 0 100 54"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {art}
              </svg>
              <figcaption>{name}</figcaption>
            </figure>
          ))}
        </div>
      </Shell>
    ),
  },
  {
    id: "equation",
    name: "The equation",
    why: "A regression anyone can read, one color per part.",
    render: () => (
      <Shell {...study} cls="d-equation">
        <p>How I modeled it</p>
        <h2>
          <b>Seconds faster</b>
          <i>=</i>
          <span data-part="1">past times</span>
          <i>+</i>
          <span data-part="2">weather</span>
          <i>+</i>
          <span data-part="3">altitude</span>
          <i>+</i>
          <span data-part="4">school</span>
        </h2>
      </Shell>
    ),
  },
  {
    id: "pipeline",
    name: "Three sources in",
    why: "Where the data came from and what it went through.",
    render: () => (
      <Shell {...study} tone="dark" cls="d-pipeline">
        <h2 className="d-m">Three datasets, four models.</h2>
        <div>
          <ul>
            <li>
              <Timer aria-hidden="true" />
              Race results
            </li>
            <li>
              <Cloud aria-hidden="true" />
              Climate
            </li>
            <li>
              <GraduationCap aria-hidden="true" />
              College data
            </li>
          </ul>
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0 16C60 16 40 50 100 50M0 50H100M0 84C60 84 40 50 100 50"
              fill="none"
              stroke="var(--art-1)"
              strokeWidth="4"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <b>
            4,720
            <small>runner records to learn from</small>
          </b>
        </div>
      </Shell>
    ),
  },
];

const ballot = {
  to: "/projects/resource-allocation-model",
  about: "Beyond the Ballot Box",
  hue: "red",
} as const;
export type Group =
  "vote" | "give" | "both" | "neither" | "democrats" | "republicans";
/** Counties, one layer per group. How they were sorted is in public/images/SOURCES.md. */
export const CountyMap = ({ show, lit }: { show: Group[]; lit?: Group }) => (
  <div className="d-map" aria-hidden="true">
    {show.map((group) => (
      <i
        key={group}
        data-group={group}
        data-dim={(lit && lit !== group) || undefined}
        style={{ maskImage: `url("/images/counties/${group}.svg")` }}
      />
    ))}
  </div>
);
const PLANS = [
  ["vote", "Vote", "Ask for money", "They vote."],
  ["give", "Give", "Get them to vote", "They give."],
  ["both", "Both", "Give a voice", "They do both."],
  ["neither", "Neither", "Win trust", "They do neither."],
] as const;
const ALL = PLANS.map(([group]) => group) as Group[];
function PressPlan() {
  const [lit, setLit] = useState<(typeof PLANS)[number][0]>("vote");
  const plan = PLANS.find(([group]) => group === lit)!;
  return (
    <section
      className="tile d-tile d-mapped d-presses"
      data-hue="red"
      data-tone="soft"
      aria-label="Small donors, by county"
    >
      <h2 className="d-m" aria-live="polite">
        {plan[3]} {plan[2]}.
      </h2>
      <Link
        to={ballot.to}
        state={{ fromPortfolio: true }}
        aria-label={`Explore ${ballot.about}`}
      >
        <DetailIndicator />
      </Link>
      <CountyMap show={ALL} lit={lit} />
      <div role="group" aria-label="Counties where people">
        {PLANS.map(([group, who]) => (
          <button
            key={group}
            data-group={group}
            aria-pressed={group === lit}
            onClick={() => setLit(group)}
          >
            {who}
          </button>
        ))}
      </div>
    </section>
  );
}
export const ballotNext: Design[] = [
  {
    id: "press",
    name: "Press a group",
    why: "Pick a kind of county, see where they are and what to do there.",
    render: () => <PressPlan />,
  },
  {
    id: "one",
    name: "One group, lit up",
    why: "One idea only: these places vote, so ask them for money.",
    render: () => (
      <Shell {...ballot} tone="dark" cls="d-mapped d-onemap">
        <CountyMap show={ALL} lit="vote" />
        <h2 className="d-m">They vote but don’t give. Ask them.</h2>
      </Shell>
    ),
  },
  {
    id: "parties",
    name: "Two parties, mapped",
    why: "Which party gets more small donations in each county.",
    render: () => (
      <Shell {...ballot} tone="soft" cls="d-mapped d-parties">
        <h2 className="d-m">Who gets small donations?</h2>
        <CountyMap show={["democrats", "republicans"]} />
        <footer>
          <span data-group="democrats">Democrats</span>
          <span data-group="republicans">Republicans</span>
        </footer>
      </Shell>
    ),
  },
  {
    id: "key",
    name: "Map with a key",
    why: "All four plans at once, each with its own color.",
    render: () => (
      <Shell
        {...ballot}
        cls="d-mapped d-keyed"
        icon={Vote}
        label="A plan for every county"
      >
        <CountyMap show={ALL} />
        <ul>
          {PLANS.map(([group, , what]) => (
            <li key={group} data-group={group}>
              {what}
            </li>
          ))}
        </ul>
      </Shell>
    ),
  },
];

const tracker = {
  to: "/projects/tfrrs-monitor",
  about: "NCAA tracker",
  hue: "orange",
} as const;
/** The men's mile, indoors 2025–26, read off the tracker’s drawing: [lane, meters from the line]. */
const RACE: [number, number][] = [
  [3, 15],
  [4, 13],
  [3, 11],
  [4, 10.9],
  [2, 10.6],
  [5, 10],
  [1, 9.7],
  [6, 8.8],
  [0, 8],
  [7, 7.2],
  [0, 6.5],
  [7, 5.8],
  [3, 2.6],
  [4, 1.7],
  [3, 0.3],
  [4, 0],
  [3, -3.1],
  [4, -3.2],
  [2, -3.7],
  [5, -4.6],
  [1, -5.1],
  [0, -5.9],
  [6, -5.9],
  [7, -6.7],
  [1, -6.8],
  [2, -6.9],
  [0, -7.4],
  [3, -9.4],
];
export const trackerNext: Design[] = [
  {
    id: "race",
    name: "The list as a race",
    why: "What the tracker shows: who’s past the line and who isn’t.",
    render: () => (
      <Shell {...tracker} tone="solid" cls="d-race">
        <h2 className="d-m">Who’s going to nationals?</h2>
        <svg
          viewBox="-27 0 57 24"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          {times(9, (i) => (
            <path
              key={i}
              d={`M-40 ${i * 3}H40`}
              stroke="currentColor"
              strokeOpacity=".4"
              strokeWidth=".18"
            />
          ))}
          <path d="M0 0V24" stroke="currentColor" strokeWidth=".7" />
          {RACE.map(([lane, ahead], i) => (
            <circle
              key={i}
              cx={ahead * 1.7 + (i < 16 ? 1.6 : -0.6)}
              cy={lane * 3 + 1.5}
              r=".95"
              fill={i < 16 ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth=".38"
            />
          ))}
        </svg>
        <span>Out</span>
        <span>In</span>
      </Shell>
    ),
  },
  {
    id: "ask",
    name: "Am I in?",
    why: "The question every runner has, and what the tracker is for.",
    render: () => (
      <Shell {...tracker} cls="d-ask">
        <h2 className="d-xl">Am I in?</h2>
        <p>Checked the NCAA lists every night, so runners didn’t have to.</p>
        <div aria-hidden="true">
          <span>In</span>
          <span>On the bubble</span>
          <span>Out</span>
        </div>
      </Shell>
    ),
  },
  {
    id: "refresh",
    name: "Stop refreshing",
    why: "The problem I had, and what I built to fix it.",
    render: () => (
      <Shell {...tracker} tone="dark" cls="d-refresh">
        <Say big="I got tired of refreshing the NCAA list." size="m">
          So I built a site that did it every night.
        </Say>
        <div aria-hidden="true">
          <RefreshCw strokeWidth={1.7} />
          <Moon fill="currentColor" strokeWidth={0} />
        </div>
      </Shell>
    ),
  },
  {
    id: "sixteen",
    name: "Sixteen spots",
    why: "The stakes: a whole country of runners, 16 spots.",
    render: () => (
      <Shell {...tracker} tone="soft" cls="d-sixteen">
        <Say big="16" unit="spots">
          at nationals in each indoor event. See who has one tonight.
        </Say>
        <div aria-hidden="true">
          {times(32, (i) => (
            <i key={i} data-in={i % 8 < 4 || undefined} />
          ))}
        </div>
      </Shell>
    ),
  },
];
