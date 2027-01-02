/* eslint-disable react-refresh/only-export-components */
// Designs for the tiles that send people somewhere, and the split calculator.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Minus,
  Plus,
} from "lucide-react";
import { EnvelopeArtwork } from "../../components/TileDrawings";
import { GitHubMark } from "../../components/TileArtwork";
import { LinkedInMark, XMark } from "../../components/SocialsTile";
import { emailAddress, linkedinUrl, mailtoUrl } from "../../data/links";
import { projects } from "../../data/projects";
import { tools } from "../../data/tools";
import { clock } from "../../data/songs";
import { Shell, times, type Design } from "../kit";

const state = { fromPortfolio: true };
const contact = { about: "Contact", hue: "yellow" } as const;
function CopyEmail() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <button
      data-copied={copied || undefined}
      onClick={() =>
        navigator.clipboard.writeText(emailAddress).then(
          () => setCopied(true),
          () => location.assign(mailtoUrl),
        )
      }
    >
      {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      <span className="d-m" aria-live="polite">
        {copied ? "Copied" : "Copy my email"}
      </span>
    </button>
  );
}
const Linked = () => (
  <a className="d-side" href={linkedinUrl} target="_blank" rel="noreferrer">
    LinkedIn
    <ArrowUpRight size={16} aria-hidden="true" />
    <span className="sr-only"> (opens in a new tab)</span>
  </a>
);
export const contactDesigns: Design[] = [
  {
    id: "button",
    name: "One big button",
    why: "The whole tile is the button.",
    render: () => (
      <Shell {...contact} hue="blue" tone="solid" cls="d-button">
        <a href={mailtoUrl}>
          <h2 className="d-l">Email me</h2>
          <ArrowRight strokeWidth={2.6} aria-hidden="true" />
        </a>
        <Linked />
      </Shell>
    ),
  },
  {
    id: "letter",
    name: "Big envelope",
    why: "You know it’s mail before you read it.",
    render: () => (
      <Shell {...contact} cls="d-letter">
        <a href={mailtoUrl}>
          <h2 className="d-m">Write to me</h2>
          <EnvelopeArtwork />
        </a>
      </Shell>
    ),
  },
  {
    id: "chat",
    name: "Text me back",
    why: "As easy as answering a text.",
    render: () => (
      <Shell {...contact} tone="soft" cls="d-chat">
        <h2>
          <span>Hey, I’m Pierce.</span>
          <span>What are you working on?</span>
        </h2>
        <a href={mailtoUrl}>
          Reply
          <ArrowRight size={18} aria-hidden="true" />
        </a>
      </Shell>
    ),
  },
  {
    id: "copy",
    name: "Copy my email",
    why: "One press, no mail app opening.",
    render: () => (
      <Shell {...contact} tone="dark" cls="d-copy">
        <CopyEmail />
      </Shell>
    ),
  },
];

