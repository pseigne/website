/* eslint-disable react-refresh/only-export-components */
// Fourth round: every project in one format. An icon and its name, a question as the
// headline, a picture, and, in a bigger tile, its tools, its numbers and what I did.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import { clock, SECONDS } from "../../data/songs";
import {
  clockOf,
  CUTOFFS,
  FIRST,
  SEASONS,
} from "../../windows/film/trackerData";
import { WINDOWS, type WindowId } from "../../windows/content";
import { Pan } from "../Drag";
import { useHold, useScrub } from "../live";
import { Stage, times, vars, type Design } from "../kit";
import * as Icons from "./projectIcons";

const TOOLS = {
  Python: ["python", "#ffd34d"],
  Spotify: ["spotify", "#1ed760"],
  "scikit-learn": ["scikitlearn", "#ffa94d"],
  React: ["react", "#6fdcfb"],
  JavaScript: ["javascript", "#f7df1e"],
  TypeScript: ["typescript", "#7db8ff"],
  HTML: ["html5", "#ff9270"],
  CSS: ["css", "#8fc4ff"],
  SQL: null,
} as const;
type Tool = keyof typeof TOOLS;
type Stat = [big: string, label: string];

/** What a project says. `short` is its name where there is little room. */
type Words = {
  id: WindowId;
  icon: () => ReactNode;
  name: string;
  short?: string;
  ask: string;
  did: string;
  stats: Stat[];
  tools?: Tool[];
};
/** The line on top of every project: what it is, and what it was made with. */
export const Top = ({
  icon: Icon,
  name,
  short = name,
  tools = [],
}: Pick<Words, "icon" | "name" | "short" | "tools">) => (
  <div className="p-top">
    <p className="p-name">
      <Icon />
      <span>{name}</span>
      <span>{short}</span>
    </p>
    {tools.length > 0 && (
      <ul className="p-tools" aria-label="Made with">
        {tools.map((tool) => {
          const look = TOOLS[tool];
          return (
            <li key={tool}>
              {look && (
                <i
                  style={{
                    maskImage: `url(/images/tools/${look[0]}.svg)`,
                    ...vars({ "--tool": look[1] }),
                  }}
                />
              )}
              <span>{tool}</span>
            </li>
          );
        })}
      </ul>
    )}
  </div>
);
type Scrub = ReturnType<typeof useScrub>[1];
function Project({
  id,
  icon,
  name,
  short,
  ask,
  did,
  stats,
  tools = [],
  scrub,
  children,
}: Words & { scrub?: Scrub; children: ReactNode }) {
  // About how wide the top line is, next to a 2 by 2 tile.
  const crowded =
    name.length * 8 + tools.join("").length * 7 + tools.length * 33 > 330;
  return (
    <Stage
      cls={`d-project d-project-${id}`}
      hue="gray"
      to={WINDOWS[id].path}
      about={name}
      {...scrub}
    >
      <div
        className="p-in"
        data-wordy={ask.length > 50 || undefined}
        data-crowded={crowded || undefined}
      >
        <Top icon={icon} name={name} short={short} tools={tools} />
        <h2>{ask}</h2>
        <div className="p-pic">{children}</div>
        <div className="p-more">
          <dl>
            {stats.map(([big, label]) => (
              <div key={big}>
                <dt>{big}</dt>
                <dd>{label}</dd>
              </div>
            ))}
          </dl>
          <p>{did}</p>
        </div>
      </div>
    </Stage>
  );
}

