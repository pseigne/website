// On a phone every window is a sheet that comes up from the foot of the screen. Pull it
// down to put it away. The numbers are the ones Coder Cards uses for its own sheets.
import { useEffect, useRef, type RefObject } from "react";

export const isSheet = () => matchMedia("(max-width: 700px)").matches;
/** A move this close to sideways, in degrees, is not a pull. A thumb moves in an arc. */
const SIDEWAYS = 35;
/** How far a finger goes before it is a swipe and not a tap, in pixels. */
export const SLOP = 9;
export const isSideways = (x: number, y: number) =>
  (Math.atan2(Math.abs(y), Math.abs(x)) * 180) / Math.PI <= SIDEWAYS;
/** Let go this far down, as a share of its height, it closes. Or with a quick flick. */
const FAR = 0.3;
const FLICK = 0.5;

/** If this was pressed next to the sheet, on the page behind it. */
export const isBeside = (dialog: HTMLElement, x: number, y: number) => {
  const box = dialog.getBoundingClientRect();
  return x < box.left || x > box.right || y < box.top || y > box.bottom;
};

/** What is scrolled down above a finger keeps a pull for itself. */
function isScrolled(from: Element, dialog: Element) {
  for (
    let el: Element | null = from;
    el && dialog.contains(el);
    el = el.parentElement
  )
    if (el.scrollTop > 0) return true;
  return false;
}
/** Something a finger can scroll up and down. */
const canScroll = (from: Element, dialog: Element) => {
  for (
    let el: Element | null = from;
    el && dialog.contains(el);
    el = el.parentElement
  )
    if (
      el.scrollHeight > el.clientHeight + 1 &&
      /auto|scroll/.test(getComputedStyle(el).overflowY)
    )
      return true;
  return false;
};

export function useSheet(
  dialog: RefObject<HTMLDialogElement | null>,
  /** Closes the window. `speed` is how fast the finger went, in pixels a millisecond. */
  onClose: (speed: number) => void,
  /** A swipe to the side: 1 is the next one. */
  onStep?: (by: 1 | -1) => void,
) {
  const latest = useRef({ onClose, onStep });
  useEffect(() => void (latest.current = { onClose, onStep }));
  useEffect(() => {
    const element = dialog.current!;
    let from: { x: number; y: number; scrolls: boolean } | null = null;
    let way: "down" | "side" | "scroll" | null = null;
    let recent: { at: number; x: number; y: number }[] = [];
    const rest = () => {
      element.removeAttribute("data-dragging");
      element.style.removeProperty("--sheet-y");
      element.style.removeProperty("--sheet-scrim");
    };
    const start = (event: TouchEvent) => {
      const target = event.target as Element;
      if (event.touches.length > 1) {
        if (way === "down") rest();
        from = null;
        return;
      }
      from = null;
      if (!isSheet() || element.hasAttribute("data-closing")) return;
      // The list over a window scrolls by itself, and a slider is dragged.
      if (target.closest(".w-list, .w-shade, input, [data-drag]")) return;
      const { clientX: x, clientY: y } = event.touches[0];
      from = { x, y, scrolls: canScroll(target, element) };
      way = null;
      recent = [{ at: event.timeStamp, x, y }];
    };
    const move = (event: TouchEvent) => {
      if (!from) return;
      const { clientX, clientY } = event.touches[0];
      const x = clientX - from.x;
      const y = clientY - from.y;
      if (!way) {
        if (Math.hypot(x, y) < SLOP) {
          // Until it is clear what this is, the browser doesn't start a scroll of its own.
          if (y > 0 && !isScrolled(event.target as Element, element))
            event.preventDefault();
          return;
        }
        if (isSideways(x, y)) way = "side";
        else if (y > 0 && !isScrolled(event.target as Element, element)) {
          way = "down";
          element.toggleAttribute("data-dragging", true);
        } else way = "scroll";
      }
      recent = [
        ...recent.slice(-3),
        { at: event.timeStamp, x: clientX, y: clientY },
      ];
      if (way === "scroll" && from.scrolls) return;
      if (event.cancelable) event.preventDefault();
      if (way !== "down") return;
      // It leaves from under the finger, without the jump of what it took to get here.
      const pulled = Math.max(0, y - SLOP);
      element.style.setProperty("--sheet-y", `${pulled}px`);
      element.style.setProperty(
        "--sheet-scrim",
        String(Math.max(0, 1 - pulled / element.offsetHeight)),
      );
    };
    const end = (event: TouchEvent) => {
      if (!from || !way) return void (from = null);
      const first = recent[0];
      const last = recent.at(-1)!;
      const ms = last.at - first.at;
      // A finger that stopped before it let go is not a flick.
      const live = ms > 0 && event.timeStamp - last.at < 100;
      const x = last.x - from.x;
      const y = last.y - from.y;
      const speedX = live ? (last.x - first.x) / ms : 0;
      const speedY = live ? (last.y - first.y) / ms : 0;
      const gone = event.type === "touchcancel";
      from = null;
      if (way === "down") {
        const closes =
          !gone && (y > element.offsetHeight * FAR || speedY > FLICK);
        element.removeAttribute("data-dragging");
        // It goes on from where the finger left it.
        if (closes) latest.current.onClose(speedY);
        else rest();
      } else if (way === "side" && !gone) {
        const far = Math.abs(x) > Math.max(48, element.offsetWidth * 0.2);
        const flick = Math.abs(speedX) > 0.45 && Math.abs(x) > 24;
        if (far || flick) latest.current.onStep?.(x < 0 ? 1 : -1);
      }
    };
    element.addEventListener("touchstart", start, { passive: true });
    element.addEventListener("touchmove", move, { passive: false });
    element.addEventListener("touchend", end);
    element.addEventListener("touchcancel", end);
    return () => {
      element.removeEventListener("touchstart", start);
      element.removeEventListener("touchmove", move);
      element.removeEventListener("touchend", end);
      element.removeEventListener("touchcancel", end);
    };
  }, [dialog]);
}

/** The sheet slides up. */
export function slideUp(dialog: HTMLElement) {
  dialog.animate(
    { transform: ["translateY(100%)", "translateY(0)"] },
    { duration: 460, easing: "cubic-bezier(0.22, 0.9, 0.24, 1)" },
  );
}
/** And down again, from wherever it is and at least as fast as the finger that let it go. */
export function slideDown(
  dialog: HTMLElement,
  speed: number,
  done: () => void,
) {
  const at = new DOMMatrix(getComputedStyle(dialog).transform).f;
  const left = dialog.offsetHeight - at;
  const ms = Math.min(260, Math.max(120, left / Math.max(speed, 0.01)));
  dialog.style.setProperty("--sheet-out", `${ms}ms`);
  dialog.toggleAttribute("data-closing", true);
  dialog.animate(
    { transform: [`translateY(${at}px)`, "translateY(100%)"] },
    {
      duration: ms,
      // A flick goes on at its own speed. Otherwise it sets off gently.
      easing: speed > FLICK ? "linear" : "cubic-bezier(0.4, 0, 0.7, 0.6)",
      fill: "forwards",
    },
  ).onfinish = done;
}
