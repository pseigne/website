/* eslint-disable react-refresh/only-export-components */
// Third round: what changed after the second set of notes.
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  CloudRain,
  Droplets,
  GraduationCap,
  HandCoins,
  MountainSnow,
  Move,
  Thermometer,
  Timer,
  Users,
} from "lucide-react";
import DetailIndicator from "../../components/DetailIndicator";
import { clock, SECONDS } from "../../data/songs";
import { Shell, Stage, times, vars, type Design } from "../kit";
import { Pan } from "../Drag";
import { useScrub } from "../live";
import { CountyMap, type Group } from "./next-data";

const songs = {
  to: "/projects/tiktok-song-duration",
  about: "Hit songs since 2004",
  hue: "blue",
} as const;
/** TikTok reached the US in 2018, the 15th bar. */
const TIKTOK = 14;
function Years() {
  const [at, scrub] = useScrub(SECONDS.length);
  return (
    <Stage {...songs} tone="dark" cls="d-years d-dated" {...scrub}>
      <h2 className="d-m">
        {at === null
          ? "Hits got 35 seconds shorter."
          : `${clock(SECONDS[at])} was the average hit in ${2004 + at}.`}
      </h2>
      <div
        data-scrub
        role="img"
        aria-label="Average length of a hit song each year from 2004 to 2024. It drops after TikTok arrives in 2018."
      >
        {SECONDS.map((s, i) => (
          <i
            key={i}
            data-after={i > TIKTOK || undefined}
            data-at={i === at || undefined}
            style={vars({ "--h": (s - 160) / 92, "--i": i })}
          />
        ))}
        <span>
          <b>TikTok, 2018</b>
        </span>
      </div>
      <ol aria-hidden="true">
        {[0, 5, 10, 14, 20].map((i) => (
          <li key={i} style={{ left: `${((i + 0.5) / 21) * 100}%` }}>
            {2004 + i}
          </li>
        ))}
      </ol>
    </Stage>
  );
}
export const songThird: Design[] = [
  {
    id: "dated",
    name: "A bar for every year, dated",
    why: "Move across the bars to read any year.",
    render: () => <Years />,
  },
];

