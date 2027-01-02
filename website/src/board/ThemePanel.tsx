// The theme panel from Coder Cards, opened from the introduction tile.
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { Dices, Moon, Plus, Redo2, RotateCcw, Sun, Undo2 } from "lucide-react";
import { Link } from "react-router-dom";
import {
  isTheme,
  THEME_IDS,
  themeName,
  themeTone,
  type ThemeId,
} from "../theme/cardTheme";
import { buttonColors, themeDots, type Mode } from "../theme/look";
import { TILES, type TileId } from "./tiles";
import type { LookState } from "../theme/useLook";

const MODES: { id: Mode; name: string; face: React.ReactNode }[] = [
  { id: "auto", name: "Auto", face: "Auto" },
  {
    id: "light",
    name: "Light page",
    face: <Sun size={15} aria-hidden="true" />,
  },
  {
    id: "dark",
    name: "Dark page",
    face: <Moon size={15} aria-hidden="true" />,
  },
];
const COLUMNS = 3;

/** The button on the introduction: a small pie of the colors on the page. */
export function ThemeButton({
  look,
  open,
  onClick,
}: {
  look: LookState;
  open: boolean;
  onClick: () => void;
}) {
  const [a, b, c, d] = buttonColors(look.theme, look.page);
  return (
    <button
      type="button"
      className="theme-button"
      aria-label="Theme"
      title="Theme"
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={onClick}
    >
      <span
        style={{
          background: `conic-gradient(${b} 25%, ${c} 0 50%, ${d} 0 75%, ${a} 0)`,
        }}
      />
    </button>
  );
}

export function ThemeCircle({
  colors: [page, ...dots],
  checked,
}: {
  colors: string[];
  checked: boolean;
}) {
  return (
    <span
      className="theme-circle"
      data-checked={checked || undefined}
      style={{ background: page }}
    >
      {dots.map((color, index) => (
        <i key={index} style={{ background: color }} />
      ))}
    </span>
  );
}

