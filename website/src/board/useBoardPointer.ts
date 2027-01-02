// Moving and resizing straight on the page. A press becomes a drag only after
// a few pixels, so links and buttons in tiles still work. On a touch screen a
// tile lifts after a short hold, so scrolling still works.
import { useEffect, useRef, useState } from "react";
import { clampRect, pulled, type Board, type Edge, type Sized } from "./grid";
import type { Rect, TileId } from "./tiles";

/** Pixels before a press counts as a drag. */
const SLOP = 6;
/** Milliseconds a finger holds before a tile lifts. */
const HOLD = 320;
/** How far around the bin a drop still counts. */
const REACH = 24;
/** Dragging this close to the window's top or bottom scrolls. */
const SCROLL_ZONE = 56;

export type Box = { left: number; top: number; width: number; height: number };
/** The arrangement a drop would leave. */
export type Plan = { board: Board; sized: Sized; rect: Rect };
export type Active = {
  id: TileId;
  edge?: Edge;
  /** Where the tile is drawn while it follows the pointer. */
  free: Box;
  plan: Plan | null;
  overBin: boolean;
  origin: string;
};

type Config = {
  enabled: boolean;
  /** One cell's width and height including the gap, and the board's scale. */
  geometry: { cellW: number; cellH: number; gap: number; scale: number };
  rows: number;
  boxOf: (id: TileId) => Box;
  rectOf: (id: TileId) => Rect;
  plan: (id: TileId, rect: Rect) => Plan | null;
  onStart: () => void;
  onDrop: (id: TileId, plan: Plan, resized: boolean) => void;
  onHide: (id: TileId) => void;
};

type Gesture = {
  id: TileId;
  edge?: Edge;
  pointer: number;
  board: HTMLElement;
  box: Box;
  rect: Rect;
  /** Where the press began, and where the pointer is, in the window. */
  start: [number, number];
  x: number;
  y: number;
  /** Where the press began, on the board. */
  from: [number, number];
  dragging: boolean;
  timer: number;
  overBin: boolean;
  plan: Plan | null;
  target: string;
};

