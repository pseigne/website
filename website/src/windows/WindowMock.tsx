// Mockups of the ways a tile's window could walk through its story. Not final.
import { useEffect, useRef, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { CssVars } from "../theme/look";
import type { TileId } from "../board/tiles";
import { WINDOW_IDS, WINDOWS, type WindowId } from "./content";
import { DIRECTIONS, setDirection, useDirection } from "./direction";
import Film from "./film/Film";
import "./windows.css";
import "./film/film.css";

/** Switches direction and window. Only for choosing; it goes away with the mockups. */
export function Switcher({ id }: { id: WindowId }) {
  const direction = useDirection();
  const row = useRef<HTMLDivElement>(null);
  const at = WINDOW_IDS.indexOf(id);
  // The names are a row that slides sideways when they don't all fit.
  useEffect(() => {
    const names = row.current!;
    const center = () => {
      const link = names.children[at] as HTMLElement;
      names.scrollLeft =
        link.offsetLeft - (names.clientWidth - link.offsetWidth) / 2;
    };
    const watch = new ResizeObserver(center);
    watch.observe(names);
    center();
    return () => watch.disconnect();
  }, [at]);
  useEffect(() => {
    const names = row.current!;
    // Fades whichever end has more names past it.
    const fade = () => {
      const past = names.scrollWidth - names.clientWidth - names.scrollLeft;
      names.toggleAttribute("data-before", names.scrollLeft > 2);
      names.toggleAttribute("data-after", past > 2);
    };
    const wheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      if (names.scrollWidth <= names.clientWidth) return;
      event.preventDefault();
      names.scrollLeft += event.deltaY;
    };
    const watch = new ResizeObserver(fade);
    watch.observe(names);
    names.addEventListener("scroll", fade);
    names.addEventListener("wheel", wheel, { passive: false });
    return () => {
      watch.disconnect();
      names.removeEventListener("scroll", fade);
      names.removeEventListener("wheel", wheel);
    };
  }, []);
  const step = (by: 1 | -1) => {
    const { path, name } =
      WINDOWS[WINDOW_IDS.at((at + by) % WINDOW_IDS.length)!];
    const Icon = by > 0 ? ChevronRight : ChevronLeft;
    return (
      <Link
        className="w-step"
        to={path}
        replace
        aria-label={`${by > 0 ? "Next" : "Previous"} window, ${name}`}
      >
        <Icon size={20} aria-hidden="true" />
      </Link>
    );
  };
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
        {step(-1)}
        <div ref={row}>
          {WINDOW_IDS.map((other) => (
            <Link
              key={other}
              to={WINDOWS[other].path}
              replace
              aria-current={other === id ? "page" : undefined}
            >
              {WINDOWS[other].name}
            </Link>
          ))}
        </div>
        {step(1)}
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
  }, [id]);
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
        <Film key={id} id={id} tiles={tiles} />
      </div>
      <Switcher id={id} />
    </dialog>
  );
}
