/* eslint-disable react-refresh/only-export-components */
// Second round for running, the split calculator, the syllabus tool, projects and contact.
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Minus,
  Play,
  Plus,
} from "lucide-react";
import { emailAddress, mailtoUrl } from "../../data/links";
import { clock } from "../../data/songs";
import { Shell, Stage, vars, type Design } from "../kit";
import { useHold } from "../live";

const running = { to: "/athletics", about: "athletics", hue: "red" } as const;
/** A photo that becomes the race while a mouse is over it. */
function RacePhoto({ file, at }: { file: string; at: string }) {
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(false);
  return (
    <Stage
      {...running}
      tone="dark"
      cls="d-photo"
      onPointerMove={(event) => {
        if (
          !near &&
          event.pointerType === "mouse" &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          setNear(true);
      }}
      onPointerLeave={() => {
        setNear(false);
        setPlaying(false);
      }}
    >
      <img
        src={`/images/running-${file}.webp`}
        alt=""
        draggable={false}
        style={{ objectPosition: at }}
      />
      {near && (
        <video
          src="/images/athletics.mp4"
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
          data-playing={playing || undefined}
          onPlaying={() => setPlaying(true)}
        />
      )}
      <h2 className="d-l">Running</h2>
      <span className="d-watchit">
        <Play size={16} fill="currentColor" aria-hidden="true" />
        Watch
      </span>
    </Stage>
  );
}
/** The video itself, with sound, is on the page it opens. */
const photo = (
  id: string,
  name: string,
  why: string,
  file: string,
  at: string,
): Design => ({
  id,
  name,
  why,
  render: () => <RacePhoto file={file} at={at} />,
});
export const athleticsNext: Design[] = [
  photo(
    "race",
    "In the race",
    "Wisconsin jersey, mid race. Press it for the video.",
    "race",
    "50% 20%",
  ),
  photo(
    "stride",
    "Full stride",
    "The cleanest picture: red track, one long step.",
    "stride",
    "30% 0",
  ),
  photo(
    "pack",
    "Cross country",
    "The team together, in the woods.",
    "pack",
    "50% 20%",
  ),
  photo(
    "hanover",
    "Where it started",
    "High school in Hanover, and the sharpest photo.",
    "hanover",
    "50% 25%",
  ),
];

const pace = { about: "Mile splits", hue: "yellow" } as const;
const lapOf = (goal: number, meters = 1609.344) => (goal / meters) * 400;
const lapTime = (s: number) =>
  s < 60
    ? s.toFixed(1)
    : `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;
type Goal = { goal: number; setGoal: (goal: number) => void };
const Drag = ({
  goal,
  setGoal,
  min = 225,
  max = 600,
  label = "Mile time",
}: Goal & { min?: number; max?: number; label?: string }) => (
  <input
    className="d-drag"
    type="range"
    min={min}
    max={max}
    value={goal}
    aria-label={label}
    aria-valuetext={clock(goal)}
    style={vars({ "--at": (goal - min) / (max - min) })}
    onChange={(event) => setGoal(Number(event.target.value))}
  />
);
function BigGoal() {
  const [goal, setGoal] = useState(260);
  return (
    <Shell {...pace} hue="red" tone="solid" cls="d-biggoal">
      <h2>{clock(goal)}</h2>
      <p>
        mile <b>{lapTime(lapOf(goal))} a lap</b>
      </p>
      <Drag goal={goal} setGoal={setGoal} />
    </Shell>
  );
}
function Digits() {
  const [goal, setGoal] = useState(260);
  const turn = (by: number) => setGoal(Math.max(225, Math.min(600, goal + by)));
  const second = goal % 60;
  return (
    <Shell {...pace} tone="dark" cls="d-digits">
      <h2 className="sr-only">Mile in {clock(goal)}</h2>
      <div>
        {(
          [
            [60, Math.floor(goal / 60), "minute"],
            [10, Math.floor(second / 10), "ten seconds"],
            [1, second % 10, "second"],
          ] as const
        ).map(([by, digit, unit]) => (
          <span key={unit} data-minutes={by === 60 || undefined}>
            <button aria-label={`Add one ${unit}`} onClick={() => turn(by)}>
              <ChevronUp strokeWidth={3} aria-hidden="true" />
            </button>
            <b aria-hidden="true">{digit}</b>
            <button
              aria-label={`Take off one ${unit}`}
              onClick={() => turn(-by)}
            >
              <ChevronDown strokeWidth={3} aria-hidden="true" />
            </button>
          </span>
        ))}
      </div>
      <p>
        My goal mile. <b>{lapTime(lapOf(goal))} every lap.</b>
      </p>
    </Shell>
  );
}
function Runner() {
  const [goal, setGoal] = useState(260);
  return (
    <Shell {...pace} tone="soft" cls="d-runner">
      <svg viewBox="0 0 440 200" aria-hidden="true">
        <rect
          x="16"
          y="16"
          width="408"
          height="168"
          rx="84"
          fill="none"
          stroke="var(--art-1)"
          strokeOpacity=".3"
          strokeWidth="18"
        />
        {/* One lap here takes a tenth of the real time. */}
        <circle
          r="13"
          fill="var(--art-1)"
          style={{ animationDuration: `${lapOf(goal) / 10}s` }}
        />
      </svg>
      <div>
        <h2>{clock(goal)}</h2>
        <p>{lapTime(lapOf(goal))} a lap</p>
      </div>
      <Drag goal={goal} setGoal={setGoal} />
    </Shell>
  );
}
const EVENTS = [
  {
    name: "1500m",
    meters: 1500,
    goal: 225,
    min: 206,
    max: 540,
    marks: [400, 800, 1200],
  },
  {
    name: "Mile",
    meters: 1609.344,
    goal: 260,
    min: 223,
    max: 600,
    marks: [400, 800, 1200],
  },
  {
    name: "5k",
    meters: 5000,
    goal: 900,
    min: 755,
    max: 2100,
    marks: [1000, 2000, 3000],
  },
];
function EventGoal() {
  const [at, setAt] = useState(1);
  const [goals, setGoals] = useState(EVENTS.map((event) => event.goal));
  const event = EVENTS[at];
  const goal = goals[at];
  const setGoal = (next: number) =>
    setGoals(
      goals.map((old, i) =>
        i === at ? Math.max(event.min, Math.min(event.max, next)) : old,
      ),
    );
  const faster = useHold(() => setGoal(goal - 1));
  const slower = useHold(() => setGoal(goal + 1));
  return (
    <Shell {...pace} cls="d-events">
      <div role="group" aria-label="Race">
        {EVENTS.map(({ name }, i) => (
          <button key={name} aria-pressed={i === at} onClick={() => setAt(i)}>
            {name}
          </button>
        ))}
      </div>
      <div>
        <button aria-label="One second faster" {...faster}>
          <Minus strokeWidth={3} aria-hidden="true" />
        </button>
        <h2>{clock(goal)}</h2>
        <button aria-label="One second slower" {...slower}>
          <Plus strokeWidth={3} aria-hidden="true" />
        </button>
      </div>
      <p>{lapTime(lapOf(goal, event.meters))} a lap</p>
      {/* Only a taller tile has room for these. */}
      <ol>
        {event.marks.map((mark) => (
          <li key={mark}>
            <span>{mark}m</span>
            <b>{clock(Math.round((goal * mark) / event.meters))}</b>
          </li>
        ))}
      </ol>
    </Shell>
  );
}
export const paceNext: Design[] = [
  {
    id: "goal",
    name: "Goal first",
    why: "Your goal fills the tile. Drag it and the lap time follows.",
    render: () => <BigGoal />,
  },
  {
    id: "digits",
    name: "Set the clock",
    why: "Flip each digit, like setting an alarm.",
    render: () => <Digits />,
  },
  {
    id: "runner",
    name: "Watch the pace",
    why: "A dot laps the track at your goal pace, sped up ten times.",
    render: () => <Runner />,
  },
  {
    id: "events",
    name: "Pick your race",
    why: "Works for the 1500m, the mile and the 5k. Hold a button to go faster.",
    render: () => <EventGoal />,
  },
];

const syllabus = {
  to: "/projects/syllabus-analyzer",
  about: "Syllabus Analyzer",
  hue: "teal",
} as const;
export const syllabusNext: Design[] = [
  {
    id: "window",
    name: "Current, cleaned up",
    why: "The same app window with less in it, so you can read it.",
    render: () => (
      <Shell {...syllabus} cls="d-window">
        <h2 className="d-m">Any syllabus, organized.</h2>
        <div aria-hidden="true">
          <ul>
            <li>CS571</li>
            <li>ECON 695</li>
            <li>English</li>
          </ul>
          <section>
            <b>CS571</b>
            <span>
              <b>3</b> credits
            </span>
            <span>
              <b>94%</b> for an A
            </span>
          </section>
        </div>
      </Shell>
    ),
  },
  {
    id: "folders",
    name: "Every class, as folders",
    why: "One folder per class. The front one shows what the tool finds.",
    render: () => (
      <Shell {...syllabus} tone="soft" cls="d-folders">
        <h2 className="d-m">Every class in one place.</h2>
        <div aria-hidden="true">
          <span>
            <b>English</b>
          </span>
          <span>
            <b>ECON 695</b>
          </span>
          <span>
            <b>CS571</b>
            <em>
              <CalendarDays />
              Due dates, grading and staff
            </em>
          </span>
        </div>
      </Shell>
    ),
  },
  {
    id: "spines",
    name: "Every class, on a shelf",
    why: "Your semester as a row of notebooks.",
    render: () => (
      <Shell {...syllabus} tone="dark" cls="d-spines">
        <h2 className="d-m">Every class in one place.</h2>
        <div aria-hidden="true">
          {["CS571", "ECON 695", "English", "History"].map((name) => (
            <span key={name}>{name}</span>
          ))}
        </div>
      </Shell>
    ),
  },
];

const all = { to: "/links", about: "all projects", hue: "indigo" } as const;
const SHOTS = [
  ["Coder Cards", "/images/coder-card-2026.webp", "coder-cards"],
  ["Neon.ai", "/projects/neon-ai/v2-home-dec-2026.webp", "neon-ai"],
  ["NCAA tracker", "/images/tfrrs.webp", "tfrrs-monitor"],
  ["Syllabus Analyzer", "/images/syllabus.webp", "syllabus-analyzer"],
  ["Running tools", "/images/running.webp", "running-utilities"],
];
function Flip() {
  const [at, setAt] = useState(0);
  const from = (i: number) => (i - at + SHOTS.length) % SHOTS.length;
  return (
    <section
      className="tile d-tile d-flip"
      data-hue="indigo"
      data-tone="dark"
      aria-label="More work"
    >
      <button
        aria-label="Show the next project"
        onClick={() => setAt((at + 1) % SHOTS.length)}
      >
        {SHOTS.map(([name, src], i) => (
          <img
            key={name}
            src={src}
            alt=""
            draggable={false}
            style={vars({ "--i": from(i) })}
          />
        ))}
      </button>
      <Link to={`/projects/${SHOTS[at][2]}`} state={{ fromPortfolio: true }}>
        <h2 aria-live="polite">{SHOTS[at][0]}</h2>
        <ArrowRight size={20} aria-hidden="true" />
      </Link>
    </section>
  );
}
function Hand() {
  const [at, setAt] = useState<number | null>(null);
  const cards = SHOTS.slice(0, 4);
  return (
    <Stage {...all} tone="soft" cls="d-fan">
      <h2 className="d-m">{at === null ? "More work" : cards[at][0]}</h2>
      <div onPointerLeave={() => setAt(null)}>
        {cards.map(([name, src, slug], i) => (
          <Link
            key={name}
            to={`/projects/${slug}`}
            state={{ fromPortfolio: true }}
            aria-label={name}
            data-up={i === at || undefined}
            draggable={false}
            onPointerEnter={() => setAt(i)}
            onFocus={() => setAt(i)}
            onBlur={() => setAt(null)}
          >
            <img src={src} alt="" draggable={false} />
          </Link>
        ))}
      </div>
    </Stage>
  );
}
export const projectNext: Design[] = [
  {
    id: "flip",
    name: "Flip through it",
    why: "Press the stack and the next project comes to the front.",
    render: () => <Flip />,
  },
  {
    id: "fan",
    name: "Hand of cards",
    why: "Point at a card and it comes up with its name. Press it to open that project.",
    render: () => <Hand />,
  },
  {
    id: "tabs",
    name: "Named stack",
    why: "The same stack, with a name on every card.",
    render: () => (
      <Shell {...all} tone="solid" cls="d-tabs">
        <h2 className="d-m">More work</h2>
        <div aria-hidden="true">
          {SHOTS.slice(0, 4).map(([name, src]) => (
            <figure key={name}>
              <figcaption>{name}</figcaption>
              <img src={src} alt="" draggable={false} />
            </figure>
          ))}
        </div>
      </Shell>
    ),
  },
];

const contact = { about: "Contact", hue: "blue" } as const;
function useCopy() {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  const copy = () =>
    navigator.clipboard.writeText(emailAddress).then(
      () => {
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 2500);
      },
      () => location.assign(mailtoUrl),
    );
  return { copied, copy };
}
function CopySwitch() {
  const { copied, copy } = useCopy();
  return (
    <Shell {...contact} tone="dark" cls="d-switch">
      <button onClick={copy} data-copied={copied || undefined}>
        {copied ? (
          <Check strokeWidth={2.6} aria-hidden="true" />
        ) : (
          <Copy strokeWidth={2} aria-hidden="true" />
        )}
        <span aria-live="polite">{copied ? "Copied." : "Copy my email"}</span>
      </button>
    </Shell>
  );
}
function CopyAddress() {
  const { copied, copy } = useCopy();
  const [name, host] = emailAddress.split("@");
  return (
    <Shell {...contact} tone="solid" cls="d-address">
      <h2>
        {name}
        <span>@{host}</span>
      </h2>
      <button onClick={copy}>
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </button>
    </Shell>
  );
}
function CopyLetter() {
  const { copied, copy } = useCopy();
  return (
    <Shell {...contact} cls="d-envelope">
      <button onClick={copy} data-copied={copied || undefined}>
        <span className="d-m" aria-live="polite">
          {copied ? "It’s yours. Write soon!" : "Copy my email"}
        </span>
        <span aria-hidden="true">
          <i>@</i>
        </span>
      </button>
    </Shell>
  );
}
export const contactNext: Design[] = [
  {
    id: "switch",
    name: "Turns green",
    why: "The whole tile is the button, and it tells you it worked.",
    render: () => <CopySwitch />,
  },
  {
    id: "address",
    name: "Read it, copy it",
    why: "You can see the address before you copy it.",
    render: () => <CopyAddress />,
  },
  {
    id: "envelope",
    name: "Out of the envelope",
    why: "Press it and the letter pops up.",
    render: () => <CopyLetter />,
  },
];
