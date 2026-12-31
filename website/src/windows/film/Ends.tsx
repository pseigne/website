// The first and last slide of a window: the project in short, then where to go next.
import type { Ref } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { TILES, type TileId } from "../../board/tiles";
import type { CssVars } from "../../theme/look";
import { WINDOWS, type WindowId } from "../content";
import { Actions } from "../parts";
import Cover from "./Cover";
import { CONCLUSIONS, SUMMARIES } from "./ends";

type Tiles = Record<string, CssVars | undefined>;

export function Summary({
  id,
  tiles,
  ref,
}: {
  id: WindowId;
  tiles: Tiles;
  ref: Ref<HTMLElement>;
}) {
  const { kind, title, text, facts } = SUMMARIES[id];
  const [, , w, h] = id in TILES ? TILES[id as TileId].home : [0, 0, 5, 4];
  return (
    <section
      className="f-summary"
      ref={ref}
      style={{ "--ratio": `${Math.min(1.7, Math.max(0.9, w / h))}` } as CssVars}
    >
      <div>
        <b>{kind}</b>
        <h1 id="window-title" tabIndex={-1}>
          {title}
        </h1>
        <p>{text}</p>
        <dl>
          {facts.map(([big, label]) => (
            <div key={big}>
              <dt>{label}</dt>
              <dd>{big}</dd>
            </div>
          ))}
        </dl>
      </div>
      <Cover id={id} tiles={tiles} />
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
                  {SUMMARIES[other].title}
                  {"\u00a0"}
                  <ArrowRight size={18} aria-hidden="true" />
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
