// Tiles for the two things I want to be hired for: frontend design and statistics.
import { useState, type PointerEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ChartLine,
  Minus,
  Palette,
  PenTool,
  Plus,
  Ruler,
  Sigma,
  Timer,
  Vote,
} from "lucide-react";
import DetailIndicator from "./DetailIndicator";

const state = { fromPortfolio: true };
const icon = { size: 20, strokeWidth: 1.7, "aria-hidden": true } as const;

function Project({
  kind,
  to,
  name,
  mark,
  children,
}: {
  kind: string;
  to: string;
  name: string;
  mark: ReactNode;
  children: ReactNode;
}) {
  return (
    <Link
      className={`tile project-tile studio-tile ${kind}-tile`}
      to={`/projects/${to}`}
      state={state}
      aria-label={`Explore ${name}`}
    >
      <div className="tile-heading">
        <span className="tile-identity">
          {mark}
          {name}
        </span>
        <DetailIndicator />
      </div>
      {children}
    </Link>
  );
}
const Caption = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <div className="project-caption">
    <h2>{title}</h2>
    <p>{children}</p>
  </div>
);

// Yearly averages read off figure 3.3 in the paper.
const SECONDS = [
  250.4, 239.6, 236.5, 246, 236.3, 239, 231.2, 234.2, 225, 231.2, 235.2, 222,
  223.4, 222.9, 211, 194.5, 197.2, 195.3, 201.1, 194.8, 201.2,
];
const sx = (i: number) => (i / 20) * 100;
const sy = (s: number) => ((256 - s) / 90) * 100;
const clock = (s: number) =>
  `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}`;
export function Songs() {
  const [at, setAt] = useState<number | null>(null);
  const line = SECONDS.map((s, i) => `${sx(i)} ${sy(s)}`).join("L");
  const i = at ?? 20;
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    setAt(
      Math.max(
        0,
        Math.min(20, Math.round(((event.clientX - box.left) / box.width) * 20)),
      ),
    );
  };
  return (
    <Project
      kind="songs"
      to="tiktok-song-duration"
      name="Hit songs since 2004"
      mark={<ChartLine {...icon} />}
    >
      <Caption title="Hits got 35 seconds shorter.">
        t-test on 1,978 songs
      </Caption>
      <div
        className="songs-art"
        onPointerMove={move}
        onPointerLeave={() => setAt(null)}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          role="img"
          aria-label="Average length of a hit song fell from 250 seconds in 2004 to about 200 in 2024"
        >
          <path d={`M${line}V100H0Z`} fill="var(--art-1)" fillOpacity=".2" />
          <path
            d={`M${line}`}
            fill="none"
            stroke="var(--art-1)"
            strokeWidth="3"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <i
          className="songs-dot"
          style={{ left: `${sx(i)}%`, top: `${sy(SECONDS[i])}%` }}
        />
        <b
          className="songs-label"
          data-end={i > 16 || undefined}
          style={{ left: `${sx(i)}%`, top: `${sy(SECONDS[i])}%` }}
        >
          {clock(SECONDS[i])}
          <small>{2004 + i}</small>
        </b>
      </div>
    </Project>
  );
}

const FACTORS: [string, number][] = [
  ["Winter temperature", 0.0239],
  ["Fall temperature", 0.0214],
  ["Spring temperature", 0.0144],
  ["Altitude", 0.0058],
  ["Acceptance rate", 0.0074],
  ["Top 10% students", -0.0126],
];
export const Study = () => (
  <Project
    kind="study"
    to="ncaa-performance-analysis"
    name="College runners"
    mark={<Activity {...icon} />}
  >
    <Caption title="What makes a runner improve? Not the weather.">
      7,105 records, 151 schools
    </Caption>
    <div
      className="study-art"
      role="img"
      aria-label="Six factors, each with a correlation to yearly improvement within 0.03 of zero"
    >
      {FACTORS.map(([name, r]) => (
        <div key={name}>
          <span>{name}</span>
          <em>
            <i style={{ left: `${50 + r * 50}%` }} />
          </em>
        </div>
      ))}
      <footer>
        <span />
        <em>
          <small>−1</small>
          <small>
            <b>0</b>
            <u>no link</u>
          </small>
          <small>+1</small>
        </em>
      </footer>
    </div>
  </Project>
);

export const Ballot = () => (
  <Project
    kind="ballot"
    to="resource-allocation-model"
    name="Beyond the Ballot Box"
    mark={<Vote {...icon} />}
  >
    <Caption title="Four kinds of county, four campaign plans.">
      k-means on 3,097 counties
    </Caption>
    <div
      className="ballot-art"
      role="img"
      aria-label="Counties sorted by turnout and donations, with a strategy for each of the four groups"
    >
      <div className="ballot-grid">
        <span>Ask for money</span>
        <span>Give a voice</span>
        <span>Win trust</span>
        <span>Get them to vote</span>
      </div>
      <small className="axis-y">Turnout →</small>
      <small className="axis-x">Donations →</small>
    </div>
  </Project>
);

