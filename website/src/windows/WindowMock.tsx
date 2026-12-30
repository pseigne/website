// Mockups of the ways a tile's window could walk through its story. Not final.
import { useEffect, useRef, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import type { CssVars } from "../theme/look";
import type { TileId } from "../board/tiles";
import { NEW_WINDOWS, WINDOW_IDS, WINDOWS, type WindowId } from "./content";
import { DIRECTIONS, setDirection, useDirection } from "./direction";
import Scroll from "./Scroll";
import Film from "./film/Film";
import "./windows.css";
import "./film/film.css";

/** Switches direction and window. Only for choosing; it goes away with the mockups. */
export function Switcher({ id }: { id: WindowId }) {
  const direction = useDirection();
  return (
    <div className="w-switch">
      <div role="group" aria-label="Design">
        {DIRECTIONS.map((name, i) => (
          <button
            key={name}
            aria-pressed={i === direction}
            onClick={() => setDirection(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <nav aria-label="Window">
        {WINDOW_IDS.map((other) => (
          <Link
            key={other}
            to={WINDOWS[other].path}
            replace
            aria-current={other === id ? "page" : undefined}
            ref={(link) => {
              // On a phone the names are a row that slides sideways.
              if (other !== id) return;
              requestAnimationFrame(() => {
                const row = link?.parentElement;
                if (row)
                  row.scrollLeft =
                    link.offsetLeft - (row.clientWidth - link.offsetWidth) / 2;
              });
            }}
          >
            {WINDOWS[other].name}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export default function WindowMock({
  id,
  tiles,
  onClose,
}: {
  id: WindowId;
  tiles: Partial<Record<TileId, CssVars>>;
  onClose: () => void;
}) {
  const direction = useDirection();
  const dialog = useRef<HTMLDialogElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    const trigger = document.activeElement as HTMLElement | null;
    const from = trigger?.closest(".cell")?.getBoundingClientRect();
    const overflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    // The window grows out of the tile that was pressed.
    if (from && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const to = sheet.current!.getBoundingClientRect();
      const x = from.x + from.width / 2 - (to.x + to.width / 2);
      const y = from.y + from.height / 2 - (to.y + to.height / 2);
      sheet.current!.animate(
        [
          {
            transform: `translate(${x}px, ${y}px) scale(${from.width / to.width}, ${from.height / to.height})`,
            opacity: 0.3,
          },
          { transform: "none", opacity: 1 },
        ],
        { duration: 340, easing: "cubic-bezier(.2,.8,.2,1)" },
      );
    }
    return () => {
      element.close();
      document.body.style.overflow = overflow;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    sheet.current?.scrollTo({ top: 0 });
    dialog.current
      ?.querySelector<HTMLElement>("#window-title")
      ?.focus({ preventScroll: true });
  }, [id, direction]);
  const Direction = NEW_WINDOWS.includes(id)
    ? Film
    : [Scroll, Scroll, Film][direction];
  // Not every window has a tile of its own on the homepage.
  const theme = (tiles as Record<string, CssVars | undefined>)[id];
  return (
    <dialog
      ref={dialog}
      className="w-dialog"
      aria-labelledby="window-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialog.current) onClose();
      }}
    >
      <div
        ref={sheet}
        className="w-sheet"
        data-window={id}
        data-direction={direction}
        data-themed={theme ? "" : undefined}
        style={
          theme &&
          (Object.fromEntries(
            Object.entries(theme).map(([name, value]) => [
              name.replace("--", "--tile-"),
              value,
            ]),
          ) as CSSProperties)
        }
      >
        <button className="w-close" onClick={onClose} aria-label="Close">
          <X size={20} aria-hidden="true" />
        </button>
        <Direction key={id} id={id} />
      </div>
      <Switcher id={id} />
    </dialog>
  );
}
