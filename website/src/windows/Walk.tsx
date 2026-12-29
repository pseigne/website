// The first walkthrough: a picture, and the steps as a list beside it.
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Actions } from "./parts";
import { WINDOWS, type WindowId } from "./content";
import { useSteps } from "./steps";

export default function Walk({ id }: { id: WindowId }) {
  const { steps, at, go, onKeyDown, step } = useSteps(id);
  return (
    <div className="w-walk" onKeyDown={onKeyDown}>
      <div className="w-stage">{step.picture}</div>
      <div className="w-side">
        <h1 id="window-title" tabIndex={-1}>
          {WINDOWS[id].title}
        </h1>
        <p className="w-about">{WINDOWS[id].about}</p>
        <ol>
          {steps.map((item, i) => (
            <li key={item.title} data-on={i === at || undefined}>
              <button aria-expanded={i === at} onClick={() => go(i)}>
                {item.title}
                {item.when && <small>{item.when}</small>}
              </button>
              {i === at && <div className="w-text">{item.text}</div>}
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
