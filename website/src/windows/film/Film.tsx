// The cinematic window: one picture that your scrolling plays like a film.
import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { Actions, ProjectLink } from "../parts";
import { WINDOWS, type WindowId } from "../content";
import {
  clamp,
  SCENE,
  restsOf,
  still,
  useDraw,
  useFilm,
  type Draw,
} from "./engine";
import { BLOCK_COLORS, SCENES } from "./scenes";
import SongFilm from "./SongFilm";
import CardFilm from "./CardFilm";
import NeonFilm from "./NeonFilm";
import SchoolFilm from "./SchoolFilm";
import StudyFilm from "./StudyFilm";
import BallotFilm from "./BallotFilm";
import TrackerFilm from "./TrackerFilm";
import SyllabusFilm from "./SyllabusFilm";
import RunningFilm from "./RunningFilm";
import SplitsFilm from "./SplitsFilm";
import TimeFilm from "./TimeFilm";
import HistoryFilm from "./HistoryFilm";
import MemoFilm from "./MemoFilm";

const PICTURES = {
  songs: SongFilm,
  coder: CardFilm,
  neon: NeonFilm,
  education: SchoolFilm,
  study: StudyFilm,
  ballot: BallotFilm,
  tracker: TrackerFilm,
  syllabus: SyllabusFilm,
  athletics: RunningFilm,
  paces: SplitsFilm,
  time: TimeFilm,
  history: HistoryFilm,
  memo: MemoFilm,
};

export default function Film({ id }: { id: WindowId }) {
  const stage = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const dots = useRef<HTMLOListElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const draws = useRef<Set<Draw>>(new Set());
  const scenes = SCENES[id];
  const Picture = PICTURES[id];
  useFilm(stage, draws, scenes);
  useDraw(draws, ({ p, open, stop, words: said }) => {
    [...words.current!.children].forEach((child, i) => {
      const element = child as HTMLElement;
      const d = p - i;
      const shown = clamp(1.25 - Math.abs(d) * 3.2) * said(i);
      element.style.opacity = String(shown * clamp(open * 2));
      element.style.transform = `translate3d(0, ${-d * 130}px, 0)`;
      element.style.pointerEvents = shown > 0.5 ? "auto" : "none";
    });
    [...dots.current!.children].forEach((child, i) =>
      child.firstElementChild!.toggleAttribute("data-on", Math.round(p) === i),
    );
    hint.current!.style.opacity = String(
      clamp(1 - p * 5 - stop(0) * 5) * clamp(open * 2 - 1),
    );
  });
  const rests = restsOf(scenes);
  const scrollTo = (at: number) => {
    const sheet = stage.current!.closest(".w-sheet")!;
    sheet.scrollTo({
      top: at * sheet.clientHeight * SCENE,
      behavior: still() ? "auto" : "smooth",
    });
  };
  const goTo = (scene: number) =>
    scrollTo(rests.find((rest) => rest.scene === scene)!.at);
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[
      event.key
    ];
    if (!step) return;
    event.preventDefault();
    const sheet = stage.current!.closest(".w-sheet")!;
    const from = sheet.scrollTop / (sheet.clientHeight * SCENE);
    // A stop that only leaves time for the words is not a step of its own.
    const steps = rests
      .filter(({ scene, stop }) => !stop || !scenes[scene].beat)
      .map(({ at }) => at);
    const to =
      step > 0
        ? steps.find((at) => at > from + 0.05)
        : steps.findLast((at) => at < from - 0.05);
    if (to !== undefined) scrollTo(to);
  };
  return (
    <div
      className="f-track"
      // School colors stay put when the theme changes.
      data-school={id === "education" ? "uw" : undefined}
      style={{
        height: `calc(var(--sheet-h) * ${rests.at(-1)!.at * SCENE + 1})`,
      }}
      onKeyDown={onKeyDown}
    >
      <div className={`f-stage f-${id}`} ref={stage}>
        <Picture draws={draws} />
        <div className="f-words" ref={words}>
          {scenes.map((scene, i) => {
            const Heading = i === 0 ? "h1" : "h2";
            return (
              <section
                key={scene.title}
                onFocus={(event) => {
                  // Tabbing to a link in a later scene goes there.
                  if (event.target instanceof HTMLAnchorElement) goTo(i);
                }}
              >
                {scene.crest && <img src={scene.crest} alt="" />}
                {scene.when && <b>{scene.when}</b>}
                <Heading
                  id={i === 0 ? "window-title" : undefined}
                  tabIndex={i === 0 ? -1 : undefined}
                >
                  {scene.title}
                </Heading>
                <Text>{scene.text}</Text>
                {scene.projects && (
                  <ul className="f-projects">
                    {scene.projects.map((slug) => (
                      <li key={slug}>
                        <i style={{ background: BLOCK_COLORS[slug][0] }} />
                        <ProjectLink slug={slug} />
                      </li>
                    ))}
                  </ul>
                )}
                {i === scenes.length - 1 && WINDOWS[id].actions.length > 0 && (
                  <Actions id={id} />
                )}
                {scene.also && (
                  <Link
                    className="f-also"
                    to={`/projects/${scene.also.slug}`}
                    state={{ fromPortfolio: true }}
                  >
                    <img src={scene.also.image} alt="" />
                    <span>
                      <b>
                        {scene.also.name}{" "}
                        <ArrowUpRight size={17} aria-hidden="true" />
                      </b>
                      {scene.also.text}
                    </span>
                  </Link>
                )}
              </section>
            );
          })}
        </div>
        <ol className="f-dots" ref={dots}>
          {scenes.map((scene, i) => (
            <li key={scene.title}>
              <button aria-label={scene.title} onClick={() => goTo(i)} />
            </li>
          ))}
        </ol>
        <div className="f-hint" ref={hint} aria-hidden="true">
          Scroll <ChevronDown size={18} />
        </div>
      </div>
    </div>
  );
}
const Text = ({ children }: { children: ReactNode }) => (
  <div className="f-text">{children}</div>
);
