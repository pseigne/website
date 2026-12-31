// Turns scrolling into a position in the story: 0 is the first scene, 1 the second,
// and everything between is the picture changing from one to the other.
import { useEffect, type RefObject } from "react";

export type Frame = {
  /** Where the story is. Whole numbers are scenes at rest. */
  p: number;
  /** How many of its stops a scene has gone through. */
  stop: (scene: number) => number;
  /** 0 to 1 as the words of a scene marked `beat` come in. 1 for every other scene. */
  words: (scene: number) => number;
  w: number;
  h: number;
  /** 0 to 1 while the summary gives way to the film, then 1. */
  open: number;
  /** Seconds, for the few things that play by themselves. */
  time: number;
  /** The same for the whole window, where 0 is the summary and 1 the first scene. */
  whole: { p: number; open: number };
};
/** Return true to be drawn again on the next frame, scroll or no scroll. */
export type Draw = (frame: Frame) => boolean | void;
/** Seconds a picture is on its own before the words of a scene marked `beat` come in. */
const BEAT = 1;
const COMING = 0.5;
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
/** A place where the picture comes to rest, and how far down the film it is. */
type Rest = { scene: number; stop: number; at: number };
/** Scenes are one apart. A scene with stops stays on for longer, with a rest at each. */
export const restsOf = (scenes: { stops?: number }[]) => {
  const rests: Rest[] = [];
  let at = 0;
  scenes.forEach(({ stops = 0 }, scene) => {
    for (let stop = 0; stop <= stops; stop++)
      rests.push({ scene, stop, at: stop ? (at += 0.75) : at });
    at += 1;
  });
  return rests;
};
/** Which rest a scroll position is at, with the part between two of them moving. */
const holdAt = (rests: Rest[], s: number) => {
  const i = rests.findLastIndex(({ at }) => at <= Math.max(0, s));
  const next = rests[i + 1];
  if (!next) return i;
  // The picture stays put for a moment at each, so there is time to look at it.
  const pause = next.stop ? 0.25 : 0.16;
  const along = (s - rests[i].at) / (next.at - rests[i].at);
  return i + clamp((along - pause) / (1 - pause * 2));
};
export const still = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
const OPENING = 1300;

export function useFilm(
  stage: RefObject<HTMLElement | null>,
  draws: RefObject<Set<Draw>>,
  /** The summary, the film's scenes, and the conclusion if there is one. */
  chapters: { stops?: number; beat?: boolean }[],
  /** How many of them are the film's. */
  length: number,
) {
  useEffect(() => {
    const scenes = chapters;
    const rests = restsOf(scenes);
    /** When the picture of each scene marked `beat` came to rest. */
    const rested = new Map<number, number>();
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
      const at = holdAt(rests, s);
      return reduced ? Math.round(at) : at;
    };
    now = target();
    const paint = (time: number) => {
      // The window can close between two frames.
      if (!element.isConnected) return;
      const goal = target();
      const before = now;
      // The picture trails the scroll slightly, which smooths a mouse wheel's jumps.
      now = reduced
        ? goal
        : mix(now, goal, 1 - Math.exp(-clamp(time - last, 0, 64) / 85));
      if (Math.abs(goal - now) < 0.0004) now = goal;
      last = time;
      const open = reduced ? 1 : clamp((time - born) / OPENING);
      const { scene, stop } = rests[Math.floor(now)];
      const part = now % 1;
      const staying = rests[Math.floor(now) + 1]?.scene === scene;
      const p = staying ? scene : scene + part;
      const stopOf = (i: number) =>
        i < scene
          ? (scenes[i].stops ?? 0)
          : i > scene
            ? 0
            : stop + (staying ? part : 0);
      let playing = false;
      scenes.forEach(({ beat }, i) => {
        if (!beat || reduced) return;
        const start = rested.get(i);
        const done =
          start !== undefined && time - start > (BEAT + COMING) * 1000;
        // Words that have come in stay, so coming back to them is not another wait.
        if (done) return;
        if (Math.abs(p - i) > 0.3) rested.delete(i);
        else {
          // It is at rest on the scene, or wherever near it the scrolling stopped.
          if (start === undefined && (p - i > -0.2 || now === before))
            rested.set(i, time);
          playing = true;
        }
      });
      const next = {
        p: clamp(p - 1, 0, length - 1),
        stop: (i: number) => stopOf(i + 1),
        words: (film: number) => {
          const i = film + 1;
          if (!scenes[i].beat || reduced) return 1;
          const wait = (time - (rested.get(i) ?? time)) / 1000;
          // Scrolling on brings them in too.
          return Math.max(seg(wait, BEAT, BEAT + COMING), clamp(stopOf(i) * 2));
        },
        w: element.clientWidth,
        h: element.clientHeight,
        open: reduced ? Number(p >= 1) : clamp((p - 0.3) / 0.7),
        time: time / 1000,
        whole: { p, open },
      };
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
  }, [stage, draws, chapters, length]);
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
