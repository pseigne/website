// Designs for the project tiles.
import {
  Check,
  FileText,
  MousePointer2,
  Palette,
  PenTool,
  Timer,
  X,
} from "lucide-react";
import { Say, Shell, times, vars, type Design } from "../kit";
import type { Slot } from "../../theme/cardTheme";

const CARDS = "/projects/coder-cards/";
const coder = {
  to: "/projects/coder-cards",
  about: "Coder Cards",
  hue: "purple",
} as const;
const WALL: Slot[] = [
  "lilac",
  "sage",
  "teal",
  "butter",
  "sky",
  "midnight",
  "rose",
  "amber",
  "indigo",
];
export const coderDesigns: Design[] = [
  {
    id: "thousand",
    name: "Nearly 1,000",
    why: "People use it, and it looks like charts.",
    render: () => (
      <Shell
        {...coder}
        cls="d-thousand"
        icon="/logos/coder.svg"
        label="Coder Cards"
      >
        <Say lead="Nearly" big="1,000" pill="Designed and built">
          cards made
        </Say>
        <svg
          viewBox="0 0 300 260"
          aria-hidden="true"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect width="142" height="142" rx="22" fill="var(--s-butter)" />
          <path
            d="M71 24 118 58 100 113H42L24 58Z"
            stroke="var(--s-butter-ink)"
            strokeOpacity=".25"
            strokeWidth="3"
          />
          <path
            d="M71 32 110 61 84 92 52 106 45 64Z"
            fill="var(--s-butter-accent)"
            fillOpacity=".35"
            stroke="var(--s-butter-accent)"
            strokeWidth="5"
          />
          <rect x="150" width="150" height="66" rx="22" fill="var(--s-sage)" />
          <path
            d="M168 42l22-12 22 9 24-18 22 24 24-7"
            stroke="var(--s-sage-accent)"
            strokeWidth="6"
          />
          <rect
            x="150"
            y="74"
            width="150"
            height="120"
            rx="22"
            fill="var(--s-midnight)"
          />
          <path
            d="M150 172c40 0 38-68 62-68s16 40 34 40 14-26 26-26 12 40 28 44"
            stroke="var(--s-midnight-accent)"
            strokeWidth="6"
          />
          <rect y="150" width="142" height="110" rx="22" fill="var(--s-teal)" />
          <path
            d="M31 232a40 40 0 0 1 64-32"
            stroke="var(--s-teal-accent)"
            strokeWidth="18"
            strokeLinecap="butt"
          />
          <path
            d="M99 203a40 40 0 0 1 12 29"
            stroke="var(--s-teal-ink)"
            strokeOpacity=".25"
            strokeWidth="18"
            strokeLinecap="butt"
          />
        </svg>
      </Shell>
    ),
  },
  {
    id: "hero",
    name: "The card itself",
    why: "The product, big enough to read.",
    render: () => (
      <Shell {...coder} tone="soft" cls="d-hero">
        <h2 className="d-m">Your GitHub, as a card.</h2>
        <img src={`${CARDS}card-mac-light.webp`} alt="" draggable={false} />
      </Shell>
    ),
  },
  {
    id: "radar",
    name: "One big chart",
    why: "It asks a question you want answered.",
    render: () => (
      <Shell {...coder} tone="solid" cls="d-radar">
        <h2 className="d-m">What kind of coder are you?</h2>
        <svg
          viewBox="-100 -100 200 200"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeLinejoin="round"
        >
          {[92, 62, 32].map((r) => (
            <path
              key={r}
              strokeOpacity=".4"
              strokeWidth="2.5"
              d={`M${times(5, (i) => `${(r * Math.sin(i * 1.2566)).toFixed(1)} ${(-r * Math.cos(i * 1.2566)).toFixed(1)}`).join("L")}Z`}
            />
          ))}
          <path
            strokeWidth="6"
            fill="currentColor"
            fillOpacity=".3"
            d={`M${[0.84, 0.66, 0.3, 0.84, 0.2].map((v, i) => `${(92 * v * Math.sin(i * 1.2566)).toFixed(1)} ${(-92 * v * Math.cos(i * 1.2566)).toFixed(1)}`).join("L")}Z`}
          />
        </svg>
      </Shell>
    ),
  },
  {
    id: "wall",
    name: "Wall of cards",
    why: "The scale of it, before you read a word.",
    render: () => (
      <Shell {...coder} tone="dark" cls="d-wall">
        <div className="d-cards" aria-hidden="true">
          {times(60, (i) => {
            const slot = WALL[(i * 5 + Math.floor(i / 10)) % 9];
            return (
              <i
                key={i}
                style={vars({
                  "--c": `var(--s-${slot})`,
                  "--k": `var(--s-${slot}-accent)`,
                })}
              />
            );
          })}
        </div>
        <div className="d-plate">
          <Say lead="Nearly" big="1,000">
            Coder Cards made
          </Say>
        </div>
      </Shell>
    ),
  },
];

