// Turns scrolling into a position in the story: 0 is the first scene, 1 the second,
// and everything between is the picture changing from one to the other.
import { useEffect, type RefObject } from "react";

export type Frame = {
  /** Where the story is. Whole numbers are scenes at rest. */
  p: number;
  w: number;
  h: number;
  /** 0 to 1 while the window opens, then 1. */
  open: number;
  /** Seconds, for the few things that play by themselves. */
  time: number;
};
/** Return true to be drawn again on the next frame, scroll or no scroll. */
export type Draw = (frame: Frame) => boolean | void;
/** Seconds a picture is on its own before the words of a scene marked `beat` come in. */
export const BEAT = 1.3;
/** Each scene's length, in window heights. */
export const SCENE = 1.2;

export const clamp = (x: number, lo = 0, hi = 1) =>
  Math.max(lo, Math.min(hi, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 before a, 1 after b, eased between. */
export const seg = (p: number, a: number, b: number) => {
  const t = clamp((p - a) / (b - a));
  return t * t * t * (t * (6 * t - 15) + 10);
};
/** Like seg, but starts fast and settles. */
export const out = (p: number, a: number, b: number) =>
  1 - (1 - clamp((p - a) / (b - a))) ** 3;
/** Scenes hold still for a moment, so there is time to read. */
const hold = (s: number) => {
  const i = Math.floor(s);
  return i + clamp((s - i - 0.16) / 0.68);
};
export const still = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
const OPENING = 1300;

export function useFilm(
  stage: RefObject<HTMLElement | null>,
  draws: RefObject<Set<Draw>>,
) {
  useEffect(() => {
    const element = stage.current!;
    const scroller = element.closest<HTMLElement>(".w-sheet")!;
    const reduced = still();
    const born = performance.now();
    let last = born;
    let now = 0;
    let frame = 0;
    const target = () => {
      const s =
        scroller.scrollTop / (Math.max(1, scroller.clientHeight) * SCENE);
      return reduced ? Math.round(s) : hold(s);
    };
    now = target();
    const paint = (time: number) => {
      // The window can close between two frames.
      if (!element.isConnected) return;
      const goal = target();
      // The picture trails the scroll slightly, which smooths a mouse wheel's jumps.
      now = reduced
        ? goal
        : mix(now, goal, 1 - Math.exp(-Math.min(64, time - last) / 85));
      if (Math.abs(goal - now) < 0.0004) now = goal;
      last = time;
      const open = reduced ? 1 : clamp((time - born) / OPENING);
      const next = {
        p: now,
        w: element.clientWidth,
        h: element.clientHeight,
        open,
        time: time / 1000,
      };
      let playing = false;
      draws.current.forEach((draw) => {
        if (draw(next)) playing = true;
      });
      frame =
        now !== goal || open < 1 || playing ? requestAnimationFrame(paint) : 0;
    };
    const wake = () => {
      if (frame) return;
      last = performance.now() - 16;
      frame = requestAnimationFrame(paint);
    };
    const resized = new ResizeObserver(wake);
    resized.observe(element);
    scroller.addEventListener("scroll", wake, { passive: true });
    element.addEventListener("film-wake", wake);
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      scroller.removeEventListener("scroll", wake);
      element.removeEventListener("film-wake", wake);
    };
  }, [stage, draws]);
}
/** Runs `draw` on every frame of the film. */
export function useDraw(draws: RefObject<Set<Draw>>, draw: Draw) {
  useEffect(() => {
    const set = draws.current;
    set.add(draw);
    return () => void set.delete(draw);
  });
}
/** Where a picture sits: beside the words on a wide window, under them on a phone. */
export const place = (w: number, h: number, ratio: number) => {
  const wide = w > 820;
  const width = wide
    ? Math.min(w * 0.5, h * 0.84 * ratio)
    : Math.min(w * 0.84, h * 0.5 * ratio);
  return {
    wide,
    width,
    height: width / ratio,
    x: wide ? w * 0.7 : w / 2,
    y: wide ? h * 0.5 : h * 0.7,
  };
};
