// The picture stays put while the story scrolls past it, and follows along.
import { useEffect, useRef, useState } from "react";
import { Actions } from "./parts";
import { WINDOWS, type WindowId } from "./content";
import { stepsFor } from "./steps";

export default function Scroll({ id }: { id: WindowId }) {
  const steps = stepsFor(id);
  const [at, setAt] = useState(0);
  const story = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const items = [...story.current!.children];
    // A step takes over when it crosses a line part way down the window.
    const watch = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setAt(items.indexOf(entry.target));
      },
      {
        root: story.current!.closest(".w-sheet"),
        rootMargin: "-62% 0px -37% 0px",
      },
    );
    items.forEach((item) => watch.observe(item));
    return () => watch.disconnect();
  }, []);
  return (
    <div className="w-scroll">
      <div className="w-pinned" data-school={steps[at].school}>
        <div className="w-view" key={steps[at].pictureKey}>
          {steps[at].picture}
        </div>
      </div>
      <div className="w-story">
        <header>
          <h1 id="window-title" tabIndex={-1}>
            {WINDOWS[id].title}
          </h1>
          <p className="w-about">{WINDOWS[id].about}</p>
        </header>
        <ol ref={story}>
          {steps.map((step, i) => (
            <li key={step.title} data-on={i === at || undefined}>
              {step.when && <b>{step.when}</b>}
              <h2>{step.title}</h2>
              <div>{step.text}</div>
              {i === steps.length - 1 && <Actions id={id} />}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
