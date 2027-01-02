import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import {
  AnimatePresence,
  domAnimation,
  LazyMotion,
  useReducedMotion,
} from "motion/react";
import type { MotionStyle } from "motion/react";
import * as m from "motion/react-m";
import { Trash2 } from "lucide-react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { useLiveTiles } from "../library/live";
import ThemePanel, { ThemeButton } from "../board/ThemePanel";
import {
  arrange,
  clampRect,
  COLS,
  FIT_ROWS,
  homeBoard,
  rowsOf,
} from "../board/grid";
import { TILE_IDS, TILES, type Rect, type TileId } from "../board/tiles";
import { useBoardPointer, type Box, type Plan } from "../board/useBoardPointer";
import type { LookState } from "../theme/useLook";
import { homeTiles } from "./homeTiles";
import { Room } from "../library/more";
import { chosenFor, designsOf, usePicks } from "../library";
import Welcome from "../components/Welcome";
import { LAYOUTS, VISITORS, type VisitorId } from "../board/visitors";
import { PEEK, STRIP, type Choices } from "../options/choices";
import MoreTiles from "../options/MoreTiles";
import {
  DougAsks,
  FloatButton,
  OfferOnce,
  SideColors,
} from "../options/ThemePlace";
import { visitorLook } from "../theme/useLook";
import Shelves from "../phone/Shelves";

gsap.registerPlugin(useGSAP);

const GAP = 10;
const MARGIN = 12;
/** The board needs at least this much width; narrower windows get the phone layout. */
const MIN_WIDTH = { mouse: 600, touch: 1000 };
/** Windows narrower than this show the whole board scaled down. */
const DESIGN_WIDTH = 1280;
/** The board fits its rows to the window, down to this height; then the page scrolls. */
const MIN_HEIGHT = 600;
const EDGES = ["n", "e", "s", "w", "ne", "nw", "sw", "se"];
const SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 34,
  mass: 0.9,
} as const;
const STILL = { duration: 0, delay: 0 };
/** Tiles that come in bubble up a little past their size. */
const BUBBLE = { type: "spring", stiffness: 420, damping: 21 } as const;
/** Scrolls to the topic one of Doug's buttons is about. */
function goToShelf(id: VisitorId) {
  const shelf = document.getElementById(
    `shelf-${id === "all" ? "design" : id}`,
  );
  if (!shelf) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  scrollBy({
    top: shelf.getBoundingClientRect().top - 70,
    behavior: still ? "auto" : "smooth",
  });
}
const same = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);

function useWindowSize() {
  const read = () =>
    [document.documentElement.clientWidth, innerHeight] as const;
  const [size, setSize] = useState(read);
  useEffect(() => {
    const update = () => setSize(read());
    addEventListener("resize", update);
    return () => removeEventListener("resize", update);
  }, []);
  return size;
}

/** Older tiles are drawn at the size they were designed for, then zoomed to
    fit. The library's designs adjust to their size on their own. */
function zoomOf(id: TileId, w: number, h: number, fits: boolean) {
  if (fits) return 1;
  const [, , homeW, homeH] = TILES[id].home;
  return Math.max(0.74, Math.min(1.75, w / homeW, h / homeH));
}

