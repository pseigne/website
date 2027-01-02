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
import { bringBack, passBy, popBack, popOut } from "../motion";
import { isBeside, isSheet, useSheet } from "../sheet";
import type { CssVars } from "../theme/look";
import type { TileId } from "../board/tiles";
import { WINDOW_IDS, WINDOWS, type WindowId } from "./content";
import { hasRoom, useRoom } from "./room";
import Sidebar from "./Sidebar";
import Film from "./film/Film";
import "./windows.css";
import "../sheet.css";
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
  const [first] = useState(id);
  const opened = useRef(id);
  const gone = useRef(false);
  const closing = useRef(false);
  const close = (speed = 0) => {
    if (closing.current) return;
    closing.current = true;
    popBack(
      dialog.current!,
      sheet.current!,
      () => {
        // The browser's back button may have closed it already.
        if (!gone.current) onClose();
      },
      id,
      id !== first,
      speed,
    );
  };
  useSheet(dialog, close);
  useEffect(() => {
    gone.current = false;
    const element = dialog.current!;
    const trigger = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    popOut(element, sheet.current!, opened.current);
    return () => {
      gone.current = true;
      element.close();
      bringBack();
      document.body.style.overflow = overflow;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    sheet.current?.scrollTo({ top: 0 });
    if (opened.current !== id) {
      const count = WINDOW_IDS.length;
      const ahead =
        (WINDOW_IDS.indexOf(id) - WINDOW_IDS.indexOf(opened.current) + count) %
        count;
      opened.current = id;
      passBy(sheet.current!.lastElementChild, ahead <= count / 2 ? 1 : -1);
    }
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
        else close();
      }}
      onClick={(event) => {
        if (event.target !== dialog.current) return;
        // Next to the buttons under a phone's sheet is still on the sheet.
        if (
          isSheet() &&
          !isBeside(dialog.current, event.clientX, event.clientY)
        )
          return;
        close();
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
        <button className="w-close" onClick={() => close()} aria-label="Close">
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
