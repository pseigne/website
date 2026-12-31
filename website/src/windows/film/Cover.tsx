// A project's tile, as it is on the homepage, to show in a window.
import { useEffect, useRef, useState } from "react";
import { TILES, type TileId } from "../../board/tiles";
import { VISITOR_IDS } from "../../board/visitors";
import { chosenFor, designsOf, usePicks } from "../../library";
import type { Controls } from "../../library/kit";
import type { CssVars } from "../../theme/look";
import type { WindowId } from "../content";

/** No project's tile uses these. They are for the introduction. */
const NONE: Controls = {
  visitor: VISITOR_IDS[0],
  onVisitor: () => {},
  onDoug: () => {},
  themeButton: null,
};
/** Tiles are drawn for about this many pixels. */
const DRAWN = 400;

export default function Cover({
  id,
  tiles,
}: {
  id: WindowId;
  tiles: Record<string, CssVars | undefined>;
}) {
  const box = useRef<HTMLDivElement>(null);
  const picks = usePicks();
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const watch = new ResizeObserver(() => {
      const cell = element.firstElementChild as HTMLElement;
      cell.style.zoom = String(
        Math.min(1.6, Math.max(0.42, element.clientWidth / DRAWN)),
      );
    });
    watch.observe(element);
    return () => watch.disconnect();
  }, []);
  if (id === "time") return <YearCover />;
  // The history paper has no tile of its own, so it gets a picture from its film.
  if (!(id in TILES))
    return (
      <div className="f-cover">
        <img src={`/projects/covers/${id}.webp`} alt="" />
      </div>
    );
  const design = designsOf(id as TileId).find(
    (item) => item.id === chosenFor(id as TileId, picks),
  );
  return (
    <div className="f-cover board" ref={box}>
      <div
        data-tile={id}
        className={tiles[id] ? "cell themed" : "cell"}
        style={tiles[id]}
      >
        <div className="cell-body" inert>
          {design?.render(NONE)}
        </div>
      </div>
    </div>
  );
}

/** A dot for each day of this year, like the project draws it. */
function YearCover() {
  const [today] = useState(() => new Date());
  const start = Date.UTC(today.getFullYear(), 0, 1);
  const day = (month: number, date: number) =>
    (Date.UTC(today.getFullYear(), month, date) - start) / 864e5;
  const now = day(today.getMonth(), today.getDate());
  return (
    <div className="f-cover f-year">
      <svg viewBox="-1.5 -1.5 22 21">
        {Array.from({ length: day(12, 1) }, (_, i) => (
          <circle
            key={i}
            cx={i % 20}
            cy={Math.floor(i / 20)}
            r="0.38"
            data-day={i < now ? "over" : i === now ? "today" : undefined}
          />
        ))}
      </svg>
    </div>
  );
}