export default function Home({
  look: state,
  choices,
}: {
  look: LookState;
  /** Only at /#/options, where they are being compared. */
  choices?: Choices;
}) {
  const { change, undo, redo } = state;
  useLiveTiles();
  // The answer being pointed at in the welcome, shown but not saved.
  const [peek, setPeek] = useState<VisitorId | null>(null);
  const look = useMemo(
    () => (peek ? { ...state.look, ...visitorLook(peek) } : state.look),
    [peek, state.look],
  );
  const page = useRef<HTMLElement>(null);
  const [toast, setToast] = useState<{
    text: string;
    canUndo: boolean;
    key: number;
  } | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const closePanel = useCallback(() => setPanelOpen(false), []);

  const place = choices?.place ?? "button";
  const more = choices?.more ?? "panel";
  const [asks, setAsks] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const [windowW, innerH] = useWindowSize();
  const windowH =
    innerH -
    (choices ? STRIP : 0) -
    (more === "scroll" || more === "drawer" ? PEEK : 0);
  const [touch] = useState(() => matchMedia("(pointer: coarse)").matches);
  const reduced = useReducedMotion();
  const wide = windowW >= (touch ? MIN_WIDTH.touch : MIN_WIDTH.mouse);
  // The first tiles are already in place; only ones added later fade in.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setSettled(wide));
    return () => cancelAnimationFrame(frame);
  }, [wide]);
  const scale = wide ? Math.min(1, windowW / DESIGN_WIDTH) : 1;
  const viewW = windowW / scale;
  // The margins are not scaled, so they come off the window first.
  const roomH = (windowH - 2 * MARGIN) / scale + 2 * MARGIN;
  const viewH = wide ? Math.max(MIN_HEIGHT, roomH) : windowH;

  const shown = useMemo(
    () => TILE_IDS.filter((id) => !look.hidden.includes(id)),
    [look.hidden],
  );
  const board = useMemo(() => look.board ?? homeBoard(), [look.board]);
  const [asking, setAsking] = useState(() => {
    // A link straight to a window shows that window, not the question.
    if (!/^#?\/?$/.test(location.hash)) return false;
    try {
      return !localStorage.getItem("portfolio-visitor-met");
    } catch {
      return true;
    }
  });
  useEffect(() => {
    if (asking) return;
    try {
      localStorage.setItem("portfolio-visitor-met", "1");
    } catch {
      /* It asks again next time. */
    }
  }, [asking]);
  const say = (text: string, canUndo = false) =>
    setToast((last) => ({ text, canUndo, key: (last?.key ?? 0) + 1 }));
  // With no menu bar to say so, mention once that the tiles move.
  const doneAsking = () => {
    setPeek(null);
    setAsking(false);
    if (asking && wide)
      say(
        touch
          ? "Hold any tile to move it."
          : "Drag any tile to move it. Pull an edge to resize.",
      );
  };
  const meet = (id: VisitorId) => {
    doneAsking();
    if (id === state.look.visitor) return;
    change(visitorLook(id), `Showing ${VISITORS[id].short.toLowerCase()}`);
  };
  // On a phone every topic is already on the page, so Doug's buttons go there.
  const onVisitor = (id: VisitorId) => {
    if (!wide) goToShelf(id);
    meet(id);
  };
  const rows = rowsOf(board);
  const boardW = (windowW - 2 * MARGIN) / scale;
  const cellW = (boardW + GAP) / COLS;
  const cellH =
    (viewH - 2 * MARGIN + GAP) / Math.min(FIT_ROWS, Math.max(3, rows));
  const boxOf = ([x, y, w, h]: Rect): Box => ({
    left: x * cellW,
    top: y * cellH,
    width: w * cellW - GAP,
    height: h * cellH - GAP,
  });

  // The tiles' styles follow the board's size, not the window's: see board.css.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const layout = {
      "board-wide": wide,
      "board-short": wide && viewH <= 800,
      "board-650": wide || windowW >= 650,
      "board-under-1024": !wide && windowW < 1024,
      "board-under-360": !wide && windowW < 360,
    };
    for (const [name, on] of Object.entries(layout))
      root.classList.toggle(name, on);
    root.style.setProperty("--vw", `${viewW / 100}px`);
    root.style.setProperty("--vh", `${viewH / 100}px`);
    return () => {
      root.classList.remove(...Object.keys(layout));
      root.style.removeProperty("--vw");
      root.style.removeProperty("--vh");
    };
  }, [wide, viewW, viewH, windowW]);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".tile", {
          y: 12,
          opacity: 0,
          stagger: 0.025,
          duration: 0.5,
          ease: "power2.out",
          // Not "all": tiles keep what you dragged in their own style.
          clearProps: "transform,translate,rotate,scale,opacity",
        });
      });
      return () => media.revert();
    },
    { scope: page },
  );

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);
  const undoAndSay = () => {
    if (!state.undoes) return;
    say(`Undid: ${state.undoes}`);
    undo();
  };
  const redoAndSay = () => {
    if (!state.redoes) return;
    say(`Redid: ${state.redoes}`);
    redo();
  };

  const plan = (id: TileId, rect: Rect): Plan | null => {
    const [, , w, h] = rect;
    const [, , wasW, wasH] = board[id]!;
    const sized =
      w === wasW && h === wasH ? look.sized : { ...look.sized, [id]: [w, h] };
    const next = arrange(shown, board, sized, { id, rect });
    return next && { board: next, sized, rect };
  };
  const drop = (id: TileId, next: Plan, resized: boolean) => {
    const words = `${TILES[id].name} ${resized ? "resized" : "moved"}`;
    change(
      {
        board: same(next.board, LAYOUTS.all) ? null : next.board,
        sized: next.sized,
      },
      words,
    );
    say(words, true);
  };
  const hide = (id: TileId) => {
    const next = arrange(
      shown.filter((other) => other !== id),
      board,
      look.sized,
    );
    if (id === "intro" || !next) return;
    const words = `${TILES[id].name} hidden`;
    change({ hidden: [...look.hidden, id], board: next }, words);
    say(words, true);
  };
  const restore = (id: TileId) => {
    const hidden = look.hidden.filter((other) => other !== id);
    const next = arrange(
      TILE_IDS.filter((other) => !hidden.includes(other)),
      { ...board, [id]: TILES[id].home },
      look.sized,
    );
    if (!next) return;
    const words = `${TILES[id].name} added`;
    change({ hidden, board: same(next, homeBoard()) ? null : next }, words);
    say(words, true);
  };
  const reset = () => {
    state.reset();
    setPanelOpen(false);
    say("Page reset", true);
  };

  const { active, bin } = useBoardPointer({
    enabled: wide,
    geometry: { cellW, cellH, gap: GAP, scale },
    rows,
    boxOf: (id) => boxOf(board[id]!),
    rectOf: (id) => board[id]!,
    plan,
    onStart: () => {
      setToast(null);
      setPanelOpen(false);
    },
    onDrop: drop,
    onHide: hide,
  });

  const nudge = (event: KeyboardEvent, id: TileId) => {
    if (event.key === "Delete" || event.key === "Backspace") {
      hide(id);
      return;
    }
    const step = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[event.key];
    if (!step) return;
    event.preventDefault();
    const [x, y, w, h] = board[id]!;
    const [dx, dy] = step;
    const resize = event.shiftKey;
    const rect = clampRect(
      id,
      resize ? [x, y, w + dx, h + dy] : [x + dx, y + dy, w, h],
      rows,
    );
    const next = same(rect, board[id]) ? null : plan(id, rect);
    if (!next) return;
    drop(id, next, resize);
    say(
      `${TILES[id].name} ${resize ? `resized to ${rect[2]} by ${rect[3]}` : `moved to column ${rect[0] + 1}, row ${rect[1] + 1}`}`,
    );
  };

  useEffect(() => {
    const shortcuts = (event: globalThis.KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (
        !(event.metaKey || event.ctrlKey) ||
        event.altKey ||
        (key !== "z" && key !== "y")
      )
        return;
      // Leave undo alone in a dialog or a text field.
      if ((event.target as Element).closest?.("dialog, input, textarea"))
        return;
      event.preventDefault();
      if (event.shiftKey || key === "y") redoAndSay();
      else undoAndSay();
    };
    addEventListener("keydown", shortcuts);
    return () => removeEventListener("keydown", shortcuts);
  });

  const picks = usePicks();
  const themes = {
    look: state,
    open: panelOpen,
    onOpen: () => setPanelOpen(!panelOpen),
  };
  const controls = {
    themeButton:
      place === "doug" ? (
        asks && <DougAsks {...themes} />
      ) : place === "side" ? (
        <SideColors {...themes} />
      ) : place === "float" ? null : (
        <ThemeButton look={state} open={panelOpen} onClick={themes.onOpen} />
      ),
    onDoug: place === "doug" ? () => setAsks(!asks) : state.pressDoug,
    visitor: look.visitor,
    onVisitor,
  };
  const tiles = homeTiles(controls);
  const fits = new Set<TileId>(["photo"]);
  const grows = new Set<TileId>();
  // The chosen design for each tile, or the one picked in the tile library.
  for (const id of Object.keys(tiles) as TileId[]) {
    const design = designsOf(id).find((d) => d.id === chosenFor(id, picks));
    if (!design) continue;
    tiles[id] = design.render(controls);
    fits.add(id);
    if (design.grows) grows.add(id);
  }
  const cellClass = (id: TileId) => (state.tiles[id] ? "cell themed" : "cell");
  // For a moment after the visitor changes, tiles set off one after the other from the top
  // left. Moving one by hand keeps the others quick.
  const [set, setSet] = useState({ visitor: look.visitor, moving: false });
  if (set.visitor !== look.visitor)
    setSet({ visitor: look.visitor, moving: true });
  useEffect(() => {
    if (!set.moving) return;
    const timer = setTimeout(
      () => setSet((now) => ({ ...now, moving: false })),
      900,
    );
    return () => clearTimeout(timer);
  }, [set]);
  /** Where the More work tile opens the missing tiles. */
  const openMore = (event: MouseEvent) => {
    if (
      more !== "gallery" ||
      !(event.target as Element).closest("[data-tile=projects] a")
    )
      return;
    event.preventDefault();
    event.stopPropagation();
    setMoreOpen(true);
  };
  const count = more === "gallery" && look.hidden.length > 0 && (
    <span className="o-count">+{look.hidden.length}</span>
  );
  const current = active?.plan?.board ?? board;
  const stageH = Math.max(rows, rowsOf(current)) * cellH - GAP;
  const move = reduced ? STILL : SPRING;

  return (
    <LazyMotion features={domAnimation} strict>
      {wide ? (
        <main
          ref={page}
          id="main-content"
          tabIndex={-1}
          style={{ height: stageH * scale }}
          onClickCapture={openMore}
        >
          <div
            className="bento-grid board free"
            style={{
              width: boardW,
              height: stageH,
              transform: scale < 1 ? `scale(${scale})` : undefined,
            }}
          >
            {active?.plan && (
              <m.div
                className="drop-slot"
                initial={false}
                animate={boxOf(active.plan.rect)}
                transition={move}
              />
            )}
            <AnimatePresence>
              {shown.map((id) => {
                const held = active?.id === id ? active : null;
                const rect = current[id]!;
                const [, , w, h] = rect;
                const box = held?.free ?? boxOf(rect);
                const turn = set.moving ? (rect[0] + rect[1]) * 0.018 : 0;
                const place = reduced ? STILL : { ...SPRING, delay: turn };
                const bubble = reduced
                  ? STILL
                  : { ...BUBBLE, delay: set.moving ? 0.1 + turn * 2 : 0 };
                return (
                  <m.div
                    key={id}
                    data-tile={id}
                    data-w={w}
                    data-h={h}
                    className={held ? `${cellClass(id)} held` : cellClass(id)}
                    style={
                      {
                        ...state.tiles[id],
                        "--zoom": zoomOf(id, w, h, fits.has(id)),
                        transformOrigin:
                          held && !held.edge ? held.origin : undefined,
                      } as MotionStyle
                    }
                    // Not "false": in development, Motion then puts tiles back
                    // where they first were on every later change.
                    initial={
                      reduced || !settled
                        ? { ...box, opacity: 1, scale: 1 }
                        : { ...box, opacity: 0, scale: 0.5 }
                    }
                    animate={{
                      ...box,
                      opacity: held?.overBin ? 0.75 : 1,
                      scale: held?.overBin ? 0.45 : 1,
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.5,
                      zIndex: 0,
                      transition: {
                        duration: reduced ? 0 : 0.2,
                        ease: "easeIn",
                        delay: reduced ? 0 : turn / 2,
                      },
                    }}
                    transition={
                      held
                        ? { ...STILL, scale: move, opacity: move }
                        : {
                            ...place,
                            scale: bubble,
                            opacity: { duration: 0.18, delay: bubble.delay },
                          }
                    }
                  >
                    {id === "projects" && count}
                    <div className="cell-body">
                      {fits.has(id) ? (
                        <Room id={id} w={w} h={h} grows={grows.has(id)}>
                          {tiles[id]}
                        </Room>
                      ) : (
                        tiles[id]
                      )}
                    </div>
                    {EDGES.map((edge) => (
                      <span
                        key={edge}
                        className="edge"
                        data-edge={edge}
                        aria-hidden="true"
                      />
                    ))}
                    <button
                      className="tile-keys"
                      aria-label={`Arrange ${TILES[id].name}. Arrow keys move it, Shift and arrow keys resize it${id === "intro" ? "" : ", Delete hides it"}.`}
                      onKeyDown={(event) => nudge(event, id)}
                    >
                      Arrow keys move, Shift resizes
                    </button>
                  </m.div>
                );
              })}
            </AnimatePresence>
          </div>
        </main>
      ) : (
        <main ref={page} id="main-content" tabIndex={-1} className="phone">
          <Shelves
            visitor={look.visitor}
            tile={(id, size) => (
              <div
                key={id}
                data-tile={id}
                className={cellClass(id)}
                style={
                  {
                    ...state.tiles[id],
                    ...(size && { "--w": size[0], "--h": size[1] }),
                  } as CSSProperties
                }
              >
                <div className="cell-body">{tiles[id]}</div>
              </div>
            )}
          />
        </main>
      )}

      {place === "once" && <OfferOnce {...themes} />}
      {place === "float" && <FloatButton {...themes} />}
      {/* On a phone every tile is already on a shelf. */}
      {choices && wide && (
        <MoreTiles
          more={more}
          look={state}
          ids={look.hidden}
          wide={wide}
          controls={controls}
          cell={{ h: cellH, scale }}
          onAdd={restore}
          open={moreOpen}
          onOpen={setMoreOpen}
        />
      )}
      {active && !active.edge && active.id !== "intro" && (
        <div
          ref={bin}
          className="board-bin"
          data-over={active.overBin || undefined}
        >
          <Trash2 size={21} strokeWidth={2.4} aria-hidden="true" />
          {active.overBin ? "Release to hide" : "Drag here to hide"}
        </div>
      )}
      {/* On a phone, Doug asks in the first tile. */}
      {asking && wide && (
        <Welcome
          visitor={look.visitor}
          onPreview={setPeek}
          onPick={meet}
          onClose={doneAsking}
        />
      )}
      {panelOpen && (
        <ThemePanel
          look={state}
          onClose={closePanel}
          page={{
            hint: !wide
              ? undefined
              : touch
                ? "Hold a tile to move it."
                : "Drag tiles to move them. Pull an edge to resize.",
            undo: undoAndSay,
            redo: redoAndSay,
            reset,
            restore: wide ? restore : undefined,
          }}
        />
      )}
      {toast && !active && (
        <div className="board-toast" role="status" key={toast.key}>
          <span>{toast.text}</span>
          {toast.canUndo && (
            <button
              onClick={() => {
                undo();
                setToast(null);
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </LazyMotion>
  );
}
