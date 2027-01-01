// Every final tile on one page. Open it at /#/tiles.
import { useCallback, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { House } from "lucide-react";
import ThemePanel, { ThemeButton } from "../board/ThemePanel";
import { TILES, type Size, type TileId } from "../board/tiles";
import type { VisitorId } from "../board/visitors";
import { homeTiles } from "../pages/homeTiles";
import type { LookState } from "../theme/useLook";
import { chosenFor, designsOf } from ".";
import { useLiveTiles } from "./live";
import { GAP, useTileSize } from "./useTileSize";

const PROJECTS: TileId[] = [
  "coder",
  "neon",
  "songs",
  "study",
  "ballot",
  "tracker",
  "syllabus",
  "paces",
  "time",
  "history",
  "archive",
];
const OTHERS: [TileId, ...Size][] = [
  ["intro", 2, 2],
  ["athletics", 2, 2],
  ["photo", 1, 2],
  ["education", 1, 2],
  ["redesign", 2, 2],
  ["process", 2, 2],
  ["methods", 2, 2],
  ["places", 1, 2],
  ["projects", 1, 2],
  ["contact", 1, 2],
  ["tools", 3, 1],
  ["resume", 1, 1],
  ["socials", 2, 1],
];
const SIZES: [name: string, ...Size][] = [
  ["Regular", 2, 2],
  ["Large", 2, 3],
  ["Wide", 3, 2],
  ["Short", 2, 1],
  ["Narrow", 1, 2],
];

export default function Gallery({ look }: { look: LookState }) {
  const { wide, tall } = useTileSize();
  useLiveTiles();
  const [visitor, setVisitor] = useState<VisitorId>("all");
  const [themes, setThemes] = useState(false);
  const [size, setSize] = useState(SIZES[0]);
  const closeThemes = useCallback(() => setThemes(false), []);
  const themeButton = (open: boolean) => (
    <ThemeButton look={look} open={open} onClick={() => setThemes(!themes)} />
  );
  const controls = {
    visitor,
    onVisitor: setVisitor,
    onDoug: look.pressDoug,
    themeButton: themeButton(false),
  };
  const original = homeTiles(controls);
  const draw = (id: TileId, w: number, h: number, named = false) => (
    <figure
      key={id}
      id={`tile-${id}`}
      data-w={w}
      data-h={h}
      aria-label={TILES[id].name}
    >
      <div className={`bento-grid board ${wide ? "free" : "flow"}`}>
        <div
          data-tile={id}
          data-w={w}
          data-h={h}
          className={look.tiles[id] ? "cell themed" : "cell"}
          style={{ ...look.tiles[id], "--zoom": 1 } as CSSProperties}
        >
          <div className="cell-body">
            {designsOf(id)
              .find((d) => d.id === chosenFor(id, {}))
              ?.render(controls) ?? original[id]}
          </div>
        </div>
      </div>
      {named && <figcaption>{TILES[id].name}</figcaption>}
    </figure>
  );
  const row = { "--row": `${(tall - GAP) / 2}px` } as CSSProperties;

  return (
    <main id="main-content" tabIndex={-1} className="library">
      <header className="library-top">
        <h1>Tile library</h1>
        <p>
          All {PROJECTS.length + OTHERS.length} final tiles. Point at one to see
          what it does, or open it for the whole story.
        </p>
      </header>
      <section aria-labelledby="wall-projects">
        <header className="wall-head">
          <h2 id="wall-projects">Projects</h2>
          {wide && (
            <div role="group" aria-label="Tile size">
              {SIZES.map((option) => (
                <button
                  key={option[0]}
                  aria-pressed={option === size}
                  onClick={() => setSize(option)}
                >
                  {option[0]}
                </button>
              ))}
            </div>
          )}
        </header>
        <div className="wall" style={row}>
          {PROJECTS.map((id) =>
            wide ? draw(id, size[1], size[2]) : draw(id, 2, 2),
          )}
        </div>
      </section>
      <section aria-labelledby="wall-others">
        <header className="wall-head">
          <h2 id="wall-others">Everything else</h2>
        </header>
        <div className="wall" data-named style={row}>
          {OTHERS.map(([id, w, h]) => draw(id, w, h, true))}
        </div>
      </section>
      <div className="library-bar">
        {themeButton(themes)}
        <Link className="bar-button" to="/tiles/ideas">
          Earlier ideas
        </Link>
        <Link className="bar-button" to="/">
          <House size={16} aria-hidden="true" />
          Homepage
        </Link>
      </div>
      {themes && <ThemePanel look={look} onClose={closeThemes} />}
    </main>
  );
}
