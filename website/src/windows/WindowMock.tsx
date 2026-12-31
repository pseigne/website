// The window a tile opens, and the list of all the others.
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronLeft, ChevronRight, PanelLeft, X } from "lucide-react";
import type { CssVars } from "../theme/look";
import type { TileId } from "../board/tiles";
import { WINDOW_IDS, WINDOWS, type WindowId } from "./content";
import { hasRoom, useRoom } from "./room";
import Sidebar from "./Sidebar";
import Film from "./film/Film";
import "./windows.css";
import "./film/film.css";

const Step = ({ id, by }: { id: WindowId; by: 1 | -1 }) => {
  const { state } = useLocation();
  const at = WINDOW_IDS.indexOf(id) + by;
  const { path, name } = WINDOWS[WINDOW_IDS.at(at % WINDOW_IDS.length)!];
  const Icon = by > 0 ? ChevronRight : ChevronLeft;
  return (
    <Link
      to={path}
      replace
      state={state}
      aria-label={`${by > 0 ? "Next" : "Previous"} project, ${name}`}
    >
      <Icon size={20} aria-hidden="true" />
    </Link>
  );
};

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
  const list = useRef<HTMLElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const { state } = useLocation();
  // A tile opens one window by itself. All projects and direct links come with the list.
  const [listed, setListed] = useState<boolean>(
    () => state?.list || (!state?.fromPortfolio && hasRoom()),
  );
  const room = useRoom();
  const over = listed && !room;
  /** How far the film was before the list changed the window's size. */
  const kept = useRef<number | null>(null);
  const toggle = (next: boolean) => {
    const { scrollTop, clientHeight } = sheet.current!;
    kept.current = scrollTop / clientHeight;
    setListed(next);
  };
  useLayoutEffect(() => {
    if (kept.current === null) return;
    const element = sheet.current!;
    element.scrollTop = kept.current * element.clientHeight;
    kept.current = null;
    if (listed)
      list.current!.querySelector<HTMLElement>("[aria-current]")!.focus();
    else opener.current!.focus({ preventScroll: true });
  }, [listed]);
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
    // Keeps the open one in sight when the list is longer than the window.
    list.current
      ?.querySelector("[aria-current]")
      ?.scrollIntoView({ block: "nearest" });
  }, [id]);
  // Not every window has a tile of its own on the homepage.
  const theme = (tiles as Record<string, CssVars | undefined>)[id];
  return (
    <dialog
      ref={dialog}
      className="w-dialog"
      data-list={listed ? (over ? "over" : "beside") : undefined}
      aria-labelledby="window-title"
      onCancel={(event) => {
        event.preventDefault();
        if (over) toggle(false);
        else onClose();
      }}
      onClick={(event) => {
        if (event.target === dialog.current) onClose();
      }}
    >
      {listed && (
        <Sidebar
          id={id}
          ref={list}
          onPick={() => over && setListed(false)}
          onHide={() => toggle(false)}
        />
      )}
      {over && <div className="w-shade" onClick={() => toggle(false)} />}
      <div
        ref={sheet}
        inert={over}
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
      {(!listed || over) && (
        <div className="w-bar" inert={over}>
          <Step id={id} by={-1} />
          <button ref={opener} onClick={() => toggle(true)}>
            <PanelLeft size={18} aria-hidden="true" /> All projects
          </button>
          <Step id={id} by={1} />
        </div>
      )}
    </dialog>
  );
}
