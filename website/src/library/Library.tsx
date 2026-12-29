// The homepage tiles and the other ways to design them. Open it at /#/tiles.
import { useCallback, useLayoutEffect, useState } from "react";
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
  earlierOf,
  pick,
  SECOND,
  THIRD,
  usePicks,
  type Picks,
} from ".";
import type { Design } from "./kit";
import "./library.css";
import "./next.css";
import "./third.css";

const GROUPS: { name: string; about: string; tiles: TileId[] }[] = [
  {
    name: "New this round",
    about: "New designs from your latest notes.",
    tiles: ["syllabus", "study", "ballot", "tracker", "songs", "neon", "coder"],
  },
  {
    name: "Picked",
    about: "The ones you chose. They’re on the homepage now.",
    tiles: [
      "intro",
      "process",
      "paces",
      "methods",
      "tools",
      "photo",
      "education",
      "places",
      "projects",
      "resume",
      "socials",
      "contact",
    ],
  },
  {
    name: "Still open",
    about: "Waiting for a pick, so nothing here has changed.",
    tiles: ["athletics", "redesign", "system"],
  },
];
/** The size each tile has on the page for "Everything", or its usual size. */
const sizeOf = (id: TileId): [number, number] =>
  id === "photo" ? [1, 2] : [TILES[id].home[2], TILES[id].home[3]];
const MARGIN = 12;
const GAP = 10;

/** Sets the sizes the current tiles' styles read, as Home.tsx does, so they look as they do on the homepage. */
function useTileSize() {
  const [width, setWidth] = useState(
    () => document.documentElement.clientWidth,
  );
  useLayoutEffect(() => {
    const update = () => setWidth(document.documentElement.clientWidth);
    addEventListener("resize", update);
    return () => removeEventListener("resize", update);
  }, []);
  const wide = width >= 700;
  const columns = width >= 1100 ? 3 : 2;
  const big = (width - 2 * MARGIN - (columns - 1) * GAP) / columns;
  const tall = big * 0.573;
  useLayoutEffect(() => {
    const root = document.documentElement;
    const layout = {
      "board-wide": wide,
      "board-650": wide,
      "board-short": wide && tall < 230,
      "board-under-1024": !wide,
      "board-under-360": width < 360,
    };
    for (const [name, on] of Object.entries(layout))
      root.classList.toggle(name, on);
    root.style.setProperty(
      "--vw",
      `${wide ? (big * 3 + 44) / 100 : width / 100}px`,
    );
    root.style.setProperty(
      "--vh",
      `${wide ? (tall * 3 + 100) / 100 : innerHeight / 100}px`,
    );
    return () => {
      root.classList.remove(...Object.keys(layout));
      root.style.removeProperty("--vw");
      root.style.removeProperty("--vh");
    };
  }, [wide, big, tall, width]);
  return { wide, tall };
}

export default function Library({ look }: { look: LookState }) {
  const { wide, tall } = useTileSize();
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
        <h1>Tile library</h1>
        <p>
          Your picks are on the homepage. Try the new designs with Use, then
          open the homepage to see them together.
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
        <div
          key={group.name}
          className="library-group"
          data-compact={group.name === "Picked" || undefined}
        >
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
            const waiting = group.name === "Still open";
            // Tiles waiting for a pick show their latest round.
            const next =
              THIRD[id] ?? (waiting ? (SECOND[id] ?? earlierOf(id)) : []);
            // What was picked stays in view, next to anything new.
            const first = earlierOf(id).filter(
              (d) => !next.includes(d) && (open || d.id === shown),
            );
            const showOriginal =
              open || shown === "" || (waiting && !SECOND[id]);
            const designs = [
              ...next.map(draw),
              ...first.map(draw),
              ...(showOriginal ? [original] : []),
            ];
            const hidden = designsOf(id).length + 1 - designs.length;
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
        <Link className="bar-button" to="/">
          <House size={16} aria-hidden="true" />
          Homepage
        </Link>
      </div>
      {themes && <ThemePanel look={look} onClose={closeThemes} />}
    </main>
  );
}