const neon = {
  to: "/projects/neon-ai",
  about: "Neon.ai Website",
  hue: "indigo",
} as const;
const SITE = "/projects/neon-ai/redesign-oct-2026.webp";
export const neonDesigns: Design[] = [
  {
    id: "full",
    name: "Full screen",
    why: "The site itself, edge to edge.",
    render: () => (
      <Shell {...neon} tone="dark" cls="d-full">
        <img src={SITE} alt="" draggable={false} />
        <b className="d-tag">
          <img src="/logos/neon.png" alt="" />I designed neon.ai
        </b>
      </Shell>
    ),
  },
  {
    id: "browser",
    name: "Thousands visit",
    why: "It’s live and people see it.",
    render: () => (
      <Shell
        {...neon}
        cls="d-browser"
        icon="/logos/neon.png"
        label="Neon.ai website"
      >
        <Say big="Thousands" size="l">
          of visitors a month
        </Say>
        <div aria-hidden="true">
          <img src={SITE} alt="" draggable={false} />
        </div>
      </Shell>
    ),
  },
  {
    id: "logo",
    name: "Logo first",
    why: "The company, then what I did there.",
    render: () => (
      <Shell {...neon} tone="dark" cls="d-logo">
        <img src="/logos/neon.png" alt="" draggable={false} />
        <Say big="The whole website, redesigned." size="m">
          Neon.ai, 2026
        </Say>
      </Shell>
    ),
  },
  {
    id: "blueprint",
    name: "Blueprint",
    why: "It looks like something planned, then built.",
    render: () => (
      <Shell {...neon} tone="solid" cls="d-blueprint">
        <svg
          className="d-cover"
          viewBox="0 0 466 267"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          stroke="currentColor"
          aria-hidden="true"
        >
          <g strokeOpacity=".2">
            {times(24, (i) => (
              <path key={i} d={`M${i * 20 + 3} 0V267`} />
            ))}
            {times(14, (i) => (
              <path key={i} d={`M0 ${i * 20 + 3}H466`} />
            ))}
          </g>
          <g strokeWidth="2.5">
            <rect x="243" y="83" width="240" height="200" rx="12" />
            <path d="M243 111h240M263 97h8M281 97h8" />
            <rect x="263" y="131" width="130" height="18" rx="3" />
            <rect x="263" y="157" width="96" height="18" rx="3" />
            <rect
              x="263"
              y="193"
              width="64"
              height="24"
              rx="12"
              fill="currentColor"
            />
            <path d="M243 65h160M243 59v12M403 59v12" strokeWidth="1.5" />
          </g>
        </svg>
        <Say big="Neon.ai, from the grid up." size="m" />
      </Shell>
    ),
  },
];

const redesign = {
  to: "/projects/neon-ai",
  about: "Neon.ai, before and after",
  hue: "indigo",
} as const;
const OLD = "/projects/neon-ai/june-2026-hero.webp";
const TRIES = [
  "01-living-patent",
  "02-swiss-industrial",
  "03-research-journal",
  "04-dimensional-night",
  "05-warm-document",
  "06-dimensional-patent",
];
export const redesignDesigns: Design[] = [
  {
    id: "split",
    name: "Diagonal split",
    why: "One page, cut between June and October.",
    render: () => (
      <Shell {...redesign} tone="dark" cls="d-split">
        <img src={OLD} alt="" draggable={false} />
        <img src={SITE} alt="" draggable={false} />
        <b>June</b>
        <b>October</b>
      </Shell>
    ),
  },
  {
    id: "headline",
    name: "Two headlines",
    why: "Better design started with fewer words.",
    render: () => (
      <Shell {...redesign} tone="dark" cls="d-headline">
        <p>
          <s>
            AI Teams, Enterprise Agents, AI Companions, and Avatars You Truly
            Own.
          </s>
        </p>
        <h2 className="d-l">
          Own your AI. <span>Don’t rent it.</span>
        </h2>
      </Shell>
    ),
  },
  {
    id: "tries",
    name: "Six tries",
    why: "I explore widely, then choose one.",
    render: () => (
      <Shell {...redesign} tone="soft" cls="d-tries">
        <h2 className="d-m">Six directions. One kept.</h2>
        <div>
          {TRIES.map((name, i) => (
            <span key={name} data-kept={i === 5 || undefined}>
              <img
                src={`/projects/neon-ai/${name}.webp`}
                alt=""
                draggable={false}
              />
              {i === 5 && <Check strokeWidth={3} aria-hidden="true" />}
            </span>
          ))}
        </div>
      </Shell>
    ),
  },
  {
    id: "patents",
    name: "Where it came from",
    why: "The design has a reason behind it.",
    render: () => (
      <Shell {...redesign} tone="solid" cls="d-patents">
        <Say big="17" unit="patents">
          became the blueprint behind the new site
        </Say>
      </Shell>
    ),
  },
];

