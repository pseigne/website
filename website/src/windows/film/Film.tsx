// The cinematic window: one picture that your scrolling plays like a film.
import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Actions, ProjectLink } from "../parts";
import { WINDOWS, type WindowId } from "../content";
import {
  BEAT,
  clamp,
  SCENE,
  seg,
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

const PICTURES = {
  songs: SongFilm,
  coder: CardFilm,
  neon: NeonFilm,
  education: SchoolFilm,
};

export default function Film({ id }: { id: WindowId }) {
  const stage = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const dots = useRef<HTMLOListElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const draws = useRef<Set<Draw>>(new Set());
  /** When each scene marked `beat` came to rest. */
  const rested = useRef<Record<number, number>>({});
  const scenes = SCENES[id];
  const Picture = PICTURES[id];
  useFilm(stage, draws);
  useDraw(draws, ({ p, open, time }) => {
    let waiting = false;
    [...words.current!.children].forEach((child, i) => {
      const element = child as HTMLElement;
      const d = p - i;
      let shown = clamp(1.25 - Math.abs(d) * 3.2);
      if (scenes[i].beat && !still()) {
        if (Math.abs(d) > 0.3) delete rested.current[i];
        else if (d > -0.07) rested.current[i] ??= time;
        const wait = time - (rested.current[i] ?? time);
        shown *= seg(wait, BEAT, BEAT + 0.7);
        waiting ||= i in rested.current && wait < BEAT + 0.7;
      }
      element.style.opacity = String(shown * clamp(open * 2));
      element.style.transform = `translate3d(0, ${-d * 130}px, 0)`;
      element.style.pointerEvents = shown > 0.5 ? "auto" : "none";
    });
    [...dots.current!.children].forEach((child, i) =>
      child.firstElementChild!.toggleAttribute("data-on", Math.round(p) === i),
    );
    hint.current!.style.opacity = String(
      clamp(1 - p * 5) * clamp(open * 2 - 1),
    );
    return waiting;
  });
  const goTo = (i: number) => {
    const sheet = stage.current!.closest(".w-sheet")!;
    sheet.scrollTo({
      top: clamp(i, 0, scenes.length - 1) * sheet.clientHeight * SCENE,
      behavior: still() ? "auto" : "smooth",
    });
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[
      event.key
    ];
    if (!step) return;
    event.preventDefault();
    const sheet = stage.current!.closest(".w-sheet")!;
    goTo(Math.round(sheet.scrollTop / (sheet.clientHeight * SCENE)) + step);
  };
  return (
    <div
      className="f-track"
      // School colors stay put when the theme changes.
      data-school={id === "education" ? "uw" : undefined}
      style={{
        height: `calc(var(--sheet-h) * ${(scenes.length - 1) * SCENE + 1})`,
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
