// Every tile in the Neon window: one flat color, a small name, one big thing to look at.
import "./neon.css";
import type { CSSProperties, ReactNode } from "react";
import {
  BrainCircuit,
  Building2,
  CalendarDays,
  Code,
  FileCheck2,
  FlaskConical,
  GraduationCap,
  IdCard,
  MessagesSquare,
  Award,
  Coins,
  ShieldCheck,
  Type,
} from "lucide-react";
import {
  Art,
  Table,
  Anvil,
  House,
  Cap,
  Badges,
  Reading,
  Typing,
  Seals,
  Year,
  Fees,
  MiniCard,
  OldPage,
  NewPage,
  Name,
  State,
  Drawn,
} from "./neonArt";

const EMBLEM = "/images/neon-brand/emblem.svg";
const CCAI = { Icon: MessagesSquare, name: "CCAI", children: <Table /> };
const BRAIN = { Icon: BrainCircuit, name: "BrainForge", children: <Anvil /> };
const PRIVATE = { Icon: ShieldCheck, name: "Private AI", children: <House /> };
const ADVISING = { Icon: GraduationCap, name: "Advising", children: <Cap /> };
const CODING = { Icon: Code, name: "Code", children: <Typing /> };

/** Every face a tile can show: its color, and what is on it. */
export const FACES: Record<string, [look: string, face: ReactNode]> = {
  old: ["black", <OldPage />],
  home: ["black", <NewPage />],

  ccai: ["violet", <Drawn {...CCAI} />],
  brain: ["blue", <Drawn {...BRAIN} />],
  private: ["indigo", <Drawn {...PRIVATE} />],
  advising: ["blue", <Drawn {...ADVISING} />],
  experts: [
    "violet",
    <Drawn Icon={IdCard} name="AI experts">
      <Badges />
    </Drawn>,
  ],
  review: [
    "plum",
    <Drawn Icon={FileCheck2} name="Document review">
      <Reading />
    </Drawn>,
  ],
  code: ["indigo", <Drawn {...CODING} />],

  convene: ["violet verb", <Drawn {...CCAI} verb="Convene" />],
  forge: ["blue verb", <Drawn {...BRAIN} verb="Forge" />],
  own: ["indigo verb", <Drawn {...PRIVATE} verb="Own" />],

  patents: [
    "violet stat",
    <Drawn Icon={Award} name="Patents" verb="17">
      <Seals />
    </Drawn>,
  ],
  founded: [
    "plum",
    <Drawn Icon={CalendarDays} name="Founded">
      <Year />
    </Drawn>,
  ],
  fees: [
    "blue stat",
    <Drawn Icon={Coins} name="Fees per token" verb="$0">
      <Fees />
    </Drawn>,
  ],

  cards: [
    "navy",
    <Drawn Icon={IdCard} name="Coder Cards">
      <MiniCard />
      <State live />
    </Drawn>,
  ],
  advisingLive: [
    "blue",
    <>
      <Drawn {...ADVISING} />
      <State live />
    </>,
  ],
  codeSoon: [
    "indigo",
    <>
      <Drawn {...CODING} />
      <State />
    </>,
  ],

  // What the old site and demos looked like next to each other
  logoSite: [
    "logo n-l1",
    <>
      <img src={EMBLEM} alt="" />
      Neon.ai
    </>,
  ],
  logoCompare: [
    "logo n-l2",
    <>
      <img src={EMBLEM} alt="" />
      LLM Comparison Tool
    </>,
  ],
  logoShield: [
    "logo n-l3",
    <>
      <ShieldCheck />
      Cybersecurity Advisor
    </>,
  ],
  logoPlain: ["logo n-l4", "neon.ai"],
  mix1: ["mix1", null],
  mix2: ["mix2", null],
  mix3: ["mix3", null],
  font1: ["font n-f1", "Aa"],
  font2: ["font n-f2", "Aa"],
  font3: ["font n-f3", "Aa"],

  // The guidelines
  emblem: ["black", null],
  type: [
    "type",
    <>
      <Name Icon={Type}>Unbounded</Name>
      <b>Aa</b>
    </>,
  ],
  purple: [
    "purple",
    <>
      <div className="n-name">Buttons</div>
      <Art box="0 0 200 120">
        <g className="n-pop">
          <rect x="14" y="20" width="150" height="58" rx="29" fill="#fff" />
          <path
            d="M44 49h64M96 37l13 12l-13 12"
            fill="none"
            stroke="#6b3fd6"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <path
          className="n-up"
          style={{ "--d": 2 } as CSSProperties}
          d="M138 56l46 18l-20 8l-9 20z"
          fill="#0a0a0c"
          stroke="#fff"
          strokeWidth="5"
          strokeLinejoin="round"
        />
      </Art>
    </>,
  ],
  cyan: [
    "cyan",
    <>
      <div className="n-name">Data</div>
      <Art box="0 0 200 120">
        {[36, 62, 48, 84, 112].map((tall, i) => (
          <rect
            key={i}
            className="n-grow"
            style={{ "--d": i } as CSSProperties}
            x={8 + i * 38}
            y={120 - tall}
            width="30"
            height={tall}
            rx="6"
            fill={i === 4 ? "#0a0a0c" : "#0a0a0c59"}
          />
        ))}
      </Art>
    </>,
  ],
  red: [
    "red",
    <>
      <div className="n-name">Errors</div>
      <Art box="0 0 200 130">
        <g className="n-pop" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M100 18L164 112H36Z"
            fill="#fff"
            stroke="#fff"
            strokeWidth="18"
          />
          <path d="M100 48v28M100 98v.1" stroke="#d92d48" strokeWidth="13" />
        </g>
      </Art>
    </>,
  ],

  // The same pictures in the site's own style, one for each page
  pagePlatform: [
    "site",
    <Drawn Icon={ShieldCheck} name="Platform">
      <House />
    </Drawn>,
  ],
  pageBrain: ["site", <Drawn {...BRAIN} />],
  pageCcai: ["site", <Drawn {...CCAI} />],
  pageSolutions: [
    "site",
    <Drawn Icon={Building2} name="Solutions">
      <Badges />
    </Drawn>,
  ],
  pageResearch: [
    "site",
    <Drawn Icon={FlaskConical} name="Research">
      <Reading />
    </Drawn>,
  ],
};
