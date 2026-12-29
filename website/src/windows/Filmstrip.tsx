// Every step is a small picture along the bottom, so the whole story shows at once.
import { useEffect, useRef } from "react";
import { Actions } from "./parts";
import { WINDOWS, type WindowId } from "./content";
import { useSteps } from "./steps";

export default function Filmstrip({ id }: { id: WindowId }) {
  const { steps, at, go, onKeyDown, step } = useSteps(id);
  const strip = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const list = strip.current!;
    const item = list.children[at] as HTMLElement;
    list.scrollTo({
      left: item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [at]);
  return (
    <div className="w-film" data-school={step.school} onKeyDown={onKeyDown}>
      <header>
        <h1 id="window-title" tabIndex={-1}>
          {WINDOWS[id].title}
        </h1>
        <Actions id={id} />
      </header>
      <div className="w-frame">
        <div className="w-view" key={step.pictureKey}>
          {step.picture}
        </div>
        <div className="w-caption" aria-live="polite">
          <h2>{step.title}</h2>
          <div>{step.text}</div>
        </div>
      </div>
      <ol className="w-strip" ref={strip}>
        {steps.map((item, i) => (
          <li key={item.title}>
            <button
              aria-current={i === at ? "step" : undefined}
              onClick={() => go(i)}
            >
              <span className="w-thumb">{item.thumb}</span>
              {item.when ?? item.title}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
