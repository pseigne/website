// The step's own headline and picture fill the window, one step at a time.
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Actions } from "./parts";
import { WINDOWS, type WindowId } from "./content";
import { useSteps } from "./steps";

export default function BigPicture({ id }: { id: WindowId }) {
  const { steps, at, go, onKeyDown, step } = useSteps(id);
  const last = at === steps.length - 1;
  return (
    <div className="w-big" data-school={step.school} onKeyDown={onKeyDown}>
      <h1 id="window-title" className="w-name" tabIndex={-1}>
        {WINDOWS[id].title}
      </h1>
      <ol className="w-ticks">
        {steps.map((item, i) => (
          <li key={item.title}>
            <button
              aria-label={item.title}
              aria-current={i === at ? "step" : undefined}
              data-done={i <= at || undefined}
              onClick={() => go(i)}
            />
          </li>
        ))}
      </ol>
      <div className="w-say" aria-live="polite">
        <h2>{step.title}</h2>
        <div>
          {step.when && <b>{step.when}</b>}
          {step.text}
        </div>
      </div>
      <div className="w-view" key={step.pictureKey}>
        {step.picture}
      </div>
      <footer>
        {at > 0 && (
          <button className="w-back" onClick={() => go(at - 1)}>
            <ArrowLeft size={20} aria-hidden="true" /> Back
          </button>
        )}
        {last ? (
          <Actions id={id} />
        ) : (
          <button className="w-next" onClick={() => go(at + 1)}>
            {steps[at + 1].title} <ArrowRight size={20} aria-hidden="true" />
          </button>
        )}
      </footer>
    </div>
  );
}
