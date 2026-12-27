// Every homepage tile next to four other ways to design it. Open it at /#/tiles.
import { useCallback, useLayoutEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy, House } from "lucide-react";
import ThemePanel, { ThemeButton } from "../board/ThemePanel";
import { TILES, type TileId } from "../board/tiles";
import type { VisitorId } from "../board/visitors";
import { homeTiles } from "../pages/homeTiles";
import type { LookState } from "../theme/useLook";
import { clearPicks, DESIGNS, pick, usePicks } from ".";
import "./library.css";

const GROUPS: { name: string; tiles: TileId[] }[] = [
  { name: "Me", tiles: ["intro", "photo", "education", "places", "athletics"] },
  {
    name: "Design work",
    tiles: ["coder", "neon", "redesign", "process", "system", "syllabus"],
  },
  {
    name: "Data work",
    tiles: ["songs", "study", "ballot", "methods", "tracker"],
  },
  {
    name: "Quick links",
    tiles: ["paces", "projects", "tools", "resume", "socials", "contact"],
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
  const chosen = (Object.keys(picks) as TileId[]).map(
    (id) =>
      `${TILES[id].name}: ${DESIGNS[id].find((d) => d.id === picks[id])!.name}`,
  );
  const copy = () =>
    navigator.clipboard.writeText(chosen.join("\n")).then(
      () => setCopied(true),
      () => setCopied(false),
    );

  return (
    <main id="main-content" tabIndex={-1} className="library">
      <header className="library-top">
        <h1>Tile library</h1>
        <p>
          Every homepage tile, with four other ways to design it. Pick the ones
          you like and see them together on the homepage.
        </p>
        <nav aria-label="Tiles">
          {GROUPS.map((group) => (
            <div key={group.name}>
              <b>{group.name}</b>
              {group.tiles.map((id) => (
                <button
                  key={id}
                  data-picked={!!picks[id] || undefined}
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
      {GROUPS.flatMap((group) => group.tiles).map((id) => {
        const [w, h] = sizeOf(id);
        const [, , homeW, homeH] = TILES[id].home;
        const designs = [
          {
            id: "",
            name: "Current",
            why: "What the homepage has today.",
            tile: current[id],
          },
          ...DESIGNS[id].map((d) => ({ ...d, tile: d.render(controls) })),
        ];
        const shown = picks[id] ?? "";
        return (
          <section
            key={id}
            id={`tile-${id}`}
            className="library-row"
            data-w={w}
            data-h={h}
            aria-label={TILES[id].name}
          >
            <h2>{TILES[id].name}</h2>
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
      <div className="library-bar">
        <ThemeButton
          look={look}
          open={themes}
          onClick={() => setThemes(!themes)}
        />
        <span role="status">
          {chosen.length
            ? `${chosen.length} new ${chosen.length === 1 ? "design" : "designs"}`
            : "All current"}
        </span>
        {chosen.length > 0 && (
          <>
            <button className="bar-button" onClick={copy}>
              <Copy size={16} aria-hidden="true" />
              {copied ? "Copied" : "Copy my picks"}
            </button>
            <button className="bar-button" onClick={clearPicks}>
              Clear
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
