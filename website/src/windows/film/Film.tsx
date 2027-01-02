// The cinematic window: one picture that your scrolling plays like a film.
import {
  Fragment,
  useEffect,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { CssVars } from "../../theme/look";
import { ProjectLink } from "../parts";
import { WINDOW_IDS, WINDOWS, type WindowId } from "../content";
import {
  clamp,
  out,
  SCENE,
  seg,
  setFloor,
  still,
  swiped,
  useDraw,
  useFilm,
  type Draw,
} from "./engine";
import { CHAPTERS, CONCLUSIONS, restsIn, SHOWS } from "./ends";
import { Conclusion, Summary } from "./Ends";
import { useSwipes } from "./swipes";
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
import ArchiveFilm from "./ArchiveFilm";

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
  archive: ArchiveFilm,
};

export default function Film({
  id,
  tiles,
}: {
  id: WindowId;
  /** Each tile's colors on the homepage. */
  tiles: Record<string, CssVars | undefined>;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const summary = useRef<HTMLElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const conclusion = useRef<HTMLElement>(null);
  const dots = useRef<HTMLOListElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const draws = useRef<Set<Draw>>(new Set());
  const scenes = SCENES[id];
  const chapters = CHAPTERS[id];
  const ending = scenes.length + 1;
  const Picture = PICTURES[id];
  const navigate = useNavigate();
  const { state } = useLocation();
  const story = useFilm(stage, draws, chapters, scenes.length, SHOWS[id]);
  useDraw(draws, ({ whole: { p }, open, words: said, stop }) => {
    const phone = swiped();
    const show = (element: HTMLElement, i: number, amount = 1) => {
      const d = p - i;
      const shown = clamp(1.25 - Math.abs(d) * 3.2) * amount;
      element.style.opacity = String(shown);
      element.style.transform = `translate3d(0, ${-d * 130}px, 0)`;
      // On a phone it has to be there first, or quick taps through the story hit its links.
      const ready = phone ? Math.abs(d) < 0.04 : shown > 0.5;
      element.style.pointerEvents = ready ? "auto" : "none";
      return shown;
    };
    // Its lines come in one after another, and go the same way.
    const front = summary.current!;
    front.style.visibility = p < 0.6 ? "visible" : "hidden";
    [...front.children].forEach((child, i) => {
      const come = out(open, 0.25 + i * 0.1, 0.7 + i * 0.1);
      const go = clamp((p - i * 0.035) / 0.3);
      const { style } = child as HTMLElement;
      style.opacity = String(come * (1 - go));
      style.transform = `translate3d(0, ${(1 - come) * 36 - go * go * 90}px, 0)`;
    });
    [...words.current!.children].forEach((child, i) =>
      show(child as HTMLElement, i + 1, said(i)),
    );
    if (conclusion.current) show(conclusion.current, ending);
    const seen = 1 - seg(p, ending - 0.8, ending - 0.3);
    picture.current!.style.opacity = String(seen);
    picture.current!.style.visibility = seen ? "visible" : "hidden";
    [...dots.current!.children].forEach((child, i) => {
      const on = Math.round(p) === i;
      child.firstElementChild!.toggleAttribute("data-on", on);
      if (on) child.firstElementChild!.setAttribute("aria-current", "step");
      else child.firstElementChild!.removeAttribute("aria-current");
      // On a phone the bars fill up as the story goes on, a part with each stop.
      const { stops = 0, beat } = chapters[i];
      const parts = beat ? 1 : stops + 1;
      const into = clamp(p - i + 1);
      const more = parts > 1 && i && p >= i ? stop(i - 1) : 0;
      const full = i ? (into + more) / parts : 1;
      (child as HTMLElement).style.setProperty("--full", full.toFixed(3));
    });
    hint.current!.style.opacity = String(
      clamp(1 - p * 5) * clamp(open * 2 - 1),
    );
  });
  // Pictures that are ready before they are needed don't hold up a tap.
  useEffect(() => {
    if (!swiped()) return;
    picture.current!.querySelectorAll("img").forEach((image) => {
      image.loading = "eager";
      image.decode().catch(() => {});
    });
  }, []);
  // The next window starts with its own color under it.
  useEffect(() => {
    const element = stage.current!;
    return () => setFloor(element, "");
  }, []);
  const rests = restsIn(id);
  // A stop that only leaves time for the words is not a step of its own.
  const steps = rests.flatMap(({ scene, stop }, i) =>
    !stop || !chapters[scene].beat ? [i] : [],
  );
  const moveTo = (rest: number, speed?: number) => {
    stage.current!.dataset.stop = String(steps.indexOf(rest));
    story.current!.to(rest, speed);
  };
  const goToRest = (rest: number) => {
    if (swiped()) return moveTo(rest);
    const sheet = stage.current!.closest(".w-sheet")!;
    sheet.scrollTo({
      top: rests[rest].at * sheet.clientHeight * SCENE,
      behavior: still() ? "instant" : "smooth",
    });
  };
  const goTo = (chapter: number) =>
    goToRest(rests.findIndex(({ scene }) => scene === chapter));
  /** To the next stop, or the one before. False when there is none. */
  const go = (step: number) => {
    const sheet = stage.current!.closest(".w-sheet")!;
    const from = swiped()
      ? rests[story.current!.goal()].at
      : sheet.scrollTop / (sheet.clientHeight * SCENE);
    const to =
      step > 0
        ? steps.find((i) => rests[i].at > from + 0.05)
        : steps.findLast((i) => rests[i].at < from - 0.05);
    if (to === undefined) return false;
    goToRest(to);
    return true;
  };
  const dragged = useSwipes(stage, story, steps, moveTo, go);
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[
      event.key
    ];
    if (!step) return;
    event.preventDefault();
    go(step);
  };
  // On a phone it works like a story: the right side goes on, the left side goes back.
  const onTap = (event: MouseEvent<HTMLElement>) => {
    const pressed = event.target as HTMLElement;
    if (!swiped() || dragged.current || pressed.closest("a, button")) return;
    // Close to another project's name is meant for it.
    const other = pressed.closest(".f-more li");
    if (other) return other.querySelector("a")!.click();
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const back = event.clientX - left < width * 0.3;
    if (go(back ? -1 : 1) || back) return;
    const next = WINDOW_IDS[(WINDOW_IDS.indexOf(id) + 1) % WINDOW_IDS.length];
    navigate(WINDOWS[next].path, { replace: true, state });
  };
  return (
    <div
      className="f-track"
      // School colors stay put when the theme changes.
      data-school={id === "education" ? "uw" : undefined}
      style={{ "--length": rests.at(-1)!.at } as CSSProperties}
      onKeyDown={onKeyDown}
    >
      <div
        className={`f-stage f-${id}`}
        ref={stage}
        data-stop={0}
        data-stops={steps.length}
        onClick={onTap}
      >
        <i className="sheet-grab" />
        <div className="f-picture" ref={picture}>
          <Picture draws={draws} />
        </div>
        <Summary id={id} ref={summary} />
        <div className="f-words" ref={words}>
          {scenes.map((scene, i) => {
            return (
              <section
                key={scene.title}
                onFocus={(event) => {
                  // Tabbing to a link in a later scene goes there.
                  if (event.target instanceof HTMLAnchorElement) goTo(i + 1);
                }}
              >
                {scene.crest && <img src={scene.crest} alt="" />}
                {scene.when && <b>{scene.when}</b>}
                <h2>{scene.title}</h2>
                <Text>{scene.text}</Text>
                {scene.list && (
                  <dl className="f-list">
                    {scene.list.map(([big, small]) => (
                      <div key={big + small}>
                        <dt>{big}</dt>
                        <dd>{small}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {scene.sources && (
                  <p className="f-sources">
                    {scene.sources.length > 1 ? "Sources" : "Source"}:{" "}
                    {scene.sources.map(([who, title, rest], n) => (
                      <Fragment key={title}>
                        {n > 0 && "; "}
                        {who}, <cite>{title}</cite> {rest}
                      </Fragment>
                    ))}
                  </p>
                )}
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
              </section>
            );
          })}
        </div>
        {CONCLUSIONS[id] && (
          <Conclusion
            id={id}
            tiles={tiles}
            ref={conclusion}
            onFocus={() => goTo(ending)}
          />
        )}
        <nav className="f-chapters" aria-label="Chapters">
          <ol className="f-dots" ref={dots}>
            {chapters.map(({ name }, i) => (
              <li key={name}>
                <button onClick={() => goTo(i)}>
                  <span>{name}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <div className="f-hint" ref={hint} aria-hidden="true">
          <span>
            Scroll <ChevronDown size={18} />
          </span>
          <span>
            Tap <ChevronRight size={18} />
          </span>
        </div>
      </div>
    </div>
  );
}
const Text = ({ children }: { children: ReactNode }) => (
  <div className="f-text">{children}</div>
);
