/* eslint-disable react-refresh/only-export-components */
// Designs for the tiles about Pierce.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, GraduationCap, MapPin, Trophy } from "lucide-react";
import VideoPlayer from "../../components/VideoPlayer";
import { VISITOR_IDS, VISITORS } from "../../board/visitors";
import { mapLocations, usStates } from "../../data/usMap";
import { Say, Shell, times, type Controls, type Design } from "../kit";
import { byMouse } from "../live";

const intro = { about: "Introduction", hue: "blue" } as const;
const Chips = ({ visitor, onVisitor, ask }: Controls & { ask?: string }) => (
  <div className="d-chips">
    {ask && <span>{ask}</span>}
    <div className="visitor-chips" role="group" aria-label="Show me">
      {VISITOR_IDS.map((id) => (
        <button
          key={id}
          aria-pressed={visitor === id}
          onClick={() => onVisitor(id)}
        >
          {VISITORS[id].short}
        </button>
      ))}
    </div>
  </div>
);
const About = () => (
  <Link className="d-about" to="/about" state={{ fromPortfolio: true }}>
    About me <ArrowRight size={16} aria-hidden="true" />
  </Link>
);
/** Doug, waving while someone is near. */
function WavingDoug({ onDoug }: Controls) {
  const [pose, setPose] = useState(3);
  const timer = useRef(0);
  const wave = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    clearInterval(timer.current);
    let step = 0;
    timer.current = window.setInterval(() => {
      step += 1;
      setPose([3, 2, 1, 2][step % 4]);
      if (step === 16) clearInterval(timer.current);
    }, 110);
  };
  useEffect(() => () => clearInterval(timer.current), []);
  return (
    <button
      className="d-doug"
      aria-label="Doug the Duck"
      onClick={onDoug}
      onPointerEnter={(event) => byMouse(event) && wave()}
      onFocus={wave}
    >
      {[1, 2, 3].map((n) => (
        <img
          key={n}
          src={`/images/doug-wave-${n}.png`}
          alt=""
          draggable={false}
          style={{ opacity: n === pose ? 1 : 0 }}
        />
      ))}
    </button>
  );
}
const Doug = ({ onDoug, pose = 3 }: Controls & { pose?: number }) => (
  <button className="d-doug" aria-label="Doug the Duck" onClick={onDoug}>
    <img src={`/images/doug-wave-${pose}.png`} alt="" draggable={false} />
  </button>
);
export const introDesigns: Design[] = [
  {
    id: "bubble",
    name: "Doug says hi",
    why: "Someone greets you and asks a question.",
    render: (c) => (
      <Shell {...intro} cls="d-bubble">
        <div className="d-theme">{c.themeButton}</div>
        <WavingDoug {...c} />
        <div className="d-speech">
          <h1>Hi! This is Pierce’s site.</h1>
          <p aria-live="polite">
            {c.visitor === "all"
              ? "I’m Doug. What brings you here?"
              : `${VISITORS[c.visitor].gets}. All yours!`}
          </p>
        </div>
        <Chips {...c} />
        <About />
      </Shell>
    ),
  },
  {
    id: "face",
    name: "Face first",
    why: "A person, a name, and two jobs.",
    render: (c) => (
      <Shell {...intro} tone="soft" cls="d-face">
        <div className="d-theme">{c.themeButton}</div>
        <img
          src="/images/linkedin-avatar.jpg"
          alt="Pierce Seigne"
          draggable={false}
        />
        <div>
          <h1>Pierce Seigne</h1>
          <p>
            <img src="/logos/neon.png" alt="" />
            Engineer at Neon.ai
          </p>
          <p>
            <img src="/logos/uva.ico" alt="" />
            Public policy at UVA
          </p>
        </div>
        <Chips {...c} />
        <About />
      </Shell>
    ),
  },
  {
    id: "two",
    name: "Two things I do",
    why: "Design and data, before any reading.",
    render: (c) => (
      <Shell {...intro} tone="dark" cls="d-two">
        <div className="d-theme">{c.themeButton}</div>
        <h1>
          I’m Pierce. I <em>design</em> things and <b>measure</b> them.
        </h1>
        <svg viewBox="0 0 420 60" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M0 46 35 40 70 48 105 30 140 38 175 22 210 28 245 14 280 24 315 10 350 16 420 4"
            fill="none"
            stroke="#35c3d6"
            strokeWidth="4"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <Chips {...c} />
        <About />
      </Shell>
    ),
  },
  {
    id: "hello",
    name: "Huge hello",
    why: "One word fills the tile. Doug peeks in.",
    render: (c) => (
      <Shell {...intro} tone="solid" cls="d-hello">
        <div className="d-theme">{c.themeButton}</div>
        <h1>Hello</h1>
        <p>I’m Pierce. I design frontends and find answers in data.</p>
        <Doug {...c} pose={0} />
        <Chips {...c} />
        <About />
      </Shell>
    ),
  },
];

