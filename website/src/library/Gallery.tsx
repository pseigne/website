// Every final tile on one page. Open it at /#/tiles.
import { useCallback, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { House } from "lucide-react";
import ThemePanel, { ThemeButton } from "../board/ThemePanel";
import { TILES, type Size, type TileId } from "../board/tiles";
import type { VisitorId } from "../board/visitors";
import type { LookState } from "../theme/useLook";
import FinalTile from "./FinalTile";
import { OTHERS, PROJECTS, sizeOf } from "./finals";
import { useLiveTiles } from "./live";
import SizeSwitch from "./SizeSwitch";
import { GAP, SIZES, useTileSize } from "./useTileSize";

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
  const draw = (id: TileId, home: Size, named = false) => {
    const [w, h] = sizeOf(id, home, wide ? size[1] : null);
    return (
      <figure
        key={id}
        id={`tile-${id}`}
        data-w={w}
        data-h={h}
        aria-label={TILES[id].name}
      >
        <FinalTile
          id={id}
          size={[w, h]}
          wide={wide}
          colors={look.tiles[id]}
          controls={controls}
        />
        {named && <figcaption>{TILES[id].name}</figcaption>}
      </figure>
    );
  };
  const row = { "--row": `${(tall - GAP) / 2}px` } as CSSProperties;

  return (
    <main id="main-content" tabIndex={-1} className="library">
      <header className="library-top">
        <h1>Tile library</h1>
        <p>
          All {PROJECTS.length + OTHERS.length} final tiles. Point at one to see
          what it does, or open it for the whole story.
        </p>
        {wide && <SizeSwitch size={size} onSize={setSize} />}
      </header>
      <section aria-labelledby="wall-projects">
        <header className="wall-head">
          <h2 id="wall-projects">Projects</h2>
        </header>
        <div className="wall" style={row}>
          {PROJECTS.map((id) => draw(id, [2, 2]))}
        </div>
      </section>
      <section aria-labelledby="wall-others">
        <header className="wall-head">
          <h2 id="wall-others">Everything else</h2>
        </header>
        <div className="wall" data-named style={row}>
          {OTHERS.map(([id, w, h]) => draw(id, [w, h], true))}
        </div>
      </section>
      <div className="library-bar">
        {themeButton(themes)}
        <Link className="bar-button" to="/tiles/themes">
          Themes
        </Link>
        <Link className="bar-button" to="/tiles/versions">
          New versions
        </Link>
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
