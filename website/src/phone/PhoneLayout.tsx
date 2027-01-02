// Ways to arrange the homepage on a phone, to compare. Once one is picked, the others go.
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ChartNoAxesColumn,
  Footprints,
  Hand,
  LayoutGrid,
  Palette,
} from "lucide-react";
import { TILES, type TileId } from "../board/tiles";
import type { VisitorId } from "../board/visitors";
import {
  BENTO,
  ONE_BY_ONE,
  PAGES,
  REST,
  SHELVES,
  START,
  type Cell,
  type PhoneLayoutId,
} from "./layouts";
import "./phone.css";

export type PhoneTile = (id: TileId) => ReactNode;
type Props = {
  layout: Exclude<PhoneLayoutId, "today">;
  visitor: VisitorId;
  /** Draws a tile in its cell. */
  tile: (id: TileId, size?: [w: number, h: number]) => ReactNode;
  /** Gives the page the function that Doug's buttons call, if the layout has its own. */
  onGuide: (go: ((id: VisitorId) => void) | null) => void;
};

const calm = (): ScrollBehavior =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
const cells = (list: Cell[], tile: Props["tile"]) =>
  list.map(([id, w, h]) => tile(id, [w, h]));

const ICONS = {
  me: Hand,
  design: Palette,
  data: ChartNoAxesColumn,
  runner: Footprints,
  all: LayoutGrid,
};

/** One screen for each topic, side by side. */
function Pages({ tile, onGuide }: Omit<Props, "layout" | "visitor">) {
  const strip = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const go = (index: number) => {
    const { current } = strip;
    current?.scrollTo({ left: index * current.clientWidth, behavior: calm() });
  };
  useEffect(() => {
    onGuide((id) => go(PAGES.findIndex((page) => page.id === id)));
    return () => onGuide(null);
  }, [onGuide]);
  return (
    <div className="ph-pages">
      <div
        ref={strip}
        className="ph-strip"
        onScroll={({ currentTarget: { scrollLeft, clientWidth } }) =>
          setAt(Math.round(scrollLeft / clientWidth))
        }
      >
        {PAGES.map((page, index) => (
          <section
            key={page.id}
            aria-label={page.name}
            className="bento-grid board flow ph-page"
            inert={index !== at}
          >
            {cells(page.cells, tile)}
          </section>
        ))}
      </div>
      <nav className="ph-tabs" aria-label="Topics">
        {PAGES.map(({ id, name }, index) => {
          const Icon = ICONS[id];
          return (
            <button
              key={id}
              aria-current={index === at ? "page" : undefined}
              onClick={() => go(index)}
            >
              <Icon size={20} aria-hidden="true" />
              {name}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

/** One project on the whole screen, then the next. */
function Full({ tile, onGuide }: Omit<Props, "layout" | "visitor">) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    onGuide((id) =>
      scroller.current
        ?.querySelector(`[data-tile="${START[id]}"]`)
        ?.closest("section")
        ?.scrollIntoView({ behavior: calm() }),
    );
    return () => onGuide(null);
  }, [onGuide]);
  return (
    <div ref={scroller} className="ph-full">
      <section
        className="bento-grid board flow ph-hello"
        aria-label="Introduction"
      >
        {tile("intro")}
        {tile("photo")}
      </section>
      {ONE_BY_ONE.map((id) => (
        <section
          key={id}
          className="bento-grid board flow"
          aria-label={TILES[id].name}
        >
          {tile(id)}
        </section>
      ))}
      <section
        className="bento-grid board flow ph-bento ph-rest"
        aria-label="About me"
      >
        {cells(
          REST.filter(([id]) => id !== "photo"),
          tile,
        )}
      </section>
    </div>
  );
}

/** A pile of projects. One is open, the others show their name and headline. */
function Stack({ tile, onGuide }: Omit<Props, "layout" | "visitor">) {
  const [open, setOpen] = useState<TileId>("coder");
  const pile = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    onGuide((id) => {
      moved.current = true;
      setOpen(START[id]);
    });
    return () => onGuide(null);
  }, [onGuide]);
  useLayoutEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    const timer = setTimeout(() => {
      const card = pile.current?.querySelector("[data-open]");
      if (card)
        scrollBy({
          top: card.getBoundingClientRect().top - 130,
          behavior: calm(),
        });
    }, 380);
    return () => clearTimeout(timer);
  }, [open]);
  return (
    <>
      <div className="bento-grid board flow ph-bento">
        {tile("intro", [2, 4])}
      </div>
      <div ref={pile} className="bento-grid board flow ph-pile">
        {ONE_BY_ONE.map((id, index) => (
          <div
            key={id}
            className="ph-card"
            data-open={open === id || undefined}
          >
            {tile(id)}
            {open !== id && index < ONE_BY_ONE.length - 1 && (
              <button
                aria-label={`Show ${TILES[id].name}`}
                aria-expanded={false}
                onClick={() => setOpen(id)}
              />
            )}
          </div>
        ))}
      </div>
      <div className="bento-grid board flow ph-bento">{cells(REST, tile)}</div>
    </>
  );
}

/** A row for each topic. */
function Shelves({ tile, onGuide }: Omit<Props, "layout" | "visitor">) {
  const page = useRef<HTMLDivElement>(null);
  useEffect(() => {
    onGuide((id) => {
      const shelf = page.current?.querySelector(
        `#shelf-${id === "all" ? "design" : id}`,
      );
      if (shelf)
        scrollBy({
          top: shelf.getBoundingClientRect().top - 70,
          behavior: calm(),
        });
    });
    return () => onGuide(null);
  }, [onGuide]);
  return (
    <div ref={page}>
      <div className="bento-grid board flow ph-bento">
        {tile("intro", [2, 4])}
      </div>
      {SHELVES.map((shelf) => (
        <section key={shelf.id} id={`shelf-${shelf.id}`} className="ph-shelf">
          <h2>{shelf.name}</h2>
          <div className="bento-grid board flow">
            {shelf.tiles.map((id) => tile(id))}
          </div>
        </section>
      ))}
      <section className="ph-shelf">
        <h2>About me</h2>
        <div className="bento-grid board flow ph-bento">
          {cells(REST, tile)}
        </div>
      </section>
    </div>
  );
}

export default function PhoneLayout({ layout, visitor, tile, onGuide }: Props) {
  const rest = { tile, onGuide };
  if (layout === "pages") return <Pages {...rest} />;
  if (layout === "full") return <Full {...rest} />;
  if (layout === "stack") return <Stack {...rest} />;
  if (layout === "shelves") return <Shelves {...rest} />;
  return (
    <div className="bento-grid board flow ph-bento">
      {cells(BENTO[visitor], tile)}
    </div>
  );
}
