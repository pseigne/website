// The tiles that are not on the homepage. Their tops stick out at the foot of the window,
// and it opens to show them whole. Phones have no drawer.
import { useEffect, useRef, type CSSProperties } from "react";
import { ChevronDown, ChevronUp, Plus } from "lucide-react";
import FinalTile from "../library/FinalTile";
import type { Controls } from "../library/kit";
import type { LookState } from "../theme/useLook";
import { TILES, type TileId } from "./tiles";
import "./drawer.css";

/** How much of it shows while it is closed, in pixels. The board leaves this free. */
export const PEEK = 58;
/** Tiles are drawn at this size and scaled to the room there is. */
const DRAWN = 346;
const GAP = 10;

export default function Drawer({
  ids,
  look,
  controls,
  width,
  open,
  away,
  onOpen,
  onAdd,
}: {
  ids: TileId[];
  look: LookState;
  controls: Controls;
  /** Of the window. */
  width: number;
  open: boolean;
  /** Out of sight, while a tile is moved and the bin is in its place. */
  away: boolean;
  onOpen: (open: boolean) => void;
  onAdd: (id: TileId) => void;
}) {
  const drawer = useRef<HTMLElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    // A window opened from here lies on top, and has its own ways to close.
    const isCovered = () => document.querySelector("dialog[open]") !== null;
    const press = (event: PointerEvent) => {
      if (!isCovered() && !drawer.current?.contains(event.target as Node))
        onOpen(false);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || isCovered()) return;
      onOpen(false);
      handle.current?.focus();
    };
    addEventListener("pointerdown", press);
    addEventListener("keydown", key);
    return () => {
      removeEventListener("pointerdown", press);
      removeEventListener("keydown", key);
    };
  }, [open, onOpen]);

  const room = Math.min(width, 1480) - 40;
  const columns = open
    ? Math.min(ids.length, Math.max(3, Math.min(5, Math.floor(room / 236))))
    : ids.length;
  const most = open ? 300 : 190;
  const tile = Math.min(most, (room - GAP * (columns - 1)) / columns);
  return (
    <section
      ref={drawer}
      className="drawer"
      aria-label="More tiles"
      data-open={open || undefined}
      data-away={away || undefined}
      style={{ "--peek": `${PEEK}px` } as CSSProperties}
    >
      <button
        ref={handle}
        type="button"
        className="drawer-handle"
        aria-expanded={open}
        onClick={() => onOpen(!open)}
      >
        {open ? "Close" : `${ids.length} more`}
        {open ? (
          <ChevronDown size={17} aria-hidden="true" />
        ) : (
          <ChevronUp size={17} aria-hidden="true" />
        )}
      </button>
      <ul
        style={{ gridTemplateColumns: `repeat(${columns}, ${tile}px)` }}
        // For a mouse. The keyboard has the button.
        onClick={open ? undefined : () => onOpen(true)}
      >
        {ids.map((id) => (
          <li key={id}>
            <div inert={!open} style={{ zoom: tile / DRAWN, width: DRAWN }}>
              <FinalTile
                id={id}
                size={[2, 2]}
                wide
                colors={look.tiles[id]}
                controls={controls}
              />
            </div>
            {open && (
              <p>
                <span>{TILES[id].name}</span>
                <button
                  type="button"
                  aria-label={`Add ${TILES[id].name} to the page`}
                  onClick={() => onAdd(id)}
                >
                  <Plus size={15} aria-hidden="true" />
                  Add
                </button>
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
