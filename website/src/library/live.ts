// What makes tiles respond. A tile is "live" while a mouse is over it, while the
// keyboard is in it, or, on a touch screen, while it is near the middle of the page.
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from "react";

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
    const mark = () => {
      document
        .querySelectorAll<HTMLElement>(".cell")
        .forEach((cell) =>
          cell.toggleAttribute(
            "data-live",
            cell === over || cell === focused || middle.includes(cell),
          ),
        );
    };
    addEventListener(
      "pointerover",
      (event) => {
        // While a tile is moved or resized, the ones it passes over stay still.
        if (document.documentElement.matches(".moving, .resizing")) return;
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
            const { top, height, left, width } = cell.getBoundingClientRect();
            const across = (left + width / 2) / innerWidth;
            if (across < 0 || across > 1) return false;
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
          // Rows and pages that scroll by themselves don't tell the window.
          capture: true,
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
  // Where a finger landed, until it is clearly going sideways, not scrolling.
  const landed = useRef<[number, number] | null>(null);
  const clear = () => setAt(null);
  return [
    at,
    {
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        landed.current =
          event.pointerType === "touch" ? [event.clientX, event.clientY] : null;
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        if (landed.current) {
          const dx = Math.abs(event.clientX - landed.current[0]);
          const dy = Math.abs(event.clientY - landed.current[1]);
          if (dx < 6 || dx < dy) return;
          landed.current = null;
        }
        // On a control, it's that control the pointer is for.
        if ((event.target as Element).closest("button:not([data-part])"))
          return clear();
        const { x, y } = where(event, "[data-scrub]");
        const along = axis === "x" || event.pointerType === "touch" ? x : y;
        setAt(Math.min(count - 1, Math.floor(along * count)));
      },
      onPointerLeave: clear,
      onPointerCancel: clear,
    },
  ] as const;
}

/** On while a mouse is over the tile, or as its button last left it. */
export function useOver() {
  const [over, setOver] = useState(false);
  const [kept, setKept] = useState<boolean | null>(null);
  return [
    kept ?? over,
    setKept,
    {
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        if (event.pointerType === "mouse") setOver(true);
      },
      onPointerLeave: (event: PointerEvent<HTMLElement>) => {
        if (event.pointerType !== "mouse") return;
        setOver(false);
        setKept(null);
      },
    },
  ] as const;
}

/** Calls `step` on a press, then faster and faster while it is held. */
export function useHold(step: () => void) {
  const latest = useRef(step);
  const timer = useRef(0);
  const ran = useRef(false);
  useEffect(() => {
    latest.current = step;
  });
  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);
  const again = (wait: number) => {
    timer.current = window.setTimeout(() => {
      ran.current = true;
      latest.current();
      again(Math.max(28, wait * 0.86));
    }, wait);
  };
  return {
    // The board must not pick the tile up while the button is held.
    "data-drag": "",
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      stop();
      ran.current = false;
      if (event.button !== 0 || event.ctrlKey) return;
      timer.current = window.setTimeout(() => again(120), 320);
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    // A long press on a touch screen would open a menu.
    onContextMenu: (event: MouseEvent<HTMLElement>) => event.preventDefault(),
    onClick: (event: MouseEvent<HTMLElement>) => {
      // The click that ends a hold is not one more step.
      // One from the keyboard always counts, even after a hold that slid off.
      if (!ran.current || event.detail === 0) latest.current();
      ran.current = false;
    },
  };
}