const METHODS: [string, string, string][] = [
  ["Random forest", "Small donors", "resource-allocation-model"],
  ["Regression", "Song length", "tiktok-song-duration"],
  ["Clustering", "County types", "resource-allocation-model"],
  ["Correlation", "Runners", "ncaa-performance-analysis"],
  ["Web scraping", "NCAA tracker", "tfrrs-monitor"],
];
export const Methods = () => (
  <section className="tile studio-tile methods-tile">
    <h2 className="tile-identity">
      <Sigma {...icon} />
      Methods I’ve used
    </h2>
    <ul>
      {METHODS.map(([method, where, slug]) => (
        <li key={method}>
          <Link to={`/projects/${slug}`} state={state}>
            <strong>{method}</strong>
            <span>{where}</span>
          </Link>
        </li>
      ))}
    </ul>
    <p>Python, Pandas, scikit-learn, Stata, R, SQL, ArcGIS Pro</p>
  </section>
);

export const Tracker = () => (
  <Project
    kind="tracker"
    to="tfrrs-monitor"
    name="NCAA tracker"
    mark={<Timer {...icon} />}
  >
    <Caption title="Who’s in, who’s out, every night.">
      Python scraper and React
    </Caption>
    <div className="inset-art">
      <img
        src="/images/tfrrs.webp"
        alt="The tracker showing 3:53.90 as the men’s mile cutoff"
        draggable={false}
      />
    </div>
  </Project>
);

const STEPS = [
  ["July", "Sketch", "/projects/coder-cards/wireframe-v0.1-sketch.webp"],
  ["August", "Version 0.2", "/projects/coder-cards/v0.2-aug13.webp"],
  ["September", "Launched", "/projects/coder-cards/final-sep13.webp"],
];
export const Process = () => (
  <Project
    kind="process"
    to="coder-cards"
    name="From sketch to launch"
    mark={<PenTool {...icon} />}
  >
    <div className="process-art">
      {STEPS.map(([month, what, src]) => (
        <figure key={month}>
          <div>
            <img src={src} alt="" draggable={false} />
          </div>
          <figcaption>
            <strong>{what}</strong> {month}
          </figcaption>
        </figure>
      ))}
    </div>
  </Project>
);

export const Redesign = () => (
  <Project
    kind="redesign"
    to="neon-ai"
    name="Neon.ai, before and after"
    mark={<img src="/logos/neon.png" alt="" width="24" height="24" />}
  >
    <div className="redesign-art">
      <figure>
        <img
          src="/projects/neon-ai/june-2026-hero.webp"
          alt="Neon.ai before the redesign"
          draggable={false}
        />
        <figcaption>June</figcaption>
      </figure>
      <figure>
        <img
          src="/projects/neon-ai/redesign-oct-2026.webp"
          alt="Neon.ai after the redesign"
          draggable={false}
        />
        <figcaption>October</figcaption>
      </figure>
    </div>
  </Project>
);

const COLORS = [
  ["Page", "#0b0b10"],
  ["Actions", "#6d3fd6"],
  ["Data", "#35c3d6"],
  ["Caught", "#e5484d"],
];
export const System = () => (
  <Project
    kind="system"
    to="neon-ai"
    name="Design rules"
    mark={<Palette {...icon} />}
  >
    <Caption title="Four colors, one job each.">
      AA contrast, 44px targets, phone first
    </Caption>
    <div className="system-art">
      {COLORS.map(([name, color]) => (
        <span key={name} style={{ background: color }}>
          {name}
        </span>
      ))}
    </div>
  </Project>
);

export function Paces() {
  const [goal, setGoal] = useState(260);
  const lap = (goal / 1609.344) * 400;
  const time = (s: number) =>
    `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;
  return (
    <section className="tile studio-tile paces-tile">
      <h2 className="tile-identity">
        <Ruler {...icon} />
        Mile splits
      </h2>
      <div className="paces-goal">
        <button
          aria-label="One second faster"
          onClick={() => setGoal((g) => Math.max(220, g - 1))}
        >
          <Minus size={20} />
        </button>
        <output>{clock(goal)}</output>
        <button
          aria-label="One second slower"
          onClick={() => setGoal((g) => Math.min(900, g + 1))}
        >
          <Plus size={20} />
        </button>
      </div>
      <ol>
        {[1, 2, 3, 4].map((n) => (
          <li key={n}>
            <small>{n * 400}m</small>
            <strong>{time(lap * n)}</strong>
          </li>
        ))}
      </ol>
      <Link to="/projects/running-utilities" state={state}>
        Open the full calculator →
      </Link>
    </section>
  );
}
