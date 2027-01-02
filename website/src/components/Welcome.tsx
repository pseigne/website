import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import {
  LAYOUTS,
  VISITOR_IDS,
  VISITORS,
  type VisitorId,
} from "../board/visitors";
import { TILES, type TileId } from "../board/tiles";

function MiniBoard({ id }: { id: VisitorId }) {
  return (
    <svg viewBox="0 0 60 48" aria-hidden="true" className="mini-board">
      {(Object.keys(LAYOUTS[id]) as TileId[]).map((tile) => {
        const [x, y, w, h] = LAYOUTS[id][tile]!;
        return (
          <rect
            key={tile}
            x={x * 10 + 0.6}
            y={y * 8 + 0.6}
            width={w * 10 - 1.2}
            height={h * 8 - 1.2}
            rx="2.2"
            fill={
              tile === "photo"
                ? "#b8503f"
                : tile === "athletics"
                  ? "#8b5a4c"
                  : `var(--s-${TILES[tile].slot})`
            }
          />
        );
      })}
    </svg>
  );
}

/** Asks who is visiting. The page behind rearranges as an answer is pointed at. */
export default function Welcome({
  visitor,
  onPreview,
  onPick,
  onClose,
}: {
  visitor: VisitorId;
  onPreview: (id: VisitorId) => void;
  onPick: (id: VisitorId) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const timer = useRef(0);
  useEffect(() => {
    const element = dialog.current!;
    // Not modal in the mockup, so its switch can still be pressed.
    element.show();
    return () => {
      clearTimeout(timer.current);
      element.close();
    };
  }, []);
  const preview = (id: VisitorId) => {
    clearTimeout(timer.current);
    if (id !== visitor)
      timer.current = window.setTimeout(() => onPreview(id), 140);
  };
  return (
    <dialog
      ref={dialog}
      className="welcome"
      aria-labelledby="welcome-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="welcome-card">
        <header>
          <img src="/images/doug-wave-3.png" alt="" width="96" height="96" />
          <h2 id="welcome-title" tabIndex={-1} autoFocus>
            Hi! Who’s visiting?
          </h2>
        </header>
        <div className="welcome-options">
          {VISITOR_IDS.map((id) => (
            <button
              key={id}
              onPointerEnter={(event) =>
                event.pointerType === "mouse" && preview(id)
              }
              onPointerLeave={() => clearTimeout(timer.current)}
              onClick={() => onPick(id)}
            >
              <MiniBoard id={id} />
              <span>
                <strong>{VISITORS[id].ask}</strong>
                <small>{VISITORS[id].gets}</small>
              </span>
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          ))}
        </div>
        <button className="welcome-skip" onClick={onClose}>
          Skip
        </button>
      </div>
    </dialog>
  );
}
