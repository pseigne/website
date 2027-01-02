import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useState,
  useSyncExternalStore,
} from "react";
import { arrange, homeBoard, type Board, type Sized } from "../board/grid";
import {
  isTile,
  TILE_IDS,
  TILES,
  type Rect,
  type TileId,
} from "../board/tiles";
import { showAddress, visitorAt } from "../board/address";
import { LAYOUTS, type VisitorId } from "../board/visitors";
import { currentId, isTheme, type ThemeId } from "./cardTheme";
import { useThemeEdits } from "./edits";
import { pageMode, pageVars, tileVars, type Mode } from "./look";

/** Everything a visitor can change about the homepage. Undo covers all of it. */
export type Look = {
  theme: ThemeId;
  visitor: VisitorId;
  /** The theme to go back to when Doug is pressed again. */
  before: ThemeId | null;
  hidden: TileId[];
  /** null while the tiles stand in their usual places. */
  board: Board | null;
  sized: Sized;
};
export type LookPatch = Partial<Look>;

/** The tiles, places and sizes one kind of visitor starts with. */
export function visitorLook(visitor: VisitorId) {
  const board = LAYOUTS[visitor];
  const sized: Sized = {};
  for (const id of Object.keys(board) as TileId[]) {
    const [, , w, h] = board[id]!;
    const [, , homeW, homeH] = TILES[id].home;
    if (w !== homeW || h !== homeH) sized[id] = [w, h];
  }
  return {
    visitor,
    hidden: TILE_IDS.filter((id) => !board[id]),
    board: visitor === "all" ? null : board,
    sized,
  };
}
const DEFAULT: Look = {
  theme: "classic",
  before: null,
  ...visitorLook("all"),
};
// index.html reads the first two before the first paint.
const LOOK_KEY = "portfolio-look";
const MODE_KEY = "portfolio-theme";
const DOUG_KEY = "portfolio-doug-found";

const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string | null) => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* The look still works for this visit. */
  }
};

const isCells = (value: unknown, length: number): value is number[] =>
  Array.isArray(value) &&
  value.length === length &&
  value.every(Number.isInteger);
const entries = (value: unknown, length: number) =>
  Object.fromEntries(
    Object.entries(value && typeof value === "object" ? value : {}).filter(
      ([id, cells]) => isTile(id) && isCells(cells, length),
    ),
  );

function loadLook(): Look {
  let saved: Record<string, unknown>;
  try {
    saved = JSON.parse(read(LOOK_KEY) ?? "{}") ?? {};
  } catch {
    saved = {};
  }
  saved.theme = currentId(saved.theme);
  saved.before = currentId(saved.before);
  // Saved on another version of the page: keep the theme, show this one's tiles.
  const visitor = visitorAt();
  if (saved.visitor !== visitor)
    return {
      ...DEFAULT,
      ...visitorLook(visitor),
      theme: isTheme(saved.theme) ? saved.theme : "classic",
      before: isTheme(saved.before) ? saved.before : null,
    };
  let hidden: TileId[] = Array.isArray(saved.hidden)
    ? saved.hidden.filter(isTile).filter((id) => id !== "intro")
    : [];
  const sized = entries(saved.sized, 2) as Sized;
  let board: Board | null = saved.board
    ? (entries(saved.board, 4) as Board)
    : null;
  // The brand guide took the place of the old "Design rules" tile.
  const old = (saved.board as Record<string, unknown> | null)?.system;
  if (board && isCells(old, 4) && hidden.includes("neon")) {
    board.neon = old as Rect;
    const size = (saved.sized as Record<string, unknown> | null)?.system;
    if (isCells(size, 2)) sized.neon = size as Sized["neon"];
    else delete sized.neon;
    hidden = hidden.filter((id) => id !== "neon");
  }
  const shown = TILE_IDS.filter((id) => !hidden.includes(id));
  // Saved before a tile was added or removed: keep the arrangement and close the gaps.
  if (hidden.length || board) {
    const matches =
      board &&
      Object.keys(saved.board as object).every(isTile) &&
      shown.every((id) => board![id]) &&
      Object.keys(board).length === shown.length;
    if (!matches) board = arrange(shown, { ...homeBoard(), ...board }, sized);
  }
  return {
    theme: isTheme(saved.theme) ? saved.theme : "classic",
    before: isTheme(saved.before) ? saved.before : null,
    visitor,
    hidden,
    board,
    sized,
  };
}