/** A row of choices, one of them on. They sit along the bottom of a tile. */
export function Picks<T extends string>({
  label,
  options,
  value,
  onPick,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onPick: (option: T) => void;
}) {
  return (
    <div className="p-picks" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option}
          aria-pressed={option === value}
          onClick={() => onPick(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

/** TikTok reached the US in 2018, the 15th bar. */
const TIKTOK = 14;
function Songs() {
  const [at, scrub] = useScrub(SECONDS.length);
  const bar = at ?? TIKTOK;
  return (
    <Project
      id="songs"
      icon={Icons.Stats}
      name="Intro Stats Final Project"
      short="Stats Project"
      ask="Did TikTok make songs shorter?"
      did="I compared 1,978 hits. They got 35 seconds shorter, but they were already shrinking."
      stats={[
        ["3:52", "before"],
        ["3:17", "since"],
      ]}
      tools={["Python", "Spotify"]}
      scrub={scrub}
    >
      <div
        className="p-bars"
        data-scrub
        role="img"
        aria-label="Average length of a hit song each year from 2004 to 2024. It drops after TikTok arrives in 2018."
      >
        {SECONDS.map((s, i) => (
          <i
            key={i}
            data-after={i > TIKTOK || undefined}
            data-at={i === at || undefined}
            style={vars({ "--h": s / 252, "--i": i })}
          />
        ))}
        <span
          data-at={at !== null || undefined}
          style={vars({ "--x": (at === null ? bar + 1 : bar + 0.5) / 21 })}
        >
          <b>
            {at === null
              ? "TikTok, 2018"
              : `${2004 + at}, ${clock(SECONDS[at])}`}
          </b>
        </span>
      </div>
      <p className="p-ends" aria-hidden="true">
        <span>2004</span>
        <span>2024</span>
      </p>
    </Project>
  );
}

/** Six steps from the coldest winters to the warmest: the average winter in °F, and how
 * many seconds a year those runners took off. Worked out from data/runners.ts. */
export const WINTERS = [
  [25, 15],
  [33, 17],
  [40, 15],
  [49, 14],
  [57, 11],
  [66, 11],
] as const;
function Study() {
  const [at, scrub] = useScrub(WINTERS.length);
  return (
    <Project
      id="study"
      icon={Icons.Cap}
      name="AI & ML Final Class Project"
      short="AI & ML Project"
      ask="Do weather and school make you faster?"
      did="I tested four models on 4,720 college runners. Mostly, they don’t."
      stats={[["9.5%", "explained by the best model"]]}
      tools={["Python", "scikit-learn"]}
      scrub={scrub}
    >
      <div
        className="p-dots"
        data-scrub
        data-read={at !== null || undefined}
        style={vars({ "--at": at ?? 2 })}
        role="img"
        aria-label="Dots for 4,720 runners by how cold their winters are and how much they improved. The line through them is almost flat."
      >
        <i />
        <i />
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M1 49L99 54" />
        </svg>
        {at !== null && (
          <b>
            {WINTERS[at][0]}°F<em> winters</em>: {WINTERS[at][1]} sec faster
            <em> a year</em>
          </b>
        )}
      </div>
      <p className="p-ends" aria-hidden="true">
        <span>
          <Icons.Snow />
          <b>
            Cold
            <em> winters</em>
          </b>
        </span>
        <span>
          <Icons.Sun />
          <b>
            Warm
            <em> winters</em>
          </b>
        </span>
      </p>
    </Project>
  );
}

const TYPES = [
  ["both", "Both"],
  ["give", "Only donate"],
  ["vote", "Only vote"],
  ["neither", "Neither"],
] as const;
type Type = (typeof TYPES)[number][0];
function Donors() {
  const [over, setOver] = useState<Type | null>(null);
  const [kept, setKept] = useState<Type | null>(null);
  const lit = over ?? kept;
  return (
    <Project
      id="ballot"
      icon={Icons.Trend}
      name="Beyond the Ballot Box"
      short="The Ballot Box"
      ask="Do the places that donate also vote?"
      did="I compared 3,097 counties. Education predicted donations best, and many places only do one."
      stats={[["58 million", "rows of donations"]]}
      tools={["Python", "SQL"]}
    >
      <div className="p-room">
        <div className="p-county">
          <div className="p-map" aria-hidden="true">
            {TYPES.map(([type]) => (
              <i
                key={type}
                data-group={type}
                data-dim={(lit && type !== lit) || undefined}
                style={{ maskImage: `url(/images/counties/${type}.svg)` }}
              />
            ))}
          </div>
          <div
            className="p-groups"
            role="group"
            aria-label="Show the counties that do"
          >
            {TYPES.map(([type, label]) => (
              <button
                key={type}
                data-group={type}
                aria-pressed={kept === type}
                data-on={lit === type || undefined}
                onClick={() => setKept(kept === type ? null : type)}
                onPointerEnter={(event) =>
                  event.pointerType === "mouse" && setOver(type)
                }
                onPointerLeave={() => setOver(null)}
              >
                <i />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Project>
  );
}

const LENGTHS = { Mile: "mile", "5000m": "5000m" } as const;
function Tracker() {
  const [who, setWho] = useState<"Men" | "Women">("Men");
  const [length, setLength] = useState<keyof typeof LENGTHS>("Mile");
  const [at, scrub] = useScrub(SEASONS);
  const name = `${who}’s ${LENGTHS[length]}`;
  const { times: marks } = CUTOFFS.find((event) => event.name === name)!;
  const season = at ?? SEASONS - 1;
  const [best, worst] = [Math.min(...marks), Math.max(...marks)];
  /** From 0 at the slowest season to 1 at the fastest. */
  const up = marks.map((mark) => (worst - mark) / (worst - best));
  const x = (i: number) => ((i + 0.5) / SEASONS) * 100;
  const y = (i: number) => 88 - up[i] * 76;
  return (
    <Project
      id="tracker"
      icon={Icons.Stopwatch}
      name="NCAA Qualification Tracker"
      short="NCAA Tracker"
      ask="How fast do you need to be for nationals?"
      did="The time keeps changing all season, so I built a page that kept track of it."
      stats={[["Top 16", "make indoor nationals"]]}
      tools={["React", "Python"]}
      scrub={scrub}
    >
      <div className="p-room">
        <div className="p-cut">
          <p className="p-mark">
            <output>{clockOf(marks[season])}</output>
            <span>16th place in {FIRST + season}</span>
          </p>
          <div
            className="p-seasons"
            data-scrub
            role="img"
            aria-label={`The 16th fastest time each season from ${FIRST} to ${FIRST + SEASONS - 1}. It keeps getting faster.`}
          >
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              <path
                d={`M${marks.map((_, i) => `${x(i)} ${y(i)}`).join("L")}`}
              />
            </svg>
            {marks.map((_, i) => (
              <i
                key={i}
                data-at={i === season || undefined}
                style={vars({ "--x": `${x(i)}%`, "--y": `${y(i)}%` })}
              />
            ))}
          </div>
          <div className="p-two">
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
        </div>
      </div>
    </Project>
  );
}

const PAPERS = [1, 3, 4, 5, 2];
const Syllabus = () => (
  <Project
    id="syllabus"
    icon={Icons.Page}
    name="Syllabus Analyzer Web App"
    short="Syllabus Analyzer"
    ask="The info you need, consistent and easily accessible all in one place"
    did="You upload yours, AI reads it, and every class ends up on the same kind of page."
    stats={[["1 page", "for every class"]]}
    tools={["React", "Python"]}
  >
    <div
      className="p-papers"
      role="img"
      aria-label="Five syllabuses that look nothing alike, and the one page they all turn into"
    >
      {PAPERS.map((n, i) => (
        <figure key={n} style={vars({ "--i": i })}>
          <img src={`/projects/syllabus/paper-${n}.webp`} alt="" />
          <img src="/projects/syllabus/phone-overview.webp" alt="" />
        </figure>
      ))}
    </div>
  </Project>
);

const RACES = [
  { name: "1500m", meters: 1500, goal: 225, min: 206, max: 540 },
  { name: "Mile", meters: 1609.344, goal: 240, min: 223, max: 600 },
  { name: "5k", meters: 5000, goal: 900, min: 755, max: 2100 },
];
const lapTime = (s: number) =>
  s < 60
    ? s.toFixed(1)
    : `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;
function Splits() {
  const [at, setAt] = useState(1);
  const [goals, setGoals] = useState(RACES.map((race) => race.goal));
  const race = RACES[at];
  const goal = goals[at];
  const step = (by: number) =>
    setGoals(
      goals.map((old, i) =>
        i === at ? Math.max(race.min, Math.min(race.max, old + by)) : old,
      ),
    );
  const faster = useHold(() => step(-1));
  const slower = useHold(() => step(1));
  const lap = (goal / race.meters) * 400;
  return (
    <Project
      id="paces"
      icon={Icons.Shoe}
      name="Running Utilities"
      ask="Calculate Track Splits to Run a PR"
      did="I kept having to work this out with a calculator, and it got frustrating. I use this myself."
      stats={[["Any track", "indoors or outdoors"]]}
      tools={["JavaScript", "HTML"]}
    >
      <div className="p-room">
        <div className="p-splits">
          <div className="p-goal">
            <output aria-label="Goal time">{clock(goal)}</output>
            <button aria-label="One second faster" {...faster}>
              <Minus strokeWidth={3} aria-hidden="true" />
            </button>
            <button aria-label="One second slower" {...slower}>
              <Plus strokeWidth={3} aria-hidden="true" />
            </button>
          </div>
          <p className="p-lap">
            <b>{lapTime(lap)}</b> a lap
          </p>
          <svg className="p-track" viewBox="0 0 200 128" aria-hidden="true">
            <path d="M64 14h72a50 50 0 0 1 0 100H64a50 50 0 0 1 0-100z" />
            <path d="M64 14h72a50 50 0 0 1 0 100H64a50 50 0 0 1 0-100z" />
            {/* One lap here takes a tenth of the real time. */}
            <circle r="9" style={{ animationDuration: `${lap / 10}s` }} />
          </svg>
          <Picks
            label="Race"
            options={RACES.map(({ name }) => name)}
            value={race.name}
            onPick={(name) => setAt(RACES.findIndex((r) => r.name === name))}
          />
        </div>
      </div>
    </Project>
  );
}

const CARDS = times(
  17,
  (i) => `/images/coder-cards/${String(i + 1).padStart(2, "0")}.webp`,
);
/** Moving across the tile flips through every card, left to right. */
function Coder() {
  const [at, scrub] = useScrub(CARDS.length);
  // The card you stop on stays when you leave.
  const [shown, setShown] = useState(0);
  // The rest load once someone reaches for the tile, and show once loaded.
  const [wanted, setWanted] = useState(false);
  const [loaded, setLoaded] = useState<number[]>([0]);
  if (at !== null && !wanted) setWanted(true);
  if (at !== null && at !== shown && loaded.includes(at)) setShown(at);
  return (
    <Project
      id="coder"
      icon={Icons.Card}
      name="Coder Cards Web App"
      short="Coder Cards"
      ask="What does your GitHub say about you?"
      did="I came up with the idea, sketched it, built the first prototype and designed the frontend."
      stats={[["3 interns", "built it at Neon.ai"]]}
      tools={["React", "CSS"]}
      scrub={scrub}
    >
      <div className="p-card" aria-hidden="true">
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
    </Project>
  );
}

const PAGES = [
  "/projects/neon-ai/live/home.webp",
  "/images/neon-brand/emblem-page.webp",
  "/images/neon-brand/palette.webp",
  "/images/neon-brand/unbounded.webp",
  "/projects/neon-ai/live/platform.webp",
  "/images/neon-brand/tagline.webp",
];
const Neon = () => (
  <Project
    id="neon"
    icon={() => <img src="/images/neon-brand/emblem.svg" alt="" />}
    name="Neon.ai Website"
    ask="Redesigned Neon AI’s Website and Brand Identity"
    did="I started over from the ground up and wrote the brand guidelines. I manage the site now, too."
    stats={[["Thousands", "of visitors a month"]]}
    tools={["React", "TypeScript"]}
  >
    <Pan label="Pages from the website and the brand guidelines. Drag or use the arrow keys to look around.">
      {PAGES.map((src) => (
        <img key={src} src={src} alt="" draggable={false} />
      ))}
    </Pan>
  </Project>
);

const History = () => (
  <Project
    id="history"
    icon={Icons.Scroll}
    name="A Heresy of Blood"
    ask="What was the Spanish Inquisition?"
    did="It wasn’t only about religion. I went through the laws and the trials for my history capstone."
    stats={[["1478 to 1834", "when it ran"]]}
  >
    <div className="p-crowd" aria-hidden="true" />
  </Project>
);

const SPANS = ["Day", "Month", "Year"] as const;
type Span = (typeof SPANS)[number];
/** How far along now is, and how many dots that takes: one for each day, or for every ten
 * minutes of today. */
const progress = (span: Span, now: Date) => {
  const [y, m, d] = [now.getFullYear(), now.getMonth(), now.getDate()];
  const [from, to, name] = {
    Day: [new Date(y, m, d), new Date(y, m, d + 1), "Today"] as const,
    Month: [
      new Date(y, m, 1),
      new Date(y, m + 1, 1),
      now.toLocaleDateString("en-US", { month: "long" }),
    ] as const,
    Year: [new Date(y, 0, 1), new Date(y + 1, 0, 1), `${y}`] as const,
  }[span];
  const done = (+now - +from) / (+to - +from);
  const count = span === "Day" ? 144 : Math.round((+to - +from) / 864e5);
  const percent = done * 100;
  return {
    name,
    // The first days of a year would all say 0%.
    percent:
      percent < 10
        ? (Math.floor(percent * 10) / 10).toFixed(1)
        : `${Math.floor(percent)}`,
    count,
    now: Math.floor(done * count),
  };
};
/** Rows of dots as wide as the tile, and as big as its height allows. */
function Dots({ count, now }: { count: number; now: number }) {
  const room = useRef<HTMLDivElement>(null);
  const [[w, h], setSize] = useState([400, 180]);
  useEffect(() => {
    const watch = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.height > 0)
        setSize([contentRect.width, contentRect.height]);
    });
    watch.observe(room.current!);
    return () => watch.disconnect();
  }, []);
  let across = 1;
  while (across < count && Math.ceil(count / across) * (w / across) > h)
    across++;
  return (
    <div className="p-time-dots" ref={room} aria-hidden="true">
      <svg viewBox={`0 0 ${across} ${Math.ceil(count / across)}`}>
        {times(count, (i) => (
          <circle
            key={i}
            cx={(i % across) + 0.5}
            cy={Math.floor(i / across) + 0.5}
            r="0.41"
            data-is={i < now ? "past" : i === now ? "now" : undefined}
          />
        ))}
      </svg>
    </div>
  );
}
function Time() {
  const [span, setSpan] = useState<Span>("Year");
  const [date, setDate] = useState(() => new Date());
  useEffect(() => {
    const tick = setInterval(() => setDate(new Date()), 5000);
    return () => clearInterval(tick);
  }, []);
  const { name, percent, count, now } = progress(span, date);
  return (
    <Project
      id="time"
      icon={Icons.Calendar}
      name="Time Visualizer Web App"
      short="Time Visualizer"
      ask={`${name} is ${percent}% Done`}
      did="I made this at the beginning of 2026 to learn web development, without any AI agents."
      stats={[["2 days", "to make it"]]}
      tools={["JavaScript", "HTML"]}
    >
      <div className="p-time">
        <Dots key={span} count={count} now={now} />
        <Picks
          label="What to measure"
          options={SPANS}
          value={span}
          onPick={setSpan}
        />
      </div>
    </Project>
  );
}

/** All five versions, held like a hand of cards. */
const Archive = () => (
  <Project
    id="archive"
    icon={Icons.Browser}
    name="Website Archive"
    ask="How has my website changed?"
    did="I made the first one in high school. I kept them, and you can still open the first three."
    stats={[["5 versions", "since 2021"]]}
    tools={["HTML", "React"]}
  >
    <div
      className="p-sites"
      role="img"
      aria-label="All five versions of my website, from 2021 to now"
    >
      {times(5, (i) => (
        <figure key={i} style={vars({ "--i": i - 2 })}>
          <img src={`/projects/archive/whole-${i + 1}.webp`} alt="" />
        </figure>
      ))}
    </div>
  </Project>
);

const project = (why: string, render: () => ReactNode): Design[] => [
  { id: "project", name: "Project card", why, grows: true, render },
];
export const PROJECTS = {
  songs: project("Move across the bars to read any year.", () => <Songs />),
  study: project(
    "Move across the dots to compare cold and warm winters.",
    () => <Study />,
  ),
  ballot: project("Point at one of the four types to see its counties.", () => (
    <Donors />
  )),
  tracker: project(
    "Pick an event to see its cutoff, and move across for other years.",
    () => <Tracker />,
  ),
  syllabus: project("The pages turn over and match.", () => <Syllabus />),
  paces: project("Pick a race and set your goal.", () => <Splits />),
  coder: project("Move across it to flip through 17 cards.", () => <Coder />),
  neon: project("Drag the pages around to look them over.", () => <Neon />),
  history: project("The people it was about.", () => <History />),
  time: project("Switch between the day, the month and the year.", () => (
    <Time />
  )),
  archive: project("The five versions, held like a hand of cards.", () => (
    <Archive />
  )),
};
