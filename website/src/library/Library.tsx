// Every design a tile has had, to compare them or go back to one. Open it at /#/tiles/ideas.
import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy, House } from "lucide-react";
import ThemePanel, { ThemeButton } from "../board/ThemePanel";
import { TILES, type TileId } from "../board/tiles";
import type { VisitorId } from "../board/visitors";
import { homeTiles } from "../pages/homeTiles";
import type { LookState } from "../theme/useLook";
import {
  chosenFor,
  clearPicks,
  designsOf,
  pick,
  usePicks,
  type Picks,
} from ".";
import type { Design } from "./kit";
import { useLiveTiles } from "./live";
import { GAP, useTileSize } from "./useTileSize";
import "./library.css";
import "./next.css";
import "./third.css";
import "./motion.css";
import "./more.css";
import "./project.css";
import "./bleed.css";
import "./bleedNew.css";
import "./bleedLatest.css";
import "./neonPages.css";
import "./edges.css";
import "./themes.css";

const GROUPS: { name: string; about: string; tiles: TileId[] }[] = [
  {
    name: "The final tiles",
    about: "Point at one, press it or tab to it to see what it does.",
    tiles: [
      "intro",
      "photo",
      "education",
      "places",
      "athletics",
      "coder",
      "neon",
      "redesign",
      "process",
      "songs",
      "study",
      "ballot",
      "tracker",
      "syllabus",
      "paces",
      "time",
      "history",
      "archive",
      "methods",
      "projects",
      "tools",
      "resume",
      "socials",
      "contact",
    ],
  },
];
/** The size each tile has on the page for "Everything", or its usual size. */
const sizeOf = (id: TileId): [number, number] =>
  id === "photo" ? [1, 2] : [TILES[id].home[2], TILES[id].home[3]];

export default function Library({ look }: { look: LookState }) {
  const { wide, tall } = useTileSize();
  useLiveTiles();
  const picks = usePicks();
  const [visitor, setVisitor] = useState<VisitorId>("all");
  const [themes, setThemes] = useState(false);
  const [copied, setCopied] = useState(false);
  const [earlier, setEarlier] = useState<TileId[]>([]);
  const closeThemes = useCallback(() => setThemes(false), []);
  const controls = {
    visitor,
    onVisitor: setVisitor,
    onDoug: look.pressDoug,
    themeButton: (
      <ThemeButton
        look={look}
        open={false}
        onClick={() => setThemes(!themes)}
      />
    ),
  };
  const current = homeTiles(controls);
  const nameOf = (id: TileId, picked: Picks) => {
    const design = chosenFor(id, picked);
    return designsOf(id).find((d) => d.id === design)?.name ?? "Current";
  };
  const changed = Object.keys(picks).length;
  const copy = () =>
    navigator.clipboard
      .writeText(
        GROUPS.flatMap((group) => group.tiles)
          .map((id) => `${TILES[id].name}: ${nameOf(id, picks)}`)
          .join("\n"),
      )
      .then(
        () => setCopied(true),
        () => setCopied(false),
      );

  return (
    <main id="main-content" tabIndex={-1} className="library">
      <header className="library-top">
        <h1>Earlier ideas</h1>
        <p>
          Each final tile, with the designs that came before it. You can go back
          to one of them here.
        </p>
        <nav aria-label="Tiles">
          {GROUPS.map((group) => (
            <div key={group.name}>
              <b>{group.name}</b>
              {group.tiles.map((id) => (
                <button
                  key={id}
                  data-picked={picks[id] !== undefined || undefined}
                  onClick={() =>
                    document.getElementById(`tile-${id}`)!.scrollIntoView({
                      behavior: matchMedia("(prefers-reduced-motion: reduce)")
                        .matches
                        ? "auto"
                        : "smooth",
                    })
                  }
                >
                  {TILES[id].name}
                </button>
              ))}
            </div>
          ))}
        </nav>
      </header>
      {GROUPS.map((group) => (
        <div key={group.name} className="library-group" data-compact>
          <header>
            <h2>{group.name}</h2>
            <p>{group.about}</p>
          </header>
          {group.tiles.map((id) => {
            const [w, h] = sizeOf(id);
            const [, , homeW, homeH] = TILES[id].home;
            const shown = chosenFor(id, picks);
            const open = earlier.includes(id);
            const original = {
              id: "",
              name: "Current",
              why: "The tile before any of this.",
              tile: current[id],
            };
            const draw = (d: Design) => ({ ...d, tile: d.render(controls) });
            // The one in use stays in view; the rest open with a press.
            const designs = [
              ...designsOf(id)
                .filter((d) => open || d.id === shown)
                .map(draw),
              ...(original.tile && (open || shown === "") ? [original] : []),
            ];
            const hidden =
              designsOf(id).length + (original.tile ? 1 : 0) - designs.length;
            return (
              <section
                key={id}
                id={`tile-${id}`}
                className="library-row"
                data-w={w}
                data-h={h}
                data-open={open || undefined}
                aria-label={TILES[id].name}
              >
                <h3>
                  {TILES[id].name}
                  {(hidden > 0 || open) && (
                    <button
                      aria-expanded={open}
                      onClick={() =>
                        setEarlier(
                          open
                            ? earlier.filter((other) => other !== id)
                            : [...earlier, id],
                        )
                      }
                    >
                      {open ? "Hide earlier ideas" : `${hidden} earlier ideas`}
                    </button>
                  )}
                </h3>
                {designs.map((design) => (
                  <figure
                    key={design.id}
                    data-picked={design.id === shown || undefined}
                  >
                    <div
                      className={`bento-grid board ${wide ? "free" : "flow"}`}
                      style={
                        wide
                          ? { height: h === 2 ? tall : (tall - GAP) / 2 }
                          : undefined
                      }
                    >
                      <div
                        data-tile={id}
                        data-w={w}
                        data-h={h}
                        className={look.tiles[id] ? "cell themed" : "cell"}
                        style={
                          {
                            ...look.tiles[id],
                            "--zoom": design.id
                              ? 1
                              : Math.max(0.74, Math.min(w / homeW, h / homeH)),
                          } as React.CSSProperties
                        }
                      >
                        <div className="cell-body">{design.tile}</div>
                      </div>
                    </div>
                    <figcaption>
                      <span>
                        <b>{design.name}</b>
                        {design.why}
                      </span>
                      <button
                        aria-pressed={design.id === shown}
                        aria-label={`Use ${design.name} for ${TILES[id].name}`}
                        onClick={() => {
                          setCopied(false);
                          pick({ [id]: design.id });
                        }}
                      >
                        {design.id === shown ? (
                          <Check size={16} aria-hidden="true" />
                        ) : null}
                        {design.id === shown ? "Using" : "Use"}
                      </button>
                    </figcaption>
                  </figure>
                ))}
              </section>
            );
          })}
        </div>
      ))}
      <div className="library-bar">
        <ThemeButton
          look={look}
          open={themes}
          onClick={() => setThemes(!themes)}
        />
        <span role="status">
          {changed
            ? `${changed} ${changed === 1 ? "change" : "changes"}`
            : "No changes yet"}
        </span>
        {changed > 0 && (
          <>
            <button className="bar-button" onClick={copy}>
              <Copy size={16} aria-hidden="true" />
              {copied ? "Copied" : "Copy my picks"}
            </button>
            <button className="bar-button" onClick={clearPicks}>
              Undo changes
            </button>
          </>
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