const photo = { about: "Photo of Pierce", hue: "red" } as const;
const COACHES = "Pierce with his Wisconsin track coaches at the track";
export const photoDesigns: Design[] = [
  {
    id: "caption",
    name: "Say who it is",
    why: "The photo, and who’s in it.",
    render: () => (
      <Shell {...photo} tone="dark" cls="d-caption">
        <img src="/images/pierce.webp" alt={COACHES} draggable={false} />
        <h2 className="d-tag">Me and my coaches</h2>
      </Shell>
    ),
  },
  {
    id: "print",
    name: "Taped print",
    why: "Personal, like something from a wall.",
    render: () => (
      <Shell {...photo} cls="d-print">
        <figure>
          <img src="/images/pierce.webp" alt={COACHES} draggable={false} />
          <figcaption>me + my coaches</figcaption>
        </figure>
      </Shell>
    ),
  },
  {
    id: "portrait",
    name: "Portrait",
    why: "One face, clear at any size.",
    render: () => (
      <Shell {...photo} tone="dark" cls="d-portrait">
        <img
          src="/images/linkedin-avatar.jpg"
          alt="Pierce Seigne"
          draggable={false}
        />
      </Shell>
    ),
  },
  {
    id: "strip",
    name: "Work and track",
    why: "Both sides of me in one tile.",
    render: () => (
      <Shell {...photo} tone="dark" cls="d-strip">
        <figure>
          <img
            src="/images/linkedin-avatar.jpg"
            alt="Pierce Seigne"
            draggable={false}
          />
          <figcaption className="d-tag">Work</figcaption>
        </figure>
        <figure>
          <img src="/images/pierce.webp" alt={COACHES} draggable={false} />
          <figcaption className="d-tag">Track</figcaption>
        </figure>
      </Shell>
    ),
  },
];

const running = { to: "/athletics", about: "athletics", hue: "red" } as const;
export const athleticsDesigns: Design[] = [
  {
    id: "event",
    name: "Name the event",
    why: "What I run, over the race itself.",
    render: () => (
      <section
        className="tile d-tile athletics-tile d-event"
        data-tone="dark"
        data-hue="red"
      >
        <VideoPlayer compact playOnHover />
        <Link to="/athletics" state={{ fromPortfolio: true }}>
          <h2>1500m</h2>
          <p>NCAA First Round, 2024</p>
        </Link>
      </section>
    ),
  },
  {
    id: "bib",
    name: "Race bib",
    why: "You know it’s racing in half a second.",
    render: () => (
      <Shell {...running} cls="d-bib">
        <div>
          <i />
          <i />
          <i />
          <i />
          <span>NCAA First Round 2024</span>
          <h2>1500m</h2>
          <span>Wisconsin · Virginia</span>
        </div>
      </Shell>
    ),
  },
  {
    id: "honors",
    name: "Three honors",
    why: "How good, in three facts.",
    render: () => (
      <Shell
        {...running}
        tone="solid"
        cls="d-honors"
        icon={Trophy}
        label="Division I runner"
      >
        <div>
          <span>
            <b className="d-l">3</b>Big Ten team titles
          </span>
          <span>
            <b className="d-l">4</b>years at Wisconsin
          </span>
          <span>
            <b className="d-l">1500</b>meters, All-Big Ten
          </span>
        </div>
      </Shell>
    ),
  },
  {
    id: "hours",
    name: "Twenty hours",
    why: "The work behind it, one block per hour.",
    render: () => (
      <Shell {...running} tone="soft" cls="d-hours">
        <Say big="20+" unit="hours a week">
          of training, on top of class
        </Say>
        <div aria-hidden="true">
          {times(20, (i) => (
            <i key={i} />
          ))}
        </div>
      </Shell>
    ),
  },
];

