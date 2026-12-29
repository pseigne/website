// Direction 3: one picture that changes as you step through the story beside it.
import { useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Actions, Courses, ProjectLink, SongChart, type ChartView } from "./parts";
import {
  CLASS_PROJECTS,
  uva,
  VERSIONS,
  WINDOWS,
  wisconsin,
  type WindowId,
} from "./content";

type Step = { title: string; text: ReactNode; when?: string; picture: ReactNode };

const SONG_STEPS: [ChartView, string, string][] = [
  [
    "all",
    "I timed 21 years of hits",
    "Billboard’s 100 biggest songs of each year, 2004 to 2024. Spotify had lengths for 1,978 of them.",
  ],
  [
    "before",
    "A hit used to run 3:52",
    "That is the average through 2018, the year TikTok launched in the U.S.",
  ],
  [
    "after",
    "Since 2019 it runs 3:17",
    "That is 35 seconds shorter. With this many songs, a gap that size is very unlikely to be chance (t = 17.2).",
  ],
  [
    "trend",
    "About 2.7 seconds lost a year",
    "A straight line through all 21 years. The year alone explains 14% of the difference between songs, so plenty else matters.",
  ],
  [
    "early",
    "But it started before TikTok",
    "Songs lost about 28 seconds between 2004 and 2017. TikTok’s timing fits the drop after that, but it doesn’t prove the cause.",
  ],
];

function stepsFor(id: WindowId): Step[] {
  if (id === "songs")
    return SONG_STEPS.map(([view, title, text]) => ({
      title,
      text,
      picture: <SongChart view={view} />,
    }));
  if (id === "coder")
    return VERSIONS.map((v) => ({
      title: v.title,
      when: v.when,
      text: v.text,
      picture: <img className="w-shot" data-fit={v.fit} src={v.src} alt={v.alt} />,
    }));
  const [cs, econ, math, history] = wisconsin.groups;
  const now = { title: "At UVA now", courses: uva.groups[0].courses };
  return [econ, cs, history, math, now].map(
    (group) => {
      const made = CLASS_PROJECTS.filter(({ course }) =>
        group.courses.includes(course),
      );
      return {
        title: group.title,
        text: (
          <>
            {made.length > 0
              ? "What came out of it:"
              : group === now
                ? "My first semester of the master’s."
                : "The math under the statistics."}
            {made.map(({ project }) => (
              <ProjectLink key={project.slug} slug={project.slug} />
            ))}
          </>
        ),
        picture: (
          <div className="w-classes" data-school={group === now ? "uva" : "uw"}>
            <img
              src={group === now ? "/logos/uva.ico" : "/logos/wisconsin.svg"}
              alt={group === now ? "Virginia" : "Wisconsin"}
            />
            <Courses list={group.courses} codes />
          </div>
        ),
      };
    },
  );
}

export default function Walk({ id }: { id: WindowId }) {
  const [at, setAt] = useState(0);
  const steps = stepsFor(id);
  const go = (to: number) => setAt(Math.max(0, Math.min(steps.length - 1, to)));
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") go(at + 1);
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") go(at - 1);
    else return;
    event.preventDefault();
  };
  return (
    <div className="w-walk" onKeyDown={onKeyDown}>
      <div className="w-stage">{steps[at].picture}</div>
      <div className="w-side">
        <h1 id="window-title" tabIndex={-1}>
          {WINDOWS[id].title}
        </h1>
        <p className="w-about">{WINDOWS[id].about}</p>
        <ol>
          {steps.map((step, i) => (
            <li key={step.title} data-on={i === at || undefined}>
              <button aria-expanded={i === at} onClick={() => setAt(i)}>
                {step.title}
                {step.when && <small>{step.when}</small>}
              </button>
              {i === at && <div className="w-text">{step.text}</div>}
            </li>
          ))}
        </ol>
        <footer>
          <button aria-label="Previous" disabled={at === 0} onClick={() => go(at - 1)}>
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <button
            aria-label="Next"
            disabled={at === steps.length - 1}
            onClick={() => go(at + 1)}
          >
            <ArrowRight size={20} aria-hidden="true" />
          </button>
          <Actions id={id} />
        </footer>
      </div>
    </div>
  );
}