const study = {
  to: "/projects/ncaa-performance-analysis",
  about: "What affects college distance runners",
  hue: "green",
} as const;
const FACTORS = [
  [
    Thermometer,
    "Temperature",
    "Average temperature near campus, for each season.",
  ],
  [
    GraduationCap,
    "Acceptance rate",
    "How hard the school is to get into, with SAT scores.",
  ],
  [MountainSnow, "Altitude", "How high up the campus is."],
  [Droplets, "Humidity", "Average humidity near campus over a year."],
  [HandCoins, "Athletic aid", "What the school spends on men’s athletic aid."],
  [CloudRain, "Rain", "Total rain near campus in a year."],
  [Users, "School size", "How many students go there."],
] as const;
function OneFactor() {
  const [at, setAt] = useState(0);
  const [Icon, name, about] = FACTORS[at];
  return (
    <section
      className="tile d-tile d-onefactor"
      data-hue="green"
      data-tone="solid"
      aria-label="Runner improvement study"
    >
      <Link
        className="d-open"
        to={study.to}
        state={{ fromPortfolio: true }}
        aria-label={`Explore ${study.about}`}
      >
        <DetailIndicator />
      </Link>
      <p>Does it change how fast a college runner gets?</p>
      <h2 className="d-l" aria-live="polite">
        {name}?<small>{about}</small>
      </h2>
      <Icon className="d-bigicon" strokeWidth={1.5} aria-hidden="true" />
      <div role="group" aria-label="Outside factor">
        {FACTORS.slice(0, 6).map(([Small, label], i) => (
          <button
            key={label}
            aria-label={label}
            aria-pressed={i === at}
            onClick={() => setAt(i)}
          >
            <Small size={22} aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  );
}
function Factors() {
  const [lit, setLit] = useState<string | null>(null);
  const factor = FACTORS.find(([, name]) => name === lit);
  return (
    <Stage {...study} cls="d-factors">
      <div aria-live="polite">
        <h2 className="d-m">
          {factor
            ? factor[1]
            : "What outside factors influence college distance runners?"}
        </h2>
        {factor && <p>{factor[2]}</p>}
      </div>
      <ul>
        {FACTORS.map(([Icon, name]) => (
          <li key={name}>
            <button
              aria-pressed={name === lit}
              onClick={() => setLit(name === lit ? null : name)}
            >
              <Icon size={19} strokeWidth={2.3} aria-hidden="true" />
              {name}
            </button>
          </li>
        ))}
      </ul>
    </Stage>
  );
}
export const studyThird: Design[] = [
  {
    id: "factors",
    name: "Outside factors",
    why: "Your question, then the things I tested. Press one to see how I measured it.",
    render: () => <Factors />,
  },
  {
    id: "onefactor",
    name: "One factor at a time",
    why: "Press an icon to see each factor and how I measured it.",
    render: () => <OneFactor />,
  },
  {
    id: "sum",
    name: "What’s in a faster time?",
    why: "Training is the obvious part. I asked about everything around it.",
    render: () => (
      <Shell {...study} tone="dark" cls="d-sum">
        <h2 className="d-m">Training makes you faster. What else does?</h2>
        <div>
          <span>Training</span>
          <ul>
            <li>Temperature</li>
            <li>Acceptance rate</li>
            <li>Altitude</li>
          </ul>
        </div>
      </Shell>
    ),
  },
];

const ballot = {
  to: "/projects/resource-allocation-model",
  about: "Beyond the Ballot Box",
} as const;
const PLANS = [
  ["vote", "Vote", "They vote but don’t give.", "Ask them for money."],
  ["give", "Give", "They give but don’t vote.", "Get them to the polls."],
  ["both", "Both", "They vote and give.", "Give them a voice."],
  ["neither", "Neither", "They do neither.", "Win their trust first."],
] as const;
const ALL = PLANS.map(([group]) => group) as Group[];
function MapStory() {
  const [lit, setLit] = useState<(typeof PLANS)[number][0] | null>(null);
  const plan = PLANS.find(([group]) => group === lit);
  return (
    <section
      className="tile d-tile d-mapped d-presses d-story"
      data-hue="red"
      data-tone="soft"
      aria-label="Small donors, by county"
    >
      <Link
        to={ballot.to}
        state={{ fromPortfolio: true }}
        aria-label={`Explore ${ballot.about}`}
      >
        <DetailIndicator />
      </Link>
      <CountyMap show={ALL} lit={lit ?? undefined} />
      <div aria-live="polite">
        <h2 className="d-m">
          {plan ? plan[2] : "Where should a campaign spend?"}
        </h2>
        <p>
          {plan
            ? plan[3]
            : "I sorted 3,100 counties by who votes and who gives under $200."}
        </p>
      </div>
      <div role="group" aria-label="Counties where people">
        {PLANS.map(([group, who]) => (
          <button
            key={group}
            data-group={group}
            aria-pressed={group === lit}
            onClick={() => setLit(group === lit ? null : group)}
          >
            {who}
          </button>
        ))}
      </div>
    </section>
  );
}
export const ballotThird: Design[] = [
  {
    id: "story",
    name: "Press a group, with the story",
    why: "It opens with the question and what I did. Press a group for its plan, and again to go back.",
    render: () => <MapStory />,
  },
];

const tracker = {
  to: "/projects/tfrrs-monitor",
  about: "NCAA tracker",
  hue: "orange",
} as const;
/** 6th to 20th in the men's mile, indoors 2025–26, in seconds past 3:52, as the tracker shows them. */
const MILE = [
  0.44, 0.49, 0.62, 0.73, 0.84, 0.95, 1.05, 1.51, 1.65, 1.86, 1.9, 2.35, 2.37,
  2.43, 2.56,
];
const FIRST_PLACE = 6;
/** 16th, the last one to qualify on time. */
const LINE = 10;
const mile = (s: number) => `3:${(52 + s).toFixed(2)}`;
function Qualifiers() {
  const [at, scrub] = useScrub(MILE.length - 2, "y");
  // Three places show at once. The middle one is the one being read.
  const middle = (at ?? LINE - 1) + 1;
  const gap = MILE[LINE] - MILE[middle];
  return (
    <Stage {...tracker} tone="soft" cls="d-clean" {...scrub}>
      <span className="d-head">
        <Timer size={20} strokeWidth={2} aria-hidden="true" />
        NCAA tracker
      </span>
      <h2 className="d-m">Who’s in, who’s out, every night.</h2>
      <div aria-hidden="true">
        <b>
          {at === null
            ? "Men’s mile"
            : middle === LINE
              ? "Last one in"
              : `${Math.abs(gap).toFixed(2)}s ${gap > 0 ? "to spare" : "short"}`}
        </b>
        <div>
          <ol style={vars({ "--from": middle - 1 })}>
            {MILE.map((s, i) => (
              <li
                key={i}
                data-out={i > LINE || undefined}
                data-first={i === LINE + 1 || undefined}
                data-at={(at !== null && i === middle) || undefined}
              >
                <span>{FIRST_PLACE + i}</span>
                {mile(s)}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Stage>
  );
}
export const trackerThird: Design[] = [
  {
    id: "clean",
    name: "Current, cleaned up",
    why: "Move up and down to run through the list and see who’s over the line.",
    render: () => <Qualifiers />,
  },
  {
    id: "cutoff",
    name: "Current, just the cutoff",
    why: "The same words with one number: the time it takes to make nationals.",
    render: () => (
      <Shell
        {...tracker}
        tone="soft"
        cls="d-clean d-cutoff"
        icon={Timer}
        label="NCAA tracker"
      >
        <h2 className="d-m">Who’s in, who’s out, every night.</h2>
        <div>
          <b>Men’s mile</b>
          <strong>3:53.90</strong>
          <span>got you to nationals</span>
        </div>
      </Shell>
    ),
  },
];

const syllabus = {
  to: "/projects/syllabus-analyzer",
  about: "Syllabus Analyzer",
  hue: "teal",
} as const;
/** From the CS571 demo that comes with the app. */
const ASKS = [
  ["What do I need for an A?", "94%"],
  ["When is class?", "Tue, Thu"],
  ["How much work is it?", "6 hrs a week"],
];
function Asks() {
  const [at, setAt] = useState(0);
  return (
    <section
      className="tile d-tile d-asks"
      data-hue="teal"
      data-tone="soft"
      aria-label="Syllabus Analyzer"
    >
      <Link
        className="d-open"
        to={syllabus.to}
        state={{ fromPortfolio: true }}
        aria-label={`Explore ${syllabus.about}`}
      >
        <DetailIndicator />
      </Link>
      <button onClick={() => setAt((at + 1) % ASKS.length)}>
        <span>{ASKS[at][0]}</span>
        <b aria-live="polite">{ASKS[at][1]}</b>
        <em>Ask another</em>
      </button>
    </section>
  );
}
const Page = ({ kind }: { kind: number }) => (
  <svg viewBox="0 0 100 130" aria-hidden="true">
    <rect width="100" height="130" rx="8" fill="#fff" />
    <g fill="#17171a" fillOpacity=".3">
      {kind === 0 &&
        times(9, (i) => (
          <rect
            key={i}
            x="12"
            y={14 + i * 12}
            width={i % 3 === 2 ? 46 : 76}
            height="5"
            rx="2.5"
          />
        ))}
      {kind === 1 && (
        <>
          <rect x="12" y="13" width="50" height="11" rx="3" />
          {times(12, (i) => (
            <rect
              key={i}
              x={12 + (i % 3) * 26}
              y={36 + Math.floor(i / 3) * 21}
              width="23"
              height="17"
              rx="3"
            />
          ))}
        </>
      )}
      {kind === 2 && (
        <>
          <rect x="24" y="14" width="52" height="8" rx="3" />
          {times(16, (i) => (
            <rect
              key={i}
              x={i % 2 ? 54 : 12}
              y={34 + Math.floor(i / 2) * 11}
              width="34"
              height="5"
              rx="2.5"
            />
          ))}
        </>
      )}
    </g>
  </svg>
);
/** What every page turns into. */
const Tidy = () => (
  <svg viewBox="0 0 100 130" aria-hidden="true">
    <rect width="100" height="130" rx="8" fill="var(--art-1)" />
    <g fill="var(--art-on)">
      {[16, 53, 90].map((y) => (
        <g key={y}>
          <rect x="13" y={y} width="28" height="6" rx="3" opacity=".6" />
          <rect x="13" y={y + 11} width="66" height="11" rx="4" />
        </g>
      ))}
    </g>
  </svg>
);
export const syllabusThird: Design[] = [
  {
    id: "nobody",
    name: "Nobody reads it",
    why: "A joke every student gets, then what the tool does about it.",
    render: () => (
      <Shell {...syllabus} tone="solid" cls="d-nobody">
        <h2 className="d-l">Nobody reads the syllabus.</h2>
        <p>So I built something that does.</p>
        <Page kind={0} />
      </Shell>
    ),
  },
  {
    id: "marker",
    name: "Highlighted",
    why: "A wall of text, with only the parts you need marked.",
    render: () => (
      <Shell {...syllabus} tone="soft" cls="d-marker">
        <h2 className="sr-only">Finds what matters in a syllabus</h2>
        <p>
          This course is <mark>3 credits</mark> and meets each{" "}
          <mark>Tuesday and Thursday</mark> of the term. Students should expect{" "}
          <mark>6 hours a week</mark> outside of class. Final grades are
          cumulative and <mark>94% is an A</mark>.
        </p>
      </Shell>
    ),
  },
  {
    id: "asks",
    name: "Ask it",
    why: "Real questions, one big answer. Press it for another.",
    render: () => <Asks />,
  },
  {
    id: "match",
    name: "Made to match",
    why: "Every professor formats it differently. The pages turn over and match.",
    render: () => (
      <Shell {...syllabus} cls="d-match">
        <h2 className="d-m">Every syllabus, one format.</h2>
        <div aria-hidden="true">
          {[0, 1, 2].map((kind) => (
            <figure key={kind}>
              <Page kind={kind} />
              <Tidy />
            </figure>
          ))}
        </div>
        <dl aria-hidden="true">
          <div>
            <dt>Class</dt>
            <dd>Tue, Thu</dd>
          </div>
          <div>
            <dt>Work</dt>
            <dd>6 hrs a week</dd>
          </div>
          <div>
            <dt>An A</dt>
            <dd>94%</dd>
          </div>
        </dl>
      </Shell>
    ),
  },
];

const coder = {
  to: "/projects/coder-cards",
  about: "Coder Cards",
  hue: "indigo",
} as const;
const card = (look = "") => `/images/coder-card-2026${look}.webp`;
const CARDS = Array.from(
  { length: 17 },
  (_, i) => `/images/coder-cards/${String(i + 1).padStart(2, "0")}.webp`,
);
/** Moving across the tile flips through every card, left to right. */
function Card() {
  const [at, scrub] = useScrub(CARDS.length);
  // The card you stop on stays when you leave.
  const [shown, setShown] = useState(0);
  // The rest load once someone reaches for the tile, and show once loaded.
  const [wanted, setWanted] = useState(false);
  const [loaded, setLoaded] = useState<number[]>([0]);
  if (at !== null && !wanted) setWanted(true);
  if (at !== null && at !== shown && loaded.includes(at)) setShown(at);
  return (
    <Stage {...coder} tone="soft" cls="d-hero26" {...scrub}>
      <h2 className="d-m">Your GitHub, as a card.</h2>
      <div aria-hidden="true">
        {(wanted ? CARDS : CARDS.slice(0, 1)).map((src, i) => (
          <img
            key={src}
            src={src}
            alt=""
            draggable={false}
            data-on={i === shown || undefined}
            onLoad={() => setLoaded((had) => [...had, i])}
          />
        ))}
      </div>
    </Stage>
  );
}
export const coderThird: Design[] = [
  {
    id: "hero26",
    name: "The card itself, 2026",
    why: "Move across it to flip through 17 looks, all of them yours.",
    render: () => <Card />,
  },
  {
    id: "looks",
    name: "Three looks",
    why: "The same coder in three layouts and colors, which is what’s new.",
    render: () => (
      <Shell {...coder} tone="dark" cls="d-looks">
        <h2 className="d-m">One coder, any look.</h2>
        <div aria-hidden="true">
          <img src={card("-rose")} alt="" draggable={false} />
          <img src={card("-mono")} alt="" draggable={false} />
          <img src={card()} alt="" draggable={false} />
        </div>
      </Shell>
    ),
  },
  {
    id: "year",
    name: "Your year",
    why: "The middle of the 2026 card, filling the tile.",
    render: () => (
      <Shell {...coder} tone="solid" cls="d-year">
        <img src={card()} alt="" draggable={false} />
        <h2 className="d-m">Your year in code.</h2>
      </Shell>
    ),
  },
];

const neon = {
  to: "/projects/neon-ai",
  about: "Neon.ai website and brand",
  hue: "indigo",
} as const;
const BRAND = "/images/neon-brand/";
/** The brand's flow lines: one S-bend, evenly spaced, and only one in color. */
const Flow = () => (
  <svg
    className="d-flow"
    viewBox="0 0 466 267"
    preserveAspectRatio="xMaxYMid slice"
    fill="none"
    strokeWidth="3"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="d-flow" x1="0" x2="1">
        <stop stopColor="#6b3fd6" stopOpacity="0" />
        <stop offset=".45" stopColor="#6b3fd6" />
        <stop offset="1" stopColor="#d92d48" />
      </linearGradient>
      <linearGradient id="d-flow-quiet" x1="0" x2="1">
        <stop stopColor="#3a3272" stopOpacity="0" />
        <stop offset=".4" stopColor="#3a3272" />
      </linearGradient>
    </defs>
    {times(11, (i) => {
      const y = i * 26 - 90;
      const lit = i === 5;
      const end = lit ? 412 : i === 4 || i === 7 ? 372 : 480;
      return (
        <g key={i} stroke={lit ? "url(#d-flow)" : "url(#d-flow-quiet)"}>
          <path
            d={`M150 ${y}C260 ${y} 290 ${y + 92} ${end - 7} ${y + 96 + (end > 450 ? 6 : 0)}`}
          />
          {end < 450 && (
            <circle
              cx={end}
              cy={y + 96}
              r="7"
              stroke={lit ? "#d92d48" : "#3a3272"}
            />
          )}
        </g>
      );
    })}
  </svg>
);
const PAGES = ["emblem-page", "palette", "unbounded", "tagline"];
export const neonThird: Design[] = [
  {
    id: "emblem",
    name: "Logo first, new brand",
    why: "The design you picked, redrawn with your brand guidelines.",
    render: () => (
      <Shell {...neon} tone="dark" cls="d-neon d-emblem">
        <img src={`${BRAND}emblem.svg`} alt="" draggable={false} />
        <h2>
          New website. <span>New brand.</span>
        </h2>
      </Shell>
    ),
  },
  {
    id: "tagline",
    name: "Own your AI",
    why: "The line everyone sees first, set the way the guidelines ask.",
    render: () => (
      <Shell {...neon} tone="dark" cls="d-neon d-tagline">
        <Flow />
        <span className="d-lockup">
          <img src={`${BRAND}emblem.svg`} alt="" draggable={false} />
          <img src={`${BRAND}wordmark.svg`} alt="Neon.ai" draggable={false} />
        </span>
        <h2>
          Own your AI. <span>Don’t rent it.</span>
        </h2>
        <p>Website and brand, designed by me</p>
      </Shell>
    ),
  },
  {
    id: "guide",
    name: "The brand guide",
    why: "The highlights: logo, colors, type and tagline. Drag the pages around to look them over.",
    render: () => (
      <Stage {...neon} tone="dark" cls="d-neon d-guide">
        <Pan label="Pages from the brand guide. Drag or use the arrow keys to look around.">
          {PAGES.map((page) => (
            <img
              key={page}
              src={`${BRAND}${page}.webp`}
              alt=""
              draggable={false}
            />
          ))}
        </Pan>
        <h2>Designed Neon.ai’s Brand Guidelines</h2>
        <span className="d-knob" aria-hidden="true">
          <Move size={20} strokeWidth={2.6} />
        </span>
      </Stage>
    ),
  },
  {
    id: "swatches",
    name: "The palette",
    why: "The whole brand in five blocks: colors, type and logo.",
    render: () => (
      <Shell {...neon} tone="dark" cls="d-neon d-swatches">
        <div>
          <h2>Neon.ai, rebranded.</h2>
          <i>
            <img src={`${BRAND}emblem.svg`} alt="" draggable={false} />
          </i>
          <i>
            <b aria-hidden="true">Aa</b>
          </i>
          <i />
          <i />
        </div>
      </Shell>
    ),
  },
];