const about = { about: "Tools I use", hue: "blue" } as const;
const Mark = ({ id, named }: { id: string; named?: boolean }) => {
  const tool = tools.find((t) => t.id === id)!;
  return (
    <Link
      to={`/languages/${tool.name.toLowerCase()}`}
      state={state}
      aria-label={`Explore ${tool.name} projects`}
      style={{ "--brand": tool.color } as React.CSSProperties}
    >
      <svg
        viewBox={`0 0 ${tool.box ?? 24} ${tool.box ?? 24}`}
        aria-hidden="true"
      >
        <path d={tool.d} />
      </svg>
      {named && <span>{tool.name}</span>}
    </Link>
  );
};
export const toolDesigns: Design[] = [
  {
    id: "apps",
    name: "App icons",
    why: "Six logos, large, on their own colors.",
    render: () => (
      <Shell {...about} tone="soft" cls="d-apps">
        {tools.map((t) => (
          <Mark key={t.id} id={t.id} named />
        ))}
      </Shell>
    ),
  },
  {
    id: "top",
    name: "Top three",
    why: "The three I use most, named.",
    render: () => (
      <Shell {...about} tone="dark" cls="d-top">
        {["react", "javascript", "python"].map((id) => (
          <Mark key={id} id={id} named />
        ))}
      </Shell>
    ),
  },
  {
    id: "jobs",
    name: "Two jobs",
    why: "What I build with, what I analyze with.",
    render: () => (
      <Shell {...about} cls="d-jobs">
        <div>
          <h2 className="d-s">Build</h2>
          {["react", "javascript", "html", "css"].map((id) => (
            <Mark key={id} id={id} />
          ))}
        </div>
        <div>
          <h2 className="d-s">Analyze</h2>
          <Mark id="python" />
          <b>R</b>
          <b>SQL</b>
        </div>
      </Shell>
    ),
  },
  {
    id: "names",
    name: "Just the names",
    why: "Type alone, easy to scan for a keyword.",
    render: () => (
      <Shell {...about} tone="solid" cls="d-names">
        <h2>React, Python, JavaScript, Java, HTML, CSS</h2>
      </Shell>
    ),
  },
];

const resume = { to: "/resume", about: "Résumé", hue: "red" } as const;
export const resumeDesigns: Design[] = [
  {
    id: "grab",
    name: "Grab it",
    why: "One word and an arrow.",
    render: () => (
      <Shell {...resume} tone="solid" cls="d-grab">
        <img src="/images/resume-page.webp" alt="" draggable={false} />
        <h2 className="d-l">Résumé</h2>
        <ArrowDownToLine strokeWidth={2.4} aria-hidden="true" />
      </Shell>
    ),
  },
  {
    id: "page",
    name: "A real page",
    why: "It looks like a résumé.",
    render: () => (
      <Shell {...resume} cls="d-page">
        <h2 className="d-m">Résumé</h2>
        <div aria-hidden="true">
          <b>Pierce Seigne</b>
          {times(6, (i) => (
            <i key={i} />
          ))}
        </div>
      </Shell>
    ),
  },
  {
    id: "now",
    name: "What I do now",
    why: "The first line of the résumé, right here.",
    render: () => (
      <Shell {...resume} tone="soft" cls="d-now">
        <h2 className="d-m">Associate Engineer</h2>
        <p>
          <img src="/logos/neon.png" alt="" />
          Neon.ai
        </p>
        <b>
          Résumé
          <ArrowRight size={16} aria-hidden="true" />
        </b>
      </Shell>
    ),
  },
  {
    id: "one",
    name: "One page",
    why: "It promises to be short.",
    render: () => (
      <Shell {...resume} tone="dark" cls="d-one">
        <h2>1</h2>
        <p>page. That’s the whole résumé.</p>
      </Shell>
    ),
  },
];

const social = { about: "Social profiles", hue: "purple" } as const;
const PROFILES = [
  {
    id: "github",
    name: "GitHub",
    handle: "pseigne",
    href: "https://github.com/pseigne",
    mark: <GitHubMark />,
    face: "/images/github-avatar.png",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    handle: "Pierce Seigne",
    href: linkedinUrl,
    mark: <LinkedInMark />,
    face: "/images/linkedin-avatar.jpg",
  },
  {
    id: "x",
    name: "X",
    handle: "KingSeigne",
    href: "https://x.com/KingSeigne",
    mark: <XMark />,
    face: "/images/x-avatar.jpg",
  },
];
const Profiles = ({
  show,
}: {
  show: (p: (typeof PROFILES)[number]) => React.ReactNode;
}) =>
  PROFILES.map((p) => (
    <a
      key={p.id}
      data-id={p.id}
      href={p.href}
      target="_blank"
      rel="noreferrer"
      aria-label={`${p.name} (opens in a new tab)`}
    >
      {show(p)}
    </a>
  ));
