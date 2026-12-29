import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { clock, SECONDS } from "../data/songs";
import { useScrub } from "../library/live";
import { vars } from "../library/kit";
import { SHORT_NAMES, WINDOWS, type WindowId } from "./content";
import type { Course } from "../data/coursework";

/** The paper's two group averages, in seconds. 2018 belongs to the first group. */
export const BEFORE = 232.3;
export const AFTER = 197.5;
const TOP = 270;
const LAST_BEFORE = 14;
const share = (s: number) => `${(s / TOP) * 100}%`;
/** The paper's regression: 5705.69 - 2.72 * year. */
const fitted = (i: number) => 5705.69 - 2.72 * (2004 + i);

export type ChartView = "all" | "before" | "after" | "trend" | "early";
const LIT: Record<ChartView, (i: number) => boolean> = {
  all: () => true,
  before: (i) => i <= LAST_BEFORE,
  after: (i) => i > LAST_BEFORE,
  trend: () => false,
  early: (i) => i < LAST_BEFORE,
};
/** Average hit length per year. Bars start at zero, so their heights compare fairly. */
export function SongChart({ view = "all" }: { view?: ChartView }) {
  const [at, scrub] = useScrub(SECONDS.length);
  const line = (y0: number, y1: number, x0 = 0.5, x1 = 20.5) => (
    <svg viewBox="0 0 21 270" preserveAspectRatio="none" aria-hidden="true">
      <path
        d={`M${x0} ${TOP - y0}L${x1} ${TOP - y1}`}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
  return (
    <div
      className="w-chart"
      data-view={view}
      role="img"
      aria-label="Average length of a hit song each year. It falls from 4:10 in 2004 to 3:43 in 2017, then to between 3:14 and 3:21 from 2019 on."
      {...scrub}
    >
      <div className="w-axis" aria-hidden="true">
        {[60, 120, 180, 240].map((s) => (
          <span key={s} style={{ bottom: share(s) }}>
            {clock(s)}
          </span>
        ))}
      </div>
      <div className="w-bars" data-scrub>
        {SECONDS.map((s, i) => (
          <i
            key={i}
            style={{ height: share(s) }}
            data-after={i > LAST_BEFORE || undefined}
            data-dim={!LIT[view](i) || undefined}
            data-at={at === i || undefined}
          />
        ))}
        {(view === "before" || view === "after") && (
          <b className="w-avg" style={vars({ "--y": share(BEFORE) })}>
            <em>3:52 before</em>
          </b>
        )}
        {view === "after" && (
          <b
            className="w-avg"
            data-after
            style={vars({ "--y": share(AFTER) })}
          >
            <em>3:17 since</em>
          </b>
        )}
        {view === "trend" && line(fitted(0), fitted(20))}
        {view === "early" && line(SECONDS[0], SECONDS[13], 0.5, 13.5)}
        {view !== "trend" && (
          <span className="w-tiktok">
            <em>TikTok, 2018</em>
          </span>
        )}
        {at !== null && (
          <output style={vars({ "--x": (at + 0.5) / 21, "--y": share(SECONDS[at]) })}>
            {clock(SECONDS[at])} <small>in {2004 + at}</small>
          </output>
        )}
      </div>
      <div className="w-years" aria-hidden="true">
        {[0, 5, 10, 14, 20].map((i) => (
          <span key={i} style={{ left: `${((i + 0.5) / 21) * 100}%` }}>
            {2004 + i}
          </span>
        ))}
      </div>
    </div>
  );
}

const CARDS = Array.from(
  { length: 17 },
  (_, i) => `/images/coder-cards/${String(i + 1).padStart(2, "0")}.webp`,
);
/** Moving across the card flips through all 17 looks. */
export function CardFlip() {
  const [at, scrub] = useScrub(CARDS.length);
  const [kept, setKept] = useState(0);
  if (at !== null && at !== kept) setKept(at);
  return (
    <div className="w-flip" data-scrub {...scrub}>
      {CARDS.map((src, i) => (
        <img
          key={src}
          src={src}
          alt={i === 0 ? "A Coder Card for pseigne" : ""}
          data-on={i === kept || undefined}
          draggable={false}
        />
      ))}
    </div>
  );
}

export const Actions = ({ id }: { id: WindowId }) => (
  <>
    {WINDOWS[id].actions.map(({ label, url }) => (
      <a
        key={url}
        className="w-action"
        href={url}
        target="_blank"
        rel="noreferrer"
      >
        {label} <ArrowUpRight size={18} aria-hidden="true" />
      </a>
    ))}
  </>
);

export const ProjectLink = ({ slug }: { slug: string }) => (
  <Link className="w-project" to={`/projects/${slug}`} state={{ fromPortfolio: true }}>
    {SHORT_NAMES[slug]} <ArrowUpRight size={17} aria-hidden="true" />
  </Link>
);

export const Courses = ({ list, codes }: { list: Course[]; codes?: boolean }) => (
  <ul className="w-courses">
    {list.map((course) => (
      <li key={course.code + course.title}>
        {course.title}
        {codes && <small>{course.code}</small>}
      </li>
    ))}
  </ul>
);