const school = {
  to: "/education",
  about: "education and coursework",
  hue: "orange",
} as const;
export const educationDesigns: Design[] = [
  {
    id: "crests",
    name: "Two crests",
    why: "Two schools you know by their logos.",
    render: () => (
      <Shell {...school} tone="dark" cls="d-crests">
        <div data-school="uw">
          <img src="/logos/wisconsin.svg" alt="Wisconsin" />
          <h2>
            <b>B.S.</b> Economics
            <small>Class of 2026</small>
          </h2>
        </div>
        <div data-school="uva">
          <img src="/logos/uva.ico" alt="Virginia" />
          <h2>
            <b>M.S.</b> Public Policy
            <small>Class of 2028</small>
          </h2>
        </div>
      </Shell>
    ),
  },
  {
    id: "path",
    name: "Where I am",
    why: "One degree done, one underway.",
    render: () => (
      <Shell {...school} tone="soft" cls="d-path">
        <ol>
          <li>
            <h2 className="d-s">Economics</h2>Wisconsin, 2026
          </li>
          <li>
            <h2 className="d-s">Public Policy</h2>UVA, now
          </li>
          <li>Done in 2028</li>
        </ol>
      </Shell>
    ),
  },
  {
    id: "pennants",
    name: "Pennants",
    why: "College, without a word of explanation.",
    render: () => (
      <Shell {...school} cls="d-pennants">
        <h2>
          <span style={{ background: "#c5050c", color: "#fff" }}>
            Wisconsin
          </span>
          <span style={{ background: "#232d4b", color: "#fff" }}>Virginia</span>
        </h2>
        <p>Economics, then a master’s in public policy</p>
      </Shell>
    ),
  },
  {
    id: "words",
    name: "Two words",
    why: "What I studied, as large as it fits.",
    render: () => (
      <Shell {...school} tone="solid" cls="d-degree">
        <GraduationCap strokeWidth={1.6} aria-hidden="true" />
        <h2>
          Econ
          <br />+ policy
        </h2>
        <p>Wisconsin and UVA</p>
      </Shell>
    ),
  },
];

const place = { about: "Location", hue: "green" } as const;
const [norwich, madison, charlottesville] = mapLocations;
const HOME = { "50": norwich, "55": madison, "51": charlottesville } as const;
function useLocalTime() {
  const read = () =>
    new Date().toLocaleTimeString("en-US", {
      timeZone: "America/New_York",
      hour: "numeric",
      minute: "2-digit",
    });
  const [time, setTime] = useState(read);
  useEffect(() => {
    const timer = setInterval(() => setTime(read()), 10_000);
    return () => clearInterval(timer);
  }, []);
  return time;
}
function LocalTime() {
  const [clock, half] = useLocalTime().split(/\s/);
  return (
    <h2>
      {clock}
      <small>{half}</small>
    </h2>
  );
}
const Clock = () => <b>{useLocalTime()}</b>;
export const placesDesigns: Design[] = [
  {
    id: "pin",
    name: "One pin",
    why: "Where I am now, and what time it is there. The map zooms out to where I’ve lived.",
    render: () => (
      <Shell {...place} cls="d-pin">
        <svg
          className="d-cover"
          viewBox="690 170 190 222"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <g className="d-states-zoom">
            {usStates.map((s) => (
              <path
                key={s.id}
                d={s.path}
                data-home={s.id === "51" || undefined}
                data-past={s.id === "50" || s.id === "55" || undefined}
              />
            ))}
          </g>
          {/* Where the three homes are once the map has zoomed out. */}
          <g className="d-route">
            <path d="M860 227 710 259 819 309" pathLength={1} />
            <circle cx="860" cy="227" r="4.5" />
            <circle cx="710" cy="259" r="4.5" />
            <text x="863" y="215" textAnchor="end">
              Vermont
            </text>
            <text x="706" y="280">
              Wisconsin
            </text>
          </g>
          <g className="d-marker-pin">
            <MapPin
              x={-23}
              y={-43}
              width={46}
              height={46}
              fill="currentColor"
              stroke="#fff"
              strokeWidth={1.2}
            />
          </g>
        </svg>
        <h2 className="d-s">
          Charlottesville, Virginia
          <Clock />
        </h2>
      </Shell>
    ),
  },
  {
    id: "stops",
    name: "Three stops",
    why: "Reads like a subway map: start, middle, now.",
    render: () => (
      <Shell {...place} tone="soft" cls="d-stops">
        <ol>
          <li>
            <b>Vermont</b>grew up
          </li>
          <li>
            <b>Wisconsin</b>college
          </li>
          <li>
            <b>Virginia</b>now
          </li>
        </ol>
      </Shell>
    ),
  },
  {
    id: "states",
    name: "Three shapes",
    why: "Three states, the current one filled in.",
    render: () => (
      <Shell {...place} tone="solid" cls="d-states">
        {(["50", "55", "51"] as const).map((id) => {
          const { x, y } = HOME[id];
          const view = {
            "50": [x - 32, y - 47, 48, 66],
            "55": [x - 62, y - 85, 108, 116],
            "51": [x - 108, y - 46, 164, 84],
          }[id];
          return (
            <figure key={id}>
              <svg viewBox={view.join(" ")} aria-hidden="true">
                <path
                  d={usStates.find((s) => s.id === id)!.path}
                  data-now={id === "51" || undefined}
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              <figcaption>
                {{ "50": "Vermont", "55": "Wisconsin", "51": "Virginia" }[id]}
              </figcaption>
            </figure>
          );
        })}
      </Shell>
    ),
  },
  {
    id: "time",
    name: "My time",
    why: "Useful: when to call me.",
    render: () => (
      <Shell {...place} tone="dark" cls="d-time">
        <p>It’s</p>
        <LocalTime />
        <p>in Charlottesville, Virginia</p>
      </Shell>
    ),
  },
];
