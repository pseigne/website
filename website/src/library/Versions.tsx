// The tiles being worked on: what each one is now, next to its new versions.
// Open it at /#/tiles/versions.
import { useCallback, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { Check, House } from "lucide-react";
import ThemePanel, { ThemeButton } from "../board/ThemePanel";
import { type Size, type TileId } from "../board/tiles";
import type { LookState } from "../theme/useLook";
import { chosenFor, clearPicks, FIFTH, pick, usePicks } from ".";
import type { Controls } from "./kit";
import { useLiveTiles } from "./live";
import SizeSwitch from "./SizeSwitch";
import { GAP, SIZES, useTileSize } from "./useTileSize";

/** The open ones first, then the ones that are picked. Letters stay with a design. */
const ROWS: [TileId, string, shown: string, ...Size][] = [
  ["process", "From sketch to launch", "donut steps pencil lineup", 2, 2],
  ["places", "Location", "cville towns", 1, 2],
  ["projects", "More work", "mosaic snips solo wheel", 1, 2],
  ["neon", "Neon brand identity", "bands paint", 2, 2],
  ["ballot", "Beyond the Ballot Box", "sweep", 2, 2],
  ["study", "Runner study", "dots", 2, 2],
  ["tools", "Experience with", "doors", 2, 1],
  ["tracker", "NCAA tracker", "clock seasons bend", 2, 2],
  ["redesign", "Before and after", "lens slices replace", 2, 2],
];

export default function Versions({ look }: { look: LookState }) {
  const { wide, tall } = useTileSize();
  useLiveTiles();
  const picks = usePicks();
  const [themes, setThemes] = useState(false);
  const [size, setSize] = useState(SIZES[0]);
  const closeThemes = useCallback(() => setThemes(false), []);
  const controls: Controls = {
    visitor: "all",
    onVisitor: () => {},
    onDoug: look.pressDoug,
    themeButton: null,
  };
  const changed = Object.keys(picks).length;
  return (
    <main id="main-content" tabIndex={-1} className="library">
      <header className="library-top">
        <h1>New versions</h1>
        <p>
          Point at a tile or tap its buttons to see what it does, and press Use
          to try it on the homepage.
        </p>
        {wide && <SizeSwitch size={size} onSize={setSize} />}
      </header>
      <div className="versions-page">
        {ROWS.map(([id, name, shown, ...home]) => {
          const [w, h] = (wide && size[1]) || home;
          return (
            <section
              key={id}
              id={`versions-${id}`}
              data-w={w}
              aria-labelledby={`name-${id}`}
            >
              <header className="wall-head">
                <h2 id={`name-${id}`}>{name}</h2>
              </header>
              <div className="versions" data-w={w}>
                {FIFTH[id]!.map((design, i) => {
                  if (!shown.split(" ").includes(design.id)) return null;
                  const used = chosenFor(id, picks) === design.id;
                  const title = `${"ABCDEFG"[i]}. ${design.name}`;
                  return (
                    <figure
                      key={design.id}
                      id={`${id}-${design.id}`}
                      data-w={w}
                    >
                      <div
                        className={`bento-grid board ${wide ? "free" : "flow"}`}
                      >
                        <div
                          data-tile={id}
                          data-w={w}
                          data-h={h}
                          className={look.tiles[id] ? "cell themed" : "cell"}
                          style={
                            {
                              ...look.tiles[id],
                              "--zoom": 1,
                              ...(wide && {
                                height: (h * (tall + GAP)) / 2 - GAP,
                              }),
                            } as CSSProperties
                          }
                        >
                          <div className="cell-body">
                            {design.render(controls)}
                          </div>
                        </div>
                      </div>
                      <figcaption>
                        <span>
                          <b>{title}</b>
                          {design.why}
                        </span>
                        <button
                          aria-pressed={used}
                          aria-label={`Use ${title} for ${name}`}
                          onClick={() => pick({ [id]: design.id })}
                        >
                          {used && <Check size={16} aria-hidden="true" />}
                          {used ? "Using" : "Use"}
                        </button>
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      <div className="library-bar">
        <ThemeButton
          look={look}
          open={themes}
          onClick={() => setThemes(!themes)}
        />
        {changed > 0 && (
          <button className="bar-button" onClick={clearPicks}>
            Undo changes
          </button>
        )}
        <Link className="bar-button" to="/tiles">
          Final tiles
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