export const socialDesigns: Design[] = [
  {
    id: "columns",
    name: "Three doors",
    why: "Three big targets, one logo each.",
    render: () => (
      <Shell {...social} tone="dark" cls="d-columns">
        <Profiles
          show={(p) => (
            <>
              <img src={p.face} alt="" draggable={false} />
              {p.mark}
            </>
          )}
        />
      </Shell>
    ),
  },
  {
    id: "first",
    name: "LinkedIn first",
    why: "Recruiters want LinkedIn, so it gets half.",
    render: () => (
      <Shell {...social} tone="soft" cls="d-first">
        <Profiles show={(p) => p.mark} />
      </Shell>
    ),
  },
  {
    id: "faces",
    name: "Faces",
    why: "Each profile’s own picture.",
    render: () => (
      <Shell {...social} cls="d-faces">
        <Profiles
          show={(p) => (
            <>
              <img src={p.face} alt="" draggable={false} />
              <span>{p.mark}</span>
            </>
          )}
        />
      </Shell>
    ),
  },
  {
    id: "handles",
    name: "Handles",
    why: "Names you can search for later.",
    render: () => (
      <Shell {...social} tone="soft" cls="d-handles">
        <Profiles
          show={(p) => (
            <>
              {p.mark}
              {p.handle}
              <ArrowUpRight size={16} aria-hidden="true" />
            </>
          )}
        />
      </Shell>
    ),
  },
];

const all = { to: "/projects", about: "all projects", hue: "indigo" } as const;
const count = (category: string) =>
  projects.filter((p) => p.category === category).length;
const KINDS = [
  ["web", "Websites and apps", count("web")],
  ["data", "Data", count("data")],
  ["writing", "Writing", count("writing")],
] as const;
const PEEK: [string, string][] = [
  ["Time Progress", "/images/time.webp"],
  ["Running tools", "/images/running.webp"],
  ["Syllabus Analyzer", "/images/syllabus.webp"],
  ["Coder Cards", "/images/coder-card.webp"],
];
export const projectDesigns: Design[] = [
  {
    id: "count",
    name: "How many",
    why: "How much there is to look through.",
    render: () => (
      <Shell {...all} tone="solid" cls="d-count">
        <h2>{projects.length}</h2>
        <p>projects to look through</p>
      </Shell>
    ),
  },
  {
    id: "folder",
    name: "App folder",
    why: "A phone folder: tap to see what’s inside.",
    render: () => (
      <Shell {...all} cls="d-folder">
        <div aria-hidden="true">
          {[
            "/logos/coder.svg",
            "/logos/neon.png",
            "/images/tfrrs.webp",
            "/images/syllabus.webp",
            "/images/running.webp",
            "/images/time.webp",
          ].map((src) => (
            <img key={src} src={src} alt="" draggable={false} />
          ))}
        </div>
        <h2 className="d-s">All projects</h2>
      </Shell>
    ),
  },
  {
    id: "kinds",
    name: "Three kinds",
    why: "What I make, sized by how much.",
    render: () => (
      <Shell {...all} tone="soft" cls="d-kinds">
        {KINDS.map(([id, name, n]) => (
          <div key={id} data-kind={id} style={{ flexGrow: n + 1.6 }}>
            <b>{n}</b>
            {name}
          </div>
        ))}
      </Shell>
    ),
  },
  {
    id: "deck",
    name: "Stack of work",
    why: "Real screens, waiting to be opened.",
    render: () => (
      <Shell {...all} tone="dark" cls="d-deck">
        <h2 className="d-m">More work</h2>
        <div aria-hidden="true">
          {PEEK.map(([name, src]) => (
            <img key={name} src={src} alt="" draggable={false} />
          ))}
        </div>
      </Shell>
    ),
  },
];

