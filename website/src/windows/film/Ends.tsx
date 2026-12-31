// The first and last slide of a window: the project in short, then where to go next.
import type { Ref } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { CssVars } from "../../theme/look";
import { WINDOWS, type WindowId } from "../content";
import { Actions } from "../parts";
import Cover from "./Cover";
import { CONCLUSIONS, SUMMARIES } from "./ends";

type Tiles = Record<string, CssVars | undefined>;

export function Summary({ id, ref }: { id: WindowId; ref: Ref<HTMLElement> }) {
  const { kind, title, text, facts } = SUMMARIES[id];
  return (
    <section className="f-summary" ref={ref}>
      <h1 id="window-title" tabIndex={-1}>
        {title}
      </h1>
      <div className="f-about">
        <p>{text}</p>
        <b>{kind}</b>
      </div>
      <dl>
        {facts.map(([big, label]) => (
          <div key={big}>
            <dt>{label}</dt>
            <dd>{big}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Conclusion({
  id,
  tiles,
  ref,
  onFocus,
}: {
  id: WindowId;
  tiles: Tiles;
  ref: Ref<HTMLElement>;
  onFocus: () => void;
}) {
  const { state } = useLocation();
  const { title, text, more } = CONCLUSIONS[id]!;
  return (
    <section className="f-conclusion" ref={ref} onFocus={onFocus}>
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
        <div className="f-actions">
          <Actions id={id} />
        </div>
      </div>
      <div className="f-more">
        <h3>More like this</h3>
        <ul>
          {more.map(([other, why]) => (
            <li key={other}>
              <Cover id={other} tiles={tiles} />
              <span>
                {/* Takes this window's place, so closing still goes to the homepage. */}
                <Link to={WINDOWS[other].path} replace state={state}>
                  {SUMMARIES[other].title.replace(/\S+$/, "")}
                  <span>
                    {SUMMARIES[other].title.match(/\S+$/)}{" "}
                    <ArrowRight size={18} aria-hidden="true" />
                  </span>
                </Link>
                {why}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
