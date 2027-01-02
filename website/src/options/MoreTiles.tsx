// The tiles that are not on the page, drawn as they are instead of listed by name.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ChevronDown, ChevronUp, Plus, X } from "lucide-react";
import { TILES, type Size, type TileId } from "../board/tiles";
import FinalTile from "../library/FinalTile";
import type { Controls } from "../library/kit";
import type { LookState } from "../theme/useLook";
import type { More } from "./choices";

type Props = {
  more: More;
  look: LookState;
  ids: TileId[];
  wide: boolean;
  controls: Controls;
  /** How tall the board's cells are, and how far it is scaled. */
  cell: { h: number; scale: number };
  onAdd: (id: TileId) => void;
  open: boolean;
  onOpen: (open: boolean) => void;
};
const sizeOf = (id: TileId): Size => {
  const [, , w, h] = TILES[id].home;
  return id === "places" ? [1, 2] : w === 1 ? [w, h] : [2, 2];
};
const count = (n: number) => `${n} more tile${n === 1 ? "" : "s"}`;

/** Every missing tile at its real size, with a button that puts it on the page. */
function Grid({ look, ids, wide, controls, cell, onAdd }: Props) {
  // The wide ones first, so that the rows fill up.
  const order = [...ids].sort((a, b) => sizeOf(b)[0] - sizeOf(a)[0]);
  return (
    <div
      className="o-grid"
      data-wide={wide || undefined}
      style={
        wide
          ? ({
              zoom: cell.scale,
              "--tile": `${cell.h * 2 - 10}px`,
            } as CSSProperties)
          : undefined
      }
    >
      {order.map((id) => {
        const size = sizeOf(id);
        return (
          <figure key={id} data-w={size[0]}>
            <div>
              <FinalTile
                id={id}
                size={size}
                wide={wide}
                colors={look.tiles[id]}
                controls={controls}
              />
            </div>
            <figcaption>
              <span>{TILES[id].name}</span>
              <button
                type="button"
                className="bar-button"
                aria-label={`Add ${TILES[id].name} to the page`}
                onClick={() => onAdd(id)}
              >
                <Plus size={15} aria-hidden="true" />
                Add
              </button>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}

function Gallery(props: Props) {
  const box = useRef<HTMLDialogElement>(null);
  const { onOpen, ids } = props;
  useEffect(() => box.current?.showModal(), []);
  return (
    <dialog
      ref={box}
      className="o-gallery"
      aria-labelledby="o-gallery-title"
      onClose={() => onOpen(false)}
    >
      <header>
        <h2 id="o-gallery-title">More work</h2>
        <button
          type="button"
          className="o-close"
          aria-label="Close"
          onClick={() => box.current?.close()}
        >
          <X size={20} aria-hidden="true" />
        </button>
      </header>
      {ids.length ? <Grid {...props} /> : <p>Every tile is on the page.</p>}
    </dialog>
  );
}

function Drawer(props: Props) {
  const { ids, look, controls, open, onOpen, onAdd } = props;
  const [late, setLate] = useState(open);
  if (open && !late) setLate(true);
  return (
    <section className="o-drawer" data-open={open || undefined}>
      <button
        type="button"
        className="o-handle"
        aria-expanded={open}
        onClick={() => onOpen(!open)}
      >
        {open ? "Close" : count(ids.length)}
        {open ? (
          <ChevronDown size={17} aria-hidden="true" />
        ) : (
          <ChevronUp size={17} aria-hidden="true" />
        )}
      </button>
      <div className="o-row">
        {ids.map((id) => (
          <button
            key={id}
            type="button"
            aria-label={
              open ? `Add ${TILES[id].name} to the page` : TILES[id].name
            }
            onClick={() => (open ? onAdd(id) : onOpen(true))}
          >
            <span inert>
              <FinalTile
                id={id}
                size={sizeOf(id)}
                wide
                colors={look.tiles[id]}
                controls={controls}
              />
            </span>
            <b>
              <Plus size={15} aria-hidden="true" />
              {TILES[id].name}
            </b>
          </button>
        ))}
      </div>
    </section>
  );
}

export default function MoreTiles(props: Props) {
  const { more, ids, open } = props;
  if (more === "gallery") return open ? <Gallery {...props} /> : null;
  if (!ids.length || more === "panel") return null;
  if (more === "drawer") return <Drawer {...props} />;
  return (
    <section className="o-below" aria-labelledby="o-below-title">
      <button
        type="button"
        onClick={(event) =>
          event.currentTarget.parentElement!.scrollIntoView({
            behavior: "smooth",
          })
        }
      >
        <h2 id="o-below-title">{count(ids.length)}</h2>
        <ChevronDown size={24} aria-hidden="true" />
      </button>
      <Grid {...props} />
    </section>
  );
}