export function useBoardPointer(config: Config) {
  const latest = useRef(config);
  const bin = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<Active | null>(null);
  useEffect(() => {
    latest.current = config;
  });

  useEffect(() => {
    let g: Gesture | null = null;
    let frame = 0;
    const root = document.documentElement;

    const onBoard = (
      board: HTMLElement,
      x: number,
      y: number,
    ): [number, number] => {
      const { scale } = latest.current.geometry;
      const box = board.getBoundingClientRect();
      return [(x - box.left) / scale, (y - box.top) / scale];
    };

    const refresh = () => {
      if (!g?.dragging) return;
      const { cellW, cellH, gap } = latest.current.geometry;
      const [px, py] = onBoard(g.board, g.x, g.y);
      const dx = px - g.from[0];
      const dy = py - g.from[1];
      let free: Box;
      let rect: Rect;
      let overBin = false;
      if (g.edge) {
        let { left, top } = g.box;
        let right = left + g.box.width;
        let bottom = top + g.box.height;
        if (g.edge.includes("e")) right = Math.max(left + 90, right + dx);
        if (g.edge.includes("w")) left = Math.min(right - 90, left + dx);
        if (g.edge.includes("s")) bottom = Math.max(top + 80, bottom + dy);
        if (g.edge.includes("n")) top = Math.min(bottom - 80, top + dy);
        free = { left, top, width: right - left, height: bottom - top };
        rect = pulled(
          g.id,
          g.rect,
          g.edge,
          (g.edge.includes("w") ? left : right + gap) / cellW,
          (g.edge.includes("n") ? top : bottom + gap) / cellH,
        );
      } else {
        free = { ...g.box, left: g.box.left + dx, top: g.box.top + dy };
        const target = bin.current?.getBoundingClientRect();
        overBin =
          !!target &&
          g.x >= target.left - REACH &&
          g.x <= target.right + REACH &&
          g.y >= target.top - REACH &&
          g.y <= target.bottom + REACH;
        const [, , w, h] = g.rect;
        rect = clampRect(
          g.id,
          [Math.round(free.left / cellW), Math.round(free.top / cellH), w, h],
          latest.current.rows,
        );
      }
      const target = overBin ? "bin" : rect.join();
      if (target !== g.target) {
        g.target = target;
        g.plan = overBin ? null : latest.current.plan(g.id, rect);
      }
      g.overBin = overBin;
      setActive({
        id: g.id,
        edge: g.edge,
        free,
        plan: g.plan,
        overBin,
        origin: `${g.from[0] - g.box.left}px ${g.from[1] - g.box.top}px`,
      });
    };

    const scroll = () => {
      if (!g?.dragging) return;
      const by =
        g.y > innerHeight - SCROLL_ZONE ? 9 : g.y < SCROLL_ZONE ? -9 : 0;
      if (by && !g.overBin) {
        const was = scrollY;
        scrollBy(0, by);
        if (scrollY !== was) refresh();
      }
      frame = requestAnimationFrame(scroll);
    };

    const lift = () => {
      if (!g || g.dragging) return;
      g.dragging = true;
      root.classList.add(g.edge ? "resizing" : "moving");
      root.style.setProperty(
        "--grab-cursor",
        g.edge ? `${g.edge}-resize` : "grabbing",
      );
      getSelection()?.removeAllRanges();
      latest.current.onStart();
      frame = requestAnimationFrame(scroll);
      refresh();
    };

    const end = (commit: boolean, released = true) => {
      if (!g) return;
      const ended = g;
      g = null;
      clearTimeout(ended.timer);
      cancelAnimationFrame(frame);
      root.classList.remove("moving", "resizing");
      root.style.removeProperty("--grab-cursor");
      if (!ended.dragging) return;
      // The browser sends a click after the drop: it must not open the tile.
      const swallow = (event: Event) => {
        event.preventDefault();
        event.stopPropagation();
      };
      const guard = new AbortController();
      const { signal } = guard;
      addEventListener("click", swallow, { signal, capture: true });
      const rest = () => setTimeout(() => guard.abort(), 60);
      // After Escape the button is still down, and the click comes later, or
      // never, when it is let go outside the page.
      if (released) rest();
      else {
        addEventListener("pointerup", rest, { signal, capture: true });
        for (const lost of ["pointercancel", "pointerdown", "blur"])
          addEventListener(lost, () => guard.abort(), {
            signal,
            capture: true,
          });
      }
      setActive(null);
      if (!commit) return;
      if (ended.overBin) latest.current.onHide(ended.id);
      else if (ended.plan)
        latest.current.onDrop(ended.id, ended.plan, !!ended.edge);
    };

    const down = (event: PointerEvent) => {
      const pressed = event.target as HTMLElement;
      const cell = pressed.closest<HTMLElement>("main .board.free > .cell");
      if (
        !cell ||
        g ||
        event.button !== 0 ||
        !event.isPrimary ||
        !latest.current.enabled ||
        // Sliders, and parts of tiles you drag, have a drag of their own.
        pressed.closest("input, [data-drag]")
      )
        return;
      const id = cell.dataset.tile as TileId;
      const board = cell.parentElement!;
      const edge = pressed.dataset.edge as Edge | undefined;
      g = {
        id,
        edge,
        pointer: event.pointerId,
        board,
        box: latest.current.boxOf(id),
        rect: latest.current.rectOf(id),
        start: [event.clientX, event.clientY],
        x: event.clientX,
        y: event.clientY,
        from: onBoard(board, event.clientX, event.clientY),
        dragging: false,
        timer: 0,
        overBin: false,
        plan: null,
        target: "",
      };
      if (event.pointerType === "touch" && !edge) {
        g.timer = window.setTimeout(() => {
          if (g) g.timer = 0;
          lift();
        }, HOLD);
      }
    };
    const move = (event: PointerEvent) => {
      if (!g || event.pointerId !== g.pointer) return;
      g.x = event.clientX;
      g.y = event.clientY;
      if (g.dragging) refresh();
      else if (Math.hypot(g.x - g.start[0], g.y - g.start[1]) >= SLOP) {
        // A finger that moves before the hold is up is scrolling.
        if (g.timer) end(false);
        else lift();
      }
    };
    const up = (event: PointerEvent) => {
      if (event.pointerId === g?.pointer) end(true);
    };
    const cancel = () => end(false);
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !g?.dragging) return;
      event.preventDefault();
      event.stopPropagation();
      end(false, false);
    };
    const whileDragging = (event: Event) => {
      if (g?.dragging) event.preventDefault();
    };
    // Links and images have a drag of their own.
    const nativeDrag = (event: DragEvent) => {
      if ((event.target as Element).closest?.(".board.free"))
        event.preventDefault();
    };

    const listening = new AbortController();
    const { signal } = listening;
    addEventListener("pointerdown", down, { signal });
    addEventListener("pointermove", move, { signal });
    addEventListener("pointerup", up, { signal });
    addEventListener("pointercancel", cancel, { signal });
    addEventListener("blur", cancel, { signal });
    addEventListener("resize", cancel, { signal });
    addEventListener("keydown", escape, { signal, capture: true });
    addEventListener("contextmenu", whileDragging, { signal });
    addEventListener("touchmove", whileDragging, { signal, passive: false });
    addEventListener("dragstart", nativeDrag, { signal });
    return () => {
      end(false);
      listening.abort();
    };
  }, []);

  return { active, bin };
}
