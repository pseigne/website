// Designs for the statistics tiles. Every number comes from the papers and notebooks.
import { Link } from "react-router-dom";
import {
  Activity,
  Bug,
  ChartLine,
  ChartScatter,
  GraduationCap,
  Grape,
  House,
  Music2,
  Sigma,
  Spline,
  Trees,
  Vote,
} from "lucide-react";
import { Say, Shell, times, vars, type Design } from "../kit";
import { clock, SECONDS } from "../../data/songs";

const songs = {
  to: "/projects/tiktok-song-duration",
  about: "Hit songs since 2004",
  hue: "blue",
} as const;
const line = SECONDS.map((s, i) => `${i * 5} ${254 - s}`).join("L");
/** Bar heights for a drawn sound wave. */
const WAVE = times(
  46,
  (i) => 26 + 66 * Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.37)),
);
export const songDesigns: Design[] = [
  {
    id: "falling",
    name: "Falling line",
    why: "Songs got shorter, and by how much.",
    render: () => (
      <Shell
        {...songs}
        cls="d-falling"
        icon={ChartLine}
        label="Hit songs since 2004"
      >
        <svg
          className="d-cover"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d={`M${line}V100H0Z`} fill="var(--art-1)" fillOpacity=".3" />
          <path
            d={`M${line}`}
            fill="none"
            stroke="var(--art-1)"
            strokeWidth="5"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <Say big="35" unit="seconds">
          shorter after 2018
        </Say>
      </Shell>
    ),
  },
  {
    id: "players",
    name: "Two players",
    why: "Then and now, as two songs you could press play on.",
    render: () => (
      <Shell
        {...songs}
        tone="soft"
        cls="d-players"
        icon={Music2}
        label="The average hit song"
      >
        {[
          [2004, SECONDS[0]],
          [2024, SECONDS[20]],
        ].map(([year, s]) => (
          <div key={year}>
            <b className="d-m">{clock(s)}</b>
            <span>{year}</span>
            <i style={vars({ "--w": `${(s / SECONDS[0]) * 100}%` })} />
          </div>
        ))}
      </Shell>
    ),
  },
  {
    id: "cut",
    name: "Cut short",
    why: "The missing end of the song is the finding.",
    render: () => (
      <Shell {...songs} tone="dark" cls="d-cut">
        <Say big="Hit songs lost their last 49 seconds." size="m">
          4:10 in 2004, 3:21 in 2024
        </Say>
        <div className="d-wave" aria-hidden="true">
          {WAVE.map((h, i) => (
            <i
              key={i}
              data-gone={
                i / WAVE.length > SECONDS[20] / SECONDS[0] || undefined
              }
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </Shell>
    ),
  },
  {
    id: "record",
    name: "Missing slice",
    why: "A fifth of the record is gone.",
    render: () => (
      <Shell {...songs} tone="solid" cls="d-record">
        <Say big="A fifth of every hit is gone." size="m">
          Average length, 2004 to 2024
        </Say>
        <svg viewBox="-100 -100 200 200" aria-hidden="true">
          {[96, 80, 64, 48].map((r) => (
            <circle
              key={r}
              r={r}
              fill={r === 96 ? "#141418" : "none"}
              stroke="#fff"
              strokeOpacity=".22"
              strokeWidth="1.5"
            />
          ))}
          <path d="M0 0V-100A100 100 0 0 1 94.9 -31.5Z" fill="var(--slice)" />
          <path
            d="M0 0V-96A96 96 0 0 1 91.1 -30.2Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeDasharray="6 6"
          />
          <circle r="30" fill="#f2c14e" />
          <circle r="6" fill="#141418" />
        </svg>
      </Shell>
    ),
  },
];

const study = {
  to: "/projects/ncaa-performance-analysis",
  about: "Runner study",
  hue: "green",
} as const;
/** Correlation with yearly improvement, from the notebook. */
const LINKS: [string, number][] = [
  ["Winter", 0.0239],
  ["Fall", 0.0214],
  ["Spring", 0.0144],
  ["Altitude", 0.0058],
  ["School", 0.0074],
  ["Top 10%", -0.0126],
];
export const studyDesigns: Design[] = [
  {
    id: "zero",
    name: "Stuck at zero",
    why: "The strongest link is almost nothing.",
    render: () => (
      <Shell
        {...study}
        cls="d-zero"
        icon={Activity}
        label="What makes runners improve?"
      >
        <Say big="0.02" pill="Not the weather">
          strongest of six links, where 1 is perfect
        </Say>
        <div className="d-scale" aria-hidden="true">
          {times(21, (i) => (
            <i key={i} data-on={i === 10 || undefined} />
          ))}
        </div>
      </Shell>
    ),
  },
  {
    id: "struck",
    name: "Crossed out",
    why: "Three guesses, all wrong.",
    render: () => (
      <Shell {...study} tone="solid" cls="d-struck">
        <p>What makes a runner faster?</p>
        <h2 className="d-l">
          <s>Weather</s>
          <s>Altitude</s>
          <s>School</s>
        </h2>
      </Shell>
    ),
  },
  {
    id: "dials",
    name: "Six dials",
    why: "Every needle sits in the middle.",
    render: () => (
      <Shell {...study} tone="soft" cls="d-dials">
        <h2 className="d-m">Six guesses. No needle moved.</h2>
        <div>
          {LINKS.map(([name, r]) => (
            <figure key={name}>
              <svg viewBox="0 0 100 58" aria-hidden="true">
                <path
                  d="M10 52A40 40 0 0 1 90 52"
                  fill="none"
                  stroke="var(--art-1)"
                  strokeOpacity=".25"
                  strokeWidth="13"
                />
                <path
                  d="M50 52V14"
                  stroke="var(--art-1)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  transform={`rotate(${r * 90} 50 52)`}
                />
                <circle cx="50" cy="52" r="6" fill="var(--art-1)" />
              </svg>
              <figcaption>{name}</figcaption>
            </figure>
          ))}
        </div>
      </Shell>
    ),
  },
  {
    id: "lanes",
    name: "Year by year",
    why: "Runners do improve; the study asked why.",
    render: () => (
      <Shell
        {...study}
        tone="dark"
        cls="d-lanes"
        icon={Activity}
        label="Median college 5k runner"
      >
        <Say big="7.6" unit="sec faster a year">
          Weather and altitude don’t explain it.
        </Say>
        <div aria-hidden="true">
          {times(4, (i) => (
            <i key={i} style={vars({ "--w": `${96 - i * 11}%` })} />
          ))}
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
export const ballotDesigns: Design[] = [
  {
    id: "quadrants",
    name: "Four plans",
    why: "Find a county’s square, read its plan.",
    render: () => (
      <Shell {...ballot} tone="soft" cls="d-quadrants">
        <div>
          <span>
            <small>They vote</small>Ask for money
          </span>
          <span>
            <small>They vote and give</small>Give a voice
          </span>
          <span>
            <small>They do neither</small>Win trust
          </span>
          <span>
            <small>They give</small>Get them to vote
          </span>
        </div>
        <b className="d-pill">3,097 counties</b>
      </Shell>
    ),
  },
  {
    id: "drivers",
    name: "Two parties",
    why: "What drives small donors on each side.",
    render: () => (
      <Shell {...ballot} tone="soft" cls="d-drivers">
        <p>What predicts small donations?</p>
        <div data-side="d">
          <GraduationCap strokeWidth={1.8} aria-hidden="true" />
          <h2 className="d-m">Education</h2>
          <span>Democrats</span>
        </div>
        <div data-side="r">
          <House strokeWidth={1.8} aria-hidden="true" />
          <h2 className="d-m">Owning a home</h2>
          <span>Republicans</span>
        </div>
      </Shell>
    ),
  },
  {
    id: "double",
    name: "Twice as much",
    why: "Education beats income, two to one.",
    render: () => (
      <Shell
        {...ballot}
        cls="d-double"
        icon={Vote}
        label="Who gives to campaigns?"
      >
        <h2 className="d-m">
          Education matters nearly twice as much as income.
        </h2>
        <div>
          <i style={vars({ "--w": "100%" })}>Education</i>
          <i style={vars({ "--w": "53%" })}>Income</i>
        </div>
      </Shell>
    ),
  },
  {
    id: "counties",
    name: "Every county",
    why: "One dot for each county in the study.",
    render: () => (
      <Shell {...ballot} tone="dark" cls="d-counties">
        <svg
          className="d-cover"
          viewBox="0 0 740 420"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <path
            d={times(
              3097,
              (i) => `M${5 + (i % 74) * 10} ${5 + Math.floor(i / 74) * 10}h0`,
            ).join("")}
            stroke="var(--art-1)"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </svg>
        <div className="d-plate">
          <Say big="3,097">counties, one plan each</Say>
        </div>
      </Shell>
    ),
  },
];

const methods = { about: "Methods I’ve used", hue: "teal" } as const;
export const methodDesigns: Design[] = [
  {
    id: "shapes",
    name: "Picture each one",
    why: "Point at one to see the project it’s from, and press to open it.",
    render: () => (
      <Shell {...methods} tone="soft" cls="d-shapes">
        {(
          [
            [Spline, "Regression", "Song length", "tiktok-song-duration"],
            [
              Trees,
              "Random forest",
              "Small donors",
              "resource-allocation-model",
            ],
            [Grape, "Clustering", "County types", "resource-allocation-model"],
            [
              ChartScatter,
              "Correlation",
              "Runner study",
              "ncaa-performance-analysis",
            ],
            [Bug, "Web scraping", "NCAA tracker", "tfrrs-monitor"],
            [Sigma, "t-tests", "Song length", "tiktok-song-duration"],
          ] as const
        ).map(([Icon, name, used, slug]) => (
          <Link
            key={name}
            to={`/projects/${slug}`}
            state={{ fromPortfolio: true }}
          >
            <Icon strokeWidth={1.7} aria-hidden="true" />
            <b>{name}</b>
            <span>{used}</span>
          </Link>
        ))}
      </Shell>
    ),
  },
  {
    id: "questions",
    name: "Question, answer",
    why: "What a method is for, without knowing its name.",
    render: () => (
      <Shell {...methods} cls="d-questions">
        {[
          ["Who donates?", "Random forest"],
          ["Are songs shorter?", "t-test"],
          ["Which counties are alike?", "Clustering"],
        ].map(([q, a]) => (
          <div key={q}>
            <h2 className="d-s">{q}</h2>
            <span className="d-pill">{a}</span>
          </div>
        ))}
      </Shell>
    ),
  },
  {
    id: "tools",
    name: "Tools, large",
    why: "The tools a hiring manager scans for.",
    render: () => (
      <Shell
        {...methods}
        tone="dark"
        cls="d-words"
        icon={Sigma}
        label="I find answers with"
      >
        <h2 className="d-l">
          <b>Python</b> <span>Stata</span> <b>R</b> <span>SQL</span>{" "}
          <b>ArcGIS</b>
        </h2>
      </Shell>
    ),
  },
  {
    id: "forest",
    name: "One forest",
    why: "One method, drawn big.",
    render: () => (
      <Shell {...methods} tone="solid" cls="d-forest">
        <Say big="Random forests, regression, clustering." size="m">
          Python, R and Stata
        </Say>
        <svg
          viewBox="0 0 466 110"
          preserveAspectRatio="xMidYMax slice"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {[60, 175, 290, 405].map((x, i) => (
            <g key={x} opacity={i === 1 ? 1 : 0.4}>
              <path
                d={`M${x} 24 ${x - 28} 58M${x} 24 ${x + 28} 58M${x - 28} 58 ${x - 42} 92M${x - 28} 58 ${x - 14} 92M${x + 28} 58 ${x + 14} 92M${x + 28} 58 ${x + 42} 92`}
              />
              {[
                [0, 24],
                [-28, 58],
                [28, 58],
                [-42, 92],
                [-14, 92],
                [14, 92],
                [42, 92],
              ].map(([dx, y]) => (
                <circle
                  key={dx}
                  cx={x + dx}
                  cy={y}
                  r="8"
                  fill="currentColor"
                  stroke="none"
                />
              ))}
            </g>
          ))}
        </svg>
      </Shell>
    ),
  },
];