const pace = { about: "Mile splits", hue: "yellow" } as const;
function usePace() {
  const [goal, setGoal] = useState(260);
  const lap = (goal / 1609.344) * 400;
  const split = (n: number) =>
    `${Math.floor((lap * n) / 60)}:${((lap * n) % 60).toFixed(1).padStart(4, "0")}`;
  return { goal, setGoal, lap, split };
}
const Step = ({
  by,
  goal,
  setGoal,
}: {
  by: 1 | -1;
  goal: number;
  setGoal: (goal: number) => void;
}) => (
  <button
    className="d-step"
    aria-label={by < 0 ? "One second faster" : "One second slower"}
    onClick={() => setGoal(Math.max(220, Math.min(900, goal + by)))}
  >
    {by < 0 ? <Minus aria-hidden="true" /> : <Plus aria-hidden="true" />}
  </button>
);
function Oval() {
  const p = usePace();
  return (
    <Shell {...pace} hue="red" tone="solid" cls="d-oval">
      <svg viewBox="0 0 440 240" fill="none" aria-hidden="true">
        {[0, 13, 26].map((d) => (
          <rect
            key={d}
            x={12 + d}
            y={12 + d}
            width={416 - 2 * d}
            height={216 - 2 * d}
            rx={108 - d}
            stroke="currentColor"
            strokeOpacity={d === 13 ? 1 : 0.35}
            strokeWidth={d === 13 ? 7 : 2.5}
          />
        ))}
      </svg>
      <div>
        <Step by={-1} {...p} />
        <output className="d-l">{clock(p.goal)}</output>
        <Step by={1} {...p} />
      </div>
      <h2 className="d-s">mile = {p.lap.toFixed(1)} a lap</h2>
    </Shell>
  );
}
function Laps() {
  const p = usePace();
  return (
    <Shell {...pace} cls="d-laps">
      <div>
        <h2 className="d-m">{clock(p.goal)} mile</h2>
        <Step by={-1} {...p} />
        <Step by={1} {...p} />
      </div>
      <ol>
        {times(4, (i) => (
          <li key={i}>
            <small>Lap {i + 1}</small>
            <b>{p.split(i + 1)}</b>
          </li>
        ))}
      </ol>
    </Shell>
  );
}
function Slider() {
  const p = usePace();
  return (
    <Shell {...pace} tone="soft" cls="d-slider">
      <h2>
        {p.lap.toFixed(1)}
        <small> seconds a lap</small>
      </h2>
      <p>for a {clock(p.goal)} mile</p>
      <input
        type="range"
        min={225}
        max={600}
        value={Math.min(600, p.goal)}
        aria-label="Mile time"
        aria-valuetext={clock(p.goal)}
        onChange={(event) => p.setGoal(Number(event.target.value))}
      />
      <footer>
        <span>3:45</span>
        <span>10:00</span>
      </footer>
    </Shell>
  );
}
function Watch() {
  const p = usePace();
  return (
    <Shell {...pace} tone="dark" cls="d-watch">
      <Step by={-1} {...p} />
      <div>
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <circle
            cx="100"
            cy="100"
            r="88"
            pathLength="4"
            fill="none"
            stroke="var(--art-1)"
            strokeWidth="13"
            strokeDasharray=".9 .1"
            transform="rotate(-88 100 100)"
          />
        </svg>
        <h2 className="d-l">{clock(p.goal)}</h2>
        <span>{p.lap.toFixed(1)} a lap</span>
      </div>
      <Step by={1} {...p} />
    </Shell>
  );
}
export const paceDesigns: Design[] = [
  {
    id: "oval",
    name: "On the track",
    why: "A track, a goal, and one lap time.",
    render: () => <Oval />,
  },
  {
    id: "laps",
    name: "Four laps",
    why: "What the clock should say each lap.",
    render: () => <Laps />,
  },
  {
    id: "slider",
    name: "Slide it",
    why: "Drag it and the answer changes.",
    render: () => <Slider />,
  },
  {
    id: "watch",
    name: "Stopwatch",
    why: "Four laps make the circle.",
    render: () => <Watch />,
  },
];
