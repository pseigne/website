// Each window's story as steps: a title, a sentence or two, and a picture.
import type { ReactNode } from "react";
import { Courses, ProjectLink, SongChart, type ChartView } from "./parts";
import {
  CLASS_PROJECTS,
  DIRECTION_BOARDS,
  NEON_STEPS,
  uva,
  VERSIONS,
  wisconsin,
  type WindowId,
} from "./content";

export type Step = {
  title: string;
  text: ReactNode;
  when?: string;
  picture: ReactNode;
  /** Steps that share a key keep the same picture, so it changes instead of being replaced. */
  pictureKey: string;
  school?: "uw" | "uva";
};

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

const shot = (src: string, alt: string) => ({
  picture: (
    <img
      className="w-shot"
      data-tall={src === DIRECTION_BOARDS[5].src || undefined}
      src={src}
      alt={alt}
    />
  ),
  pictureKey: src,
});

export function stepsFor(id: WindowId): Step[] {
  if (id === "songs")
    return SONG_STEPS.map(([view, title, text]) => ({
      title,
      text,
      picture: <SongChart view={view} />,
      pictureKey: "chart",
    }));
  if (id === "coder")
    return VERSIONS.map((v) => ({
      title: v.title,
      when: v.when,
      text: v.text,
      ...shot(v.src, v.alt),
    }));
  if (id === "neon")
    return NEON_STEPS.map((step) => ({
      title: step.title,
      when: "when" in step ? step.when : undefined,
      text: step.text,
      ...("src" in step
        ? shot(step.src, step.alt)
        : {
            picture: (
              <ul className="w-boards">
                {DIRECTION_BOARDS.map(({ src, name }) => (
                  <li key={src}>
                    <img src={src} alt={`${name} homepage concept`} />
                    <span>{name}</span>
                  </li>
                ))}
              </ul>
            ),
            pictureKey: "boards",
          }),
    }));
  const [cs, econ, math, history] = wisconsin.groups;
  const now = { title: "At UVA now", courses: uva.groups[0].courses };
  return [econ, cs, history, math, now].map((group) => {
    const made = CLASS_PROJECTS.filter(({ course }) =>
      group.courses.includes(course),
    );
    const school = group === now ? "uva" : "uw";
    const crest = school === "uva" ? "/logos/uva.ico" : "/logos/wisconsin.svg";
    return {
      title: group.title,
      school,
      text:
        made.length > 0 ? (
          <>
            {made.length > 1
              ? `${made.length} of these classes became projects:`
              : "One of these classes became a project:"}
            {made.map(({ project }) => (
              <ProjectLink key={project.slug} slug={project.slug} />
            ))}
          </>
        ) : group === now ? (
          "My first semester of the master’s."
        ) : (
          "The math under the statistics."
        ),
      picture: (
        <div className="w-classes" data-school={school}>
          <img src={crest} alt={school === "uva" ? "Virginia" : "Wisconsin"} />
          <Courses list={group.courses} codes />
        </div>
      ),
      pictureKey: group.title,
    };
  });
}