export default function ThemePanel({
  look: state,
  onClose,
  page: home,
}: {
  look: LookState;
  onClose: () => void;
  /** What can be done to the homepage's tiles. The tile library has none of it. */
  page?: {
    hint?: string;
    undo: () => void;
    redo: () => void;
    reset: () => void;
    /** Left out on a phone, where every tile is always on the page. */
    restore?: (id: TileId) => void;
  };
}) {
  const { look, mode, page, dougFound, change, setMode, setPreview } = state;
  const panel = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<{ left: number; top: number } | null>(
    null,
  );
  // Doug stays a surprise until someone presses him.
  const themes: ThemeId[] = THEME_IDS.filter(
    (id) => id !== "doug" || dougFound,
  );
  if (isTheme("draft")) themes.push("draft");
  const fixed = themeTone(look.theme) !== "auto";

  // Beside the introduction, so the tile and Doug stay in view; under the button when there is no room.
  useLayoutEffect(() => {
    const position = () => {
      const opener = document.querySelector(
        ".theme-button[aria-expanded='true']",
      );
      const button = opener?.getBoundingClientRect();
      const tile = (
        opener?.closest(".tile") ?? opener
      )?.getBoundingClientRect();
      if (!button || !tile || !panel.current) return;
      const { offsetWidth: w, offsetHeight: h } = panel.current;
      const page = document.documentElement.clientWidth;
      const beside =
        tile.right + 8 + w < page - 10
          ? tile.right + 8
          : tile.left - 8 - w > 10
            ? tile.left - 8 - w
            : null;
      const left =
        beside ?? Math.max(10, Math.min(button.right - w, page - w - 10));
      const top = Math.max(
        10,
        Math.min(
          beside === null ? button.bottom + 8 : tile.top,
          innerHeight - h - 10,
        ),
      );
      setPlace({ left: left + scrollX, top: top + scrollY });
    };
    position();
    addEventListener("resize", position);
    return () => removeEventListener("resize", position);
  }, []);

  useEffect(() => {
    const away = (event: PointerEvent) => {
      const pressed = event.target as Element;
      if (
        !panel.current?.contains(pressed) &&
        !pressed.closest(".theme-button")
      )
        onClose();
    };
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      onClose();
      document.querySelector<HTMLElement>(".theme-button")?.focus();
    };
    addEventListener("pointerdown", away, true);
    addEventListener("keydown", escape);
    return () => {
      removeEventListener("pointerdown", away, true);
      removeEventListener("keydown", escape);
    };
  }, [onClose]);
  useEffect(() => {
    panel.current
      ?.querySelector<HTMLElement>("[aria-checked=true]")
      ?.focus({ preventScroll: true });
    return () => setPreview(null);
  }, [setPreview]);

  const pick = (id: ThemeId, words = `${themeName(id)} theme`) => {
    setPreview(null);
    if (id !== look.theme) change({ theme: id, before: null }, words);
  };
  const arrows = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = {
      ArrowRight: 1,
      ArrowDown: COLUMNS,
      ArrowLeft: -1,
      ArrowUp: -COLUMNS,
    }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(themes.length - 1, index + step));
    pick(themes[next]);
    (event.currentTarget.parentElement?.children[next] as HTMLElement).focus();
  };
  const surprise = () => {
    const others = THEME_IDS.filter(
      (id) => id !== "classic" && id !== "doug" && id !== look.theme,
    );
    pick(others[Math.floor(Math.random() * others.length)], "Surprise theme");
  };

  return createPortal(
    <div
      ref={panel}
      className="theme-panel"
      role="dialog"
      aria-label="Theme"
      style={place ?? { visibility: "hidden" }}
    >
      <div className="panel-head">
        <h2>
          Theme<span> · {themeName(look.theme)}</span>
        </h2>
        <div
          className="mode-switch"
          role="group"
          aria-label="Light or dark page"
          title={
            fixed
              ? `${themeName(look.theme)} is always ${themeTone(look.theme)}`
              : undefined
          }
        >
          {MODES.map(({ id, name, face }) => (
            <button
              key={id}
              type="button"
              disabled={fixed}
              aria-label={name}
              aria-pressed={!fixed && mode === id}
              onClick={() => setMode(id)}
            >
              {face}
            </button>
          ))}
        </div>
      </div>
      <div className="theme-grid" role="radiogroup" aria-label="Theme">
        {themes.map((id, index) => {
          const checked = id === look.theme;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              onClick={() => pick(id)}
              onKeyDown={(event) => arrows(event, index)}
              // Not pointerenter: the panel can open under a still pointer, which is not a choice.
              onPointerMove={(event) =>
                event.pointerType === "mouse" && setPreview(id)
              }
              onPointerLeave={(event) =>
                event.pointerType === "mouse" && setPreview(null)
              }
            >
              <ThemeCircle colors={themeDots(id, page)} checked={checked} />
              <span>{themeName(id)}</span>
            </button>
          );
        })}
      </div>
      <button type="button" className="surprise" onClick={surprise}>
        <Dices size={16} aria-hidden="true" />
        Surprise me
      </button>
      {home && (
        <section className="panel-page" aria-labelledby="panel-page-title">
          <h2 id="panel-page-title">Tiles</h2>
          {home.hint && <p>{home.hint}</p>}
          <div className="panel-history">
            <button
              type="button"
              className="bar-button"
              disabled={!state.undoes}
              onClick={home.undo}
            >
              <Undo2 size={15} aria-hidden="true" />
              Undo
            </button>
            <button
              type="button"
              className="bar-button"
              disabled={!state.redoes}
              onClick={home.redo}
            >
              <Redo2 size={15} aria-hidden="true" />
              Redo
            </button>
            <button
              type="button"
              className="bar-button"
              disabled={state.isDefault}
              onClick={home.reset}
            >
              <RotateCcw size={15} aria-hidden="true" />
              Reset
            </button>
          </div>
          {home.restore && look.hidden.length > 0 && (
            <div className="panel-more" role="group" aria-label="More tiles">
              {look.hidden.map((id) => (
                <button
                  key={id}
                  type="button"
                  className="bar-button"
                  onClick={() => home.restore?.(id)}
                >
                  <Plus size={14} aria-hidden="true" />
                  {TILES[id].name}
                </button>
              ))}
            </div>
          )}
          {/* For choosing designs while developing. Visitors never see it. */}
          {import.meta.env.DEV && (
            <Link className="bar-button panel-library" to="/tiles">
              Tile library
            </Link>
          )}
        </section>
      )}
    </div>,
    document.body,
  );
}
