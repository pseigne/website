// What makes tiles respond. A tile is "live" while a mouse is over it, while the
// keyboard is in it, or, on a touch screen, while it is near the middle of the page.
import { useEffect, useRef, useState, type PointerEvent } from "react";

const cellOf = (target: EventTarget | null) =>
  target instanceof Element ? target.closest<HTMLElement>(".cell") : null;

/** Marks live tiles with data-live, which the styles in motion.css read. */
export function useLiveTiles() {
  useEffect(() => {
    const all = new AbortController();
    const { signal } = all;
    let over: HTMLElement | null = null;
    let focused: HTMLElement | null = null;
    let middle: HTMLElement[] = [];
    let frame = 0;
    const mark = () =>
      document
        .querySelectorAll<HTMLElement>(".cell")
        .forEach((cell) =>
          cell.toggleAttribute(
            "data-live",
            cell === over || cell === focused || middle.includes(cell),
          ),
        );
    addEventListener(
      "pointerover",
      (event) => {
        const cell =
          event.pointerType === "mouse" ? cellOf(event.target) : null;
        if (cell === over) return;
        over = cell;
        mark();
      },
      { signal },
    );
    document.documentElement.addEventListener(
      "pointerleave",
      () => {
        over = null;
        mark();
      },
      { signal },
    );
    addEventListener(
      "focusin",
      (event) => {
        const target = event.target as Element;
        focused = target.matches(":focus-visible") ? cellOf(target) : null;
        mark();
      },
      { signal },
    );
    addEventListener(
      "focusout",
      () => {
        focused = null;
        mark();
      },
      { signal },
    );
    if (matchMedia("(hover: none)").matches) {
      const look = () => {
        frame = 0;
        middle = [...document.querySelectorAll<HTMLElement>(".cell")].filter(
          (cell) => {
            const { top, height } = cell.getBoundingClientRect();
            const center = (top + height / 2) / innerHeight;
            return center > 0.25 && center < 0.72;
          },
        );
        mark();
      };
      addEventListener(
        "scroll",
        () => (frame ||= requestAnimationFrame(look)),
        {
          signal,
          passive: true,
        },
      );
      // Changing visitor swaps the tiles without scrolling.
      addEventListener("click", () => setTimeout(look, 400), { signal });
      setTimeout(look, 700);
    }
    return () => {
      all.abort();
      cancelAnimationFrame(frame);
    };
  }, []);
}

const where = (event: PointerEvent<HTMLElement>, within = "") => {
  const el =
    (within && event.currentTarget.querySelector(within)) ||
    event.currentTarget;
  const box = el.getBoundingClientRect();
  const part = (at: number, from: number, size: number) =>
    Math.max(0, Math.min(1, (at - from) / size));
  return {
    x: part(event.clientX, box.left, box.width),
    y: part(event.clientY, box.top, box.height),
  };
};

/** Which of `count` steps the pointer is on, or null when it is elsewhere.
 * The steps span the tile, or the element with data-scrub in it. */
export function useScrub(count: number, axis: "x" | "y" = "x") {
  const [at, setAt] = useState<number | null>(null);
  const clear = () => setAt(null);
  return [
    at,
    {
      onPointerMove: (event: PointerEvent<HTMLElement>) =>
        setAt(
          Math.min(
            count - 1,
            Math.floor(where(event, "[data-scrub]")[axis] * count),
          ),
        ),
      onPointerLeave: clear,
      onPointerCancel: clear,
    },
  ] as const;
}

/** Tells the styles where a mouse is, from 0 to 1, as --px and --py. */
export const follow = {
  onPointerMove: (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    const { x, y } = where(event);
    event.currentTarget.style.setProperty("--px", x.toFixed(3));
    event.currentTarget.style.setProperty("--py", y.toFixed(3));
  },
  onPointerLeave: (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.removeProperty("--px");
    event.currentTarget.style.removeProperty("--py");
  },
};

/** Calls `step` on a press, then faster and faster while it is held. */
export function useHold(step: () => void) {
  const latest = useRef(step);
  const timer = useRef(0);
  useEffect(() => {
    latest.current = step;
  });
  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);
  const again = (wait: number) => {
    timer.current = window.setTimeout(() => {
      latest.current();
      again(Math.max(28, wait * 0.86));
    }, wait);
  };
  return {
    onPointerDown: () => {
      stop();
      timer.current = window.setTimeout(() => again(120), 320);
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onClick: () => latest.current(),
  };
}