const process = {
  to: "/projects/coder-cards",
  about: "From sketch to launch",
  hue: "purple",
} as const;
export const processDesigns: Design[] = [
  {
    id: "halves",
    name: "Sketch meets screen",
    why: "The drawing and the product, side by side.",
    render: () => (
      <Shell {...process} tone="soft" cls="d-halves">
        <figure>
          <img
            src={`${CARDS}wireframe-v0.1-sketch.webp`}
            alt=""
            draggable={false}
          />
          <figcaption>My sketch</figcaption>
        </figure>
        <figure>
          <img src={`${CARDS}card-mac-light.webp`} alt="" draggable={false} />
          <figcaption>The real thing</figcaption>
        </figure>
      </Shell>
    ),
  },
  {
    id: "summer",
    name: "One summer",
    why: "How fast it went from idea to launch.",
    render: () => (
      <Shell {...process} cls="d-summer" icon={PenTool} label="Coder Cards">
        <h2 className="d-m">Sketch to launch in one summer.</h2>
        <ol>
          <li>
            July<b>Sketch</b>
          </li>
          <li>
            August<b>Version 0.2</b>
          </li>
          <li>
            September<b>Launch</b>
          </li>
        </ol>
      </Shell>
    ),
  },
  {
    id: "notebook",
    name: "Just the sketch",
    why: "It feels like opening my notebook.",
    render: () => (
      <Shell {...process} tone="soft" cls="d-notebook">
        <img
          src={`${CARDS}wireframe-v0.1-sketch.webp`}
          alt=""
          draggable={false}
        />
        <h2>It started like this.</h2>
      </Shell>
    ),
  },
  {
    id: "less",
    name: "Leave things out",
    why: "What I learned, drawn.",
    render: () => (
      <Shell {...process} tone="solid" cls="d-less">
        <Say big="Design is deciding what to leave out." size="m" />
        <div aria-hidden="true">
          {times(12, (i) => (
            <i key={i} data-kept={[1, 4, 10].includes(i) || undefined} />
          ))}
        </div>
      </Shell>
    ),
  },
];