function loadMode(): Mode {
  const saved = read(MODE_KEY);
  return saved === "light" || saved === "dark" ? saved : "auto";
}

const systemDark = () => window.matchMedia("(prefers-color-scheme: dark)");
const watchSystem = (notify: () => void) => {
  const media = systemDark();
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};

type Step = { look: Look; words: string };
type State = { look: Look; past: Step[]; future: Step[] };
type Action =
  | { type: "undo" | "redo" | "doug" }
  | { type: "change"; patch: LookPatch; words: string };

const same = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);

function reducer(state: State, action: Action): State {
  const { look, past, future } = state;
  if (action.type === "undo") {
    const last = past.at(-1);
    return last
      ? {
          look: last.look,
          past: past.slice(0, -1),
          future: [{ look, words: last.words }, ...future],
        }
      : state;
  }
  if (action.type === "redo") {
    const [next, ...later] = future;
    return next
      ? {
          look: next.look,
          past: [...past, { look, words: next.words }],
          future: later,
        }
      : state;
  }
  let next: Look;
  if (action.type === "change") next = { ...look, ...action.patch };
  else if (look.theme === "doug")
    next = { ...look, theme: look.before ?? "classic", before: null };
  else next = { ...look, theme: "doug", before: look.theme };
  const words = action.type === "change" ? action.words : "Doug’s yellow";
  return same(next, look)
    ? state
    : { look: next, past: [...past, { look, words }], future: [] };
}

/** The visitor's look, its history, and the colors it puts on the page. */
export function useLook() {
  const [{ look, past, future }, dispatch] = useReducer(reducer, null, () => ({
    look: loadLook(),
    past: [],
    future: [],
  }));
  const [mode, setMode] = useState(loadMode);
  const [preview, setPreview] = useState<ThemeId | null>(null);
  const [dougFound, setDougFound] = useState(() => read(DOUG_KEY) !== null);
  const isSystemDark = useSyncExternalStore(
    watchSystem,
    () => systemDark().matches,
  );

  const theme = preview ?? look.theme;
  const page = pageMode(mode, isSystemDark);
  const edits = useThemeEdits();
  // `edits` is what resolveTheme reads, so a change there draws the theme again.
  const [vars, tiles] = useMemo(
    () => [pageVars(theme, page), tileVars(theme, page)],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme, page, edits],
  );

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = page;
    root.classList.toggle("themed-page", theme !== "classic");
    // Also clears the background index.html sets before the first paint.
    root.style.removeProperty("--canvas");
    for (const [name, value] of Object.entries(vars))
      root.style.setProperty(name, value);
    // The browser's own bar on a phone.
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute(
        "content",
        getComputedStyle(root).getPropertyValue("--canvas").trim(),
      );
    return () => {
      for (const name of Object.keys(vars)) root.style.removeProperty(name);
    };
  }, [page, theme, vars]);

  useEffect(() => {
    const paint =
      look.theme === "classic"
        ? undefined
        : {
            light: pageVars(look.theme, "light")["--canvas"],
            dark: pageVars(look.theme, "dark")["--canvas"],
          };
    write(
      LOOK_KEY,
      same(look, DEFAULT) ? null : JSON.stringify({ ...look, paint }),
    );
  }, [look, edits]);
  useEffect(() => showAddress(look.visitor), [look.visitor]);
  useEffect(() => write(MODE_KEY, mode === "auto" ? null : mode), [mode]);

  const change = useCallback(
    (patch: LookPatch, words: string) =>
      dispatch({ type: "change", patch, words }),
    [],
  );
  const undo = useCallback(() => dispatch({ type: "undo" }), []);
  const redo = useCallback(() => dispatch({ type: "redo" }), []);
  const reset = useCallback(
    () => change({ ...DEFAULT, ...visitorLook(look.visitor) }, "Page reset"),
    [change, look.visitor],
  );
  const pressDoug = useCallback(() => {
    setPreview(null);
    dispatch({ type: "doug" });
    setDougFound(true);
    write(DOUG_KEY, "1");
  }, []);

  return {
    look,
    theme,
    page,
    mode,
    tiles,
    dougFound,
    /** What the next undo and redo would act on, in words. */
    undoes: past.at(-1)?.words,
    redoes: future[0]?.words,
    isDefault: same(look, { ...DEFAULT, ...visitorLook(look.visitor) }),
    change,
    undo,
    redo,
    reset,
    setMode,
    setPreview,
    pressDoug,
  };
}
export type LookState = ReturnType<typeof useLook>;
