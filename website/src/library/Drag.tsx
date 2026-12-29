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

/** Keeps a tile's --px and --py under the pointer. `travel` is how many pixels
 * each covers from 0 to 1 in a tile of this size; negative goes the other way. */
function useDrag(
  travel: (width: number, height: number) => Point,
  limits: Point,
  onMove?: (x: number) => void,
) {
  const held = useRef<{
    pointer: number;
    from: Point;
    at: Point;
    moved: boolean;
  } | null>(null);
  const dragged = useRef(false);
  const tileOf = (event: { currentTarget: HTMLElement }) =>
    event.currentTarget.closest<HTMLElement>(".d-tile")!;
  const spanOf = (tile: HTMLElement) => {
    const { width, height } = tile.getBoundingClientRect();
    return travel(width, height);
  };
  const read = (tile: HTMLElement): Point => {
    // Where it is heading, if an arrow key has just moved it.
    const now = (name: string) =>
      parseFloat(
        tile.style.getPropertyValue(name) ||
          getComputedStyle(tile).getPropertyValue(name),
      );
    return [now("--px"), now("--py")];
  };
  const set = (tile: HTMLElement, [x, y]: Point) => {
    const px = between(...limits, x);
    tile.dataset.moved = "";
    tile.style.setProperty("--px", px.toFixed(4));
    if (spanOf(tile)[1])
      tile.style.setProperty("--py", between(0, 1, y).toFixed(4));
    onMove?.(px);
  };
  const drop = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerId !== held.current?.pointer) return;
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
        // On a Mac, Control and a click open the menu.
        if (event.ctrlKey) return;
        held.current = {
          pointer: event.pointerId,
          from: [event.clientX, event.clientY],
          at: read(tileOf(event)),
          moved: false,
        };
        event.currentTarget.setPointerCapture(event.pointerId);
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        const start = held.current;
        if (event.pointerId !== start?.pointer) return;
        // The release was lost, for example to a menu.
        if (!event.buttons) return drop(event);
        const dx = event.clientX - start.from[0];
        const dy = event.clientY - start.from[1];
        if (!start.moved && Math.hypot(dx, dy) < 4) return;
        start.moved = true;
        const tile = tileOf(event);
        tile.dataset.dragging = "";
        const [across, down] = spanOf(tile);
        set(tile, [
          start.at[0] + dx / across,
          start.at[1] + (down && dy / down),
        ]);
      },
      onPointerUp: drop,
      onPointerCancel: drop,
      onLostPointerCapture: drop,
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
        // On a plain slider, up counts as right and down as left.
        const across = onMove ? step[0] - step[1] : step[0];
        set(tile, [x + across * 0.1, y + step[1] * 0.25]);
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
  const { handlers } = useDrag(
    (width) => [width * span, 0],
    [0.06, 0.94],
    setAt,
  );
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

/** The brand guide's wall of pages, which you drag around. It ends above the
 * headline, so the rest of the tile still moves the tile. A press that doesn't
 * drag opens the tile's page. */
export function Pan({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  // The same distances as .d-pan > div in motion.css.
  const { dragged, handlers } = useDrag(
    (width, height) => [
      -0.5 * width,
      -Math.max(0, 0.88 * width - 0.52 * height),
    ],
    [0, 1],
  );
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
      <div>{children}</div>
    </div>
  );
}