const system = {
  to: "/projects/neon-ai",
  about: "Design rules",
  hue: "purple",
} as const;
const COLORS = [
  ["Page", "#0b0b10", "#fff"],
  ["Press", "#6d3fd6", "#fff"],
  ["Read", "#35c3d6", "#08262b"],
  ["Caught", "#e5484d", "#240406"],
];
export const systemDesigns: Design[] = [
  {
    id: "stripes",
    name: "Four stripes",
    why: "Four colors and the job each one does.",
    render: () => (
      <Shell {...system} tone="dark" cls="d-stripes">
        {COLORS.map(([name, color, ink]) => (
          <h2 key={name} style={{ background: color, color: ink }}>
            {name}
          </h2>
        ))}
      </Shell>
    ),
  },
  {
    id: "press",
    name: "Purple means press",
    why: "One rule you’ll remember.",
    render: () => (
      <Shell {...system} tone="soft" cls="d-press">
        <h2>
          <span>Purple means press</span>
        </h2>
        <MousePointer2
          fill="#141418"
          stroke="#fff"
          strokeWidth={1.4}
          aria-hidden="true"
        />
      </Shell>
    ),
  },
  {
    id: "contrast",
    name: "Easy to read",
    why: "Good contrast, shown instead of claimed.",
    render: () => (
      <Shell {...system} tone="soft" cls="d-contrast">
        <div aria-hidden="true">
          <b>Aa</b>
          <X strokeWidth={3} />
        </div>
        <div>
          <b aria-hidden="true">Aa</b>
          <Check strokeWidth={3} aria-hidden="true" />
        </div>
        <h2 className="d-pill">If you can’t read it, it’s not done</h2>
      </Shell>
    ),
  },
  {
    id: "thumb",
    name: "Thumb size",
    why: "The smallest button I allow, at real size.",
    render: () => (
      <Shell {...system} cls="d-thumb" icon={Palette} label="Design rules">
        <Say big="44" unit="px">
          Every button fits a thumb.
        </Say>
        <div aria-hidden="true">
          <i />
          <i />
          <i />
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
export const syllabusDesigns: Design[] = [
  {
    id: "calendar",
    name: "In and out",
    why: "What goes in, what comes out.",
    render: () => (
      <Shell {...syllabus} cls="d-calendar">
        <h2 className="d-m">Syllabus in. Calendar out.</h2>
        <div aria-hidden="true">
          <span>
            {times(5, (i) => (
              <i key={i} />
            ))}
          </span>
          <svg viewBox="0 0 40 24">
            <path
              d="M2 12h34M26 3l10 9-10 9"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>
            {times(21, (i) => (
              <i key={i} data-due={[3, 9, 12, 19].includes(i) || undefined} />
            ))}
          </span>
        </div>
      </Shell>
    ),
  },
  {
    id: "grade",
    name: "What if?",
    why: "The question every student asks.",
    render: () => (
      <Shell {...syllabus} tone="solid" cls="d-grade">
        <Say big="What do I need on the final?" size="m">
          It does the math.
        </Say>
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle
            cx="60"
            cy="60"
            r="49"
            fill="none"
            stroke="currentColor"
            strokeOpacity=".25"
            strokeWidth="13"
          />
          <circle
            cx="60"
            cy="60"
            r="49"
            fill="none"
            stroke="currentColor"
            strokeWidth="13"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray="94 100"
            transform="rotate(-90 60 60)"
          />
          <text
            x="60"
            y="80"
            textAnchor="middle"
            fontSize="58"
            fill="currentColor"
          >
            A
          </text>
        </svg>
      </Shell>
    ),
  },
  {
    id: "stack",
    name: "Every class",
    why: "All your classes, one place.",
    render: () => (
      <Shell {...syllabus} tone="soft" cls="d-stack">
        <h2 className="d-m">Every class in one place.</h2>
        <div aria-hidden="true">
          <span>English</span>
          <span>ECON 695</span>
          <span>
            CS571
            <FileText strokeWidth={1.8} />
          </span>
        </div>
      </Shell>
    ),
  },
  {
    id: "facts",
    name: "Just the facts",
    why: "A long syllabus, boiled down to three answers.",
    render: () => (
      <Shell
        {...syllabus}
        tone="dark"
        cls="d-facts"
        icon={FileText}
        label="CS571, read from its syllabus"
      >
        <div>
          <span>
            <b className="d-l">3</b>credits
          </span>
          <span>
            <b className="d-l">6</b>hours a week
          </span>
          <span>
            <b className="d-l">94%</b>for an A
          </span>
        </div>
      </Shell>
    ),
  },
];

const tracker = {
  to: "/projects/tfrrs-monitor",
  about: "NCAA tracker",
  hue: "orange",
} as const;
export const trackerDesigns: Design[] = [
  {
    id: "field",
    name: "Who’s in",
    why: "The time to beat, and how few beat it.",
    render: () => (
      <Shell {...tracker} cls="d-field" icon={Timer} label="NCAA tracker">
        <Say big="3:53.90">to make nationals in the men’s mile</Say>
        <div aria-hidden="true">
          {times(50, (i) => (
            <i key={i} data-in={i < 16 || undefined} />
          ))}
        </div>
        <footer>
          <span>16 in</span>
          <span>34 out</span>
        </footer>
      </Shell>
    ),
  },
  {
    id: "gap",
    name: "The gap",
    why: "How little separates in from out.",
    render: () => (
      <Shell {...tracker} tone="solid" cls="d-gap">
        <Say big="0.45" unit="seconds">
          between the last mile runner in and the first one out
        </Say>
        <div aria-hidden="true">
          <i>16</i>
          <i>17</i>
        </div>
      </Shell>
    ),
  },
  {
    id: "line",
    name: "The line",
    why: "Above the line you’re in. Below it, you’re not.",
    render: () => (
      <Shell {...tracker} tone="soft" cls="d-line">
        <div>
          <b>15</b>
          <i />
          <span>In</span>
        </div>
        <div>
          <b>16</b>
          <i />
          <span>In</span>
        </div>
        <hr />
        <div data-out>
          <b>17</b>
          <i />
          <span>Out</span>
        </div>
        <div data-out>
          <b>18</b>
          <i />
          <span>Out</span>
        </div>
        <h2 className="d-m">Who’s in, who’s out, every night.</h2>
      </Shell>
    ),
  },
  {
    id: "scoreboard",
    name: "Scoreboard",
    why: "It looks like race day.",
    render: () => (
      <Shell {...tracker} tone="dark" cls="d-scoreboard">
        <p>
          <span>Men’s mile</span>
          <span>Last one in</span>
        </p>
        <h2>3:53.90</h2>
      </Shell>
    ),
  },
];
