// Parts of a tile you can drag without moving the tile. The board leaves
// anything with data-drag alone (see useBoardPointer.ts).
import {
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Point = [x: number, y: number];
const between = (lo: number, hi: number, v: number) =>
  Math.max(lo, Math.min(hi, v));

/** Keeps a tile's --px and --py under the pointer. `span` is how far they
 * travel from 0 to 1, as a share of the tile; negative moves the other way. */
function useDrag(
  span: Point,
  limits: [number, number],
  onMove?: (x: number) => void,
) {
  const held = useRef<{ from: Point; at: Point; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const tileOf = (event: { currentTarget: HTMLElement }) =>
    event.currentTarget.closest<HTMLElement>(".d-tile")!;
  const read = (tile: HTMLElement): Point => {
    const style = getComputedStyle(tile);
    return [
      parseFloat(style.getPropertyValue("--px")),
      parseFloat(style.getPropertyValue("--py")),
    ];
  };
  const set = (tile: HTMLElement, [x, y]: Point) => {
    const px = between(...limits, x);
    tile.dataset.moved = "";
    tile.style.setProperty("--px", px.toFixed(4));
    if (span[1]) tile.style.setProperty("--py", between(0, 1, y).toFixed(4));
    onMove?.(px);
  };
  const drop = (event: PointerEvent<HTMLElement>) => {
    if (!held.current) return;
    dragged.current = held.current.moved;
    held.current = null;
    delete tileOf(event).dataset.dragging;
  };
  return {
    dragged,
    handlers: {
      "data-drag": "",
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        if (event.button !== 0 || !event.isPrimary) return;
        dragged.current = false;
        const at = read(tileOf(event));
        held.current = {
          from: [event.clientX, event.clientY],
          at,
          moved: false,
        };
        event.currentTarget.setPointerCapture(event.pointerId);
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        const start = held.current;
        if (!start) return;
        const dx = event.clientX - start.from[0];
        const dy = event.clientY - start.from[1];
        if (!start.moved && Math.hypot(dx, dy) < 4) return;
        start.moved = true;
        const tile = tileOf(event);
        tile.dataset.dragging = "";
        const { width, height } = tile.getBoundingClientRect();
        set(tile, [
          start.at[0] + dx / (width * span[0]),
          start.at[1] + (span[1] && dy / (height * span[1])),
        ]);
      },
      onPointerUp: drop,
      onPointerCancel: drop,
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        const step = {
          ArrowLeft: [-1, 0],
          ArrowRight: [1, 0],
          ArrowUp: [0, -1],
          ArrowDown: [0, 1],
        }[event.key];
        if (!step) return;
        event.preventDefault();
        const tile = tileOf(event);
        const [x, y] = read(tile);
        // On a plain slider, up and down count as right and left.
        const across = span[1] ? step[0] : step[0] - step[1];
        set(tile, [x + across * 0.1, y + step[1] * 0.2]);
      },
    },
  };
}

/** The knob on a line that splits a tile in two. */
export function Grip({
  label,
  start,
  span = 1,
}: {
  label: string;
  start: number;
  span?: number;
}) {
  const [at, setAt] = useState(start);
  const { handlers } = useDrag([span, 0], [0.06, 0.94], setAt);
  return (
    <span
      className="d-grip"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(at * 100)}
      {...handlers}
    >
      <span>
        <ChevronLeft strokeWidth={3} aria-hidden="true" />
        <ChevronRight strokeWidth={3} aria-hidden="true" />
      </span>
    </span>
  );
}

/** Something bigger than its tile that you drag around. A press that doesn't
 * move opens the tile's page. */
export function Pan({
  label,
  span,
  children,
}: {
  label: string;
  /** How far it slides, as a share of the tile's width and height. */
  span: Point;
  children: ReactNode;
}) {
  const { dragged, handlers } = useDrag([-span[0], -span[1]], [0, 1]);
  return (
    <div
      className="d-pan"
      role="group"
      tabIndex={0}
      aria-label={label}
      {...handlers}
      onClick={(event) => {
        if (dragged.current) return;
        event.currentTarget
          .closest(".d-tile")!
          .querySelector(".d-whole")
          ?.dispatchEvent(
            new MouseEvent("click", {
              bubbles: true,
              cancelable: true,
              metaKey: event.metaKey,
              ctrlKey: event.ctrlKey,
            }),
          );
      }}
    >
      {children}
    </div>
  );
}
