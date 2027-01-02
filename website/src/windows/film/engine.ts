// Turns scrolling into a position in the story: 0 is the first scene, 1 the second,
// and everything between is the picture changing from one to the other.
import { useEffect, useRef, type RefObject } from "react";

export type Frame = {
  /** Where the story is. Whole numbers are scenes at rest. */
  p: number;
  /** How many of its stops a scene has gone through. */
  stop: (scene: number) => number;
  /** 0 to 1 as the words of a scene marked `beat` come in. 1 for every other scene. */
  words: (scene: number) => number;
  w: number;
  h: number;
  /** 0 to 1 as the window opens, then 1. */
  open: number;
  /** 1 on the summary, and down to 0 as the picture becomes the first scene's. */
  hero: number;
  /** Seconds, for the few things that play by themselves. */
  time: number;
  /** On a phone, where the words of a scene end, in pixels from the top. */
  below: (scene: number) => number;
  /** The same for wherever the story is now. */
  under: number;
  /** The same for the whole window, where 0 is the summary and 1 the first scene. */
  whole: { p: number };
};
/** Return true to be drawn again on the next frame, scroll or no scroll. */
export type Draw = (frame: Frame) => boolean | void;
/** Seconds a picture is on its own before the words of a scene marked `beat` come in. */
const BEAT = 1;
const COMING = 0.5;
const PHONE = "(max-width: 700px)";
/** A phone's window, which goes on by taps and swipes instead of scrolling. As in film.css. */
export const swiped = () => matchMedia(PHONE).matches;
/** Each scene's length, in window heights. As --scene in film.css. */
export const SCENE = 1.2;
/** How quickly a phone's picture follows a tap. It starts softly and lands softly. */
const SPRING = 6.5;
/** A phone's place in the story, counted in rests. */
export type Story = {
  /** The rest it is at or on its way to. */
  goal: () => number;
  /** Goes to a rest, with the speed a finger left it with, in rests per second. */
  to: (rest: number, speed?: number) => void;
  /** Keeps it under a finger. */
  hold: (place: number) => void;
  /** Where it is right now. */
  place: () => number;
};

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
/** How long the picture takes to arrive when a window opens. */
const OPENING = 1200;
/** And then to get from one rest to the next, for a summary that shows a later one. */
const TRAILER = 1000;

export function useFilm(
  stage: RefObject<HTMLElement | null>,
  draws: RefObject<Set<Draw>>,
  /** The summary, the film's scenes, and the conclusion if there is one. */
  chapters: { stops?: number; beat?: boolean }[],
  /** How many of them are the film's. */
  length: number,
  /** The rest of the film the summary shows. Scrolling on rewinds it to the first scene. */
  shows = 0,
) {
  const story = useRef<Story>(null);
  useEffect(() => {
    const scenes = chapters;
    const rests = restsOf(scenes);
    const own = restsOf(scenes.slice(1, length + 1));
    /** When the picture of each scene marked `beat` came to rest. */
    const rested = new Map<number, number>();
    const element = stage.current!;
    const scroller = element.closest<HTMLElement>(".w-sheet")!;
    const reduced = still();
    const born = performance.now();
    let last = born;
    let now = 0;
    let frame = 0;
    const phone = matchMedia(PHONE);
    /** On a phone: how fast it is going, and if a finger has it. */
    let speed = 0;
    let held = false;
    let aim = 0;
    let w = 0;
    let h = 0;
    /** Where the words of each chapter end. */
    let bottoms: number[] = [];
    const target = () => {
      if (phone.matches) return aim;
      const s =
        scroller.scrollTop / (Math.max(1, scroller.clientHeight) * SCENE);
      const at = holdAt(rests, s);
      return reduced ? Math.round(at) : at;
    };
    /** One frame of a phone's move to its goal. It keeps its speed when the goal changes. */
    const spring = (goal: number, ms: number) => {
      const far = now - goal;
      // After a slow frame it goes on from where it was, instead of jumping ahead.
      const t = Math.min(ms, 50) / 1000;
      const pull = speed + SPRING * far;
      const fade = Math.exp(-SPRING * t);
      speed = (speed - SPRING * pull * t) * fade;
      const next = clamp(goal + (far + pull * t) * fade, 0, rests.length - 1);
      if (Math.abs(next - goal) > 0.0005 || Math.abs(speed) > 0.01) return next;
      speed = 0;
      return goal;
    };
    const paint = (time: number) => {
      // The window can close between two frames.
      if (!element.isConnected) return;
      const goal = target();
      const before = now;
      if (reduced) now = goal;
      else if (phone.matches) {
        if (!held) now = spring(goal, time - last);
      } else {
        // The picture trails the scroll slightly, which smooths a mouse wheel's jumps.
        now = mix(now, goal, 1 - Math.exp(-clamp(time - last, 0, 64) / 85));
        if (Math.abs(goal - now) < 0.0004) now = goal;
      }
      last = time;
      const age = reduced ? Infinity : time - born;
      const open = clamp(age / OPENING);
      const played = shows
        ? seg(age, OPENING * 0.7, OPENING * 0.7 + shows * TRAILER)
        : 1;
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
      // Before the first scene, the film is wherever its summary has it.
      const hero = 1 - seg(p, 0.06, 0.96);
      const back = p < 1 ? shows * played * hero : 0;
      const shown = own[Math.floor(back)];
      const over = back % 1;
      const holds = own[Math.floor(back) + 1]?.scene === shown.scene;
      const below = (film: number) => bottoms[film + 1] ?? 0;
      const film =
        p < 1 ? shown.scene + (holds ? 0 : over) : clamp(p - 1, 0, length - 1);
      const next = {
        p: film,
        below,
        under: mix(
          mix(
            below(Math.floor(film)),
            below(Math.min(length - 1, Math.ceil(film))),
            seg(film % 1, 0.1, 0.9),
          ),
          bottoms[0],
          hero,
        ),
        stop: (i: number) =>
          p >= 1
            ? stopOf(i + 1)
            : i < shown.scene
              ? (scenes[i + 1].stops ?? 0)
              : i > shown.scene
                ? 0
                : shown.stop + (holds ? over : 0),
        words: (film: number) => {
          const i = film + 1;
          if (!scenes[i].beat || reduced) return 1;
          const wait = (time - (rested.get(i) ?? time)) / 1000;
          // Scrolling on brings them in too.
          return Math.max(seg(wait, BEAT, BEAT + COMING), clamp(stopOf(i) * 2));
        },
        w,
        h,
        open,
        hero,
        time: time / 1000,
        whole: { p },
      };
      draws.current.forEach((draw) => {
        if (draw(next)) playing = true;
      });
      frame =
        (now !== goal && !held) || open < 1 || played < 1 || playing
          ? requestAnimationFrame(paint)
          : 0;
    };
    const wake = () => {
      if (frame) return;
      last = performance.now() - 16;
      frame = requestAnimationFrame(paint);
    };
    const words = element.querySelectorAll<HTMLElement>(
      ".f-summary, .f-words > section",
    );
    const measure = () => {
      w = element.clientWidth;
      h = element.clientHeight;
      bottoms = [...words].map(
        ({ offsetTop, offsetHeight }) => offsetTop + offsetHeight,
      );
    };
    story.current = {
      goal: () => aim,
      to(rest, from = speed) {
        aim = rest;
        held = false;
        speed = from;
        wake();
      },
      hold(place) {
        held = true;
        speed = 0;
        now = place;
        wake();
      },
      place: () => now,
    };
    // Turning a phone on its side changes to scrolling, and back, in the same place.
    const turn = () => {
      held = false;
      speed = 0;
      if (phone.matches) {
        aim = Math.round(now);
        scroller.scrollTop = 0;
      } else scroller.scrollTop = rests[aim].at * scroller.clientHeight * SCENE;
      wake();
    };
    phone.addEventListener("change", turn);
    now = target();
    measure();
    const resized = new ResizeObserver(() => {
      measure();
      wake();
    });
    resized.observe(element);
    words.forEach((section) => resized.observe(section));
    scroller.addEventListener("scroll", wake, { passive: true });
    element.addEventListener("film-wake", wake);
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      phone.removeEventListener("change", turn);
      scroller.removeEventListener("scroll", wake);
      element.removeEventListener("film-wake", wake);
    };
  }, [stage, draws, chapters, length, shows]);
  return story;
}
/** Runs `draw` on every frame of the film. */
export function useDraw(draws: RefObject<Set<Draw>>, draw: Draw) {
  useEffect(() => {
    const set = draws.current;
    set.add(draw);
    return () => void set.delete(draw);
  });
}
/** The room under the words on a phone. */
export const roomUnder = (h: number, under: number) => {
  const top = under + 22;
  const high = Math.max(120, h - 14 - top);
  // Things look centered a little above the middle.
  return { top, high, y: top + high * 0.47 };
};
/** Where a picture sits: beside the words on a wide window, under them on a phone. */
export const place = (w: number, h: number, ratio: number, under: number) => {
  const wide = w > 820;
  const room = roomUnder(h, under);
  const width = wide
    ? Math.min(w * 0.5, h * 0.84 * ratio)
    : Math.min(w * 0.9, room.high * 0.92 * ratio);
  return {
    wide,
    width,
    height: width / ratio,
    x: wide ? w * 0.7 : w / 2,
    y: wide ? h * 0.5 : room.y,
  };
};
/** Colors a phone's strip under the film, where its bar is. */
export const setFloor = (inside: HTMLElement, color: string) =>
  inside.closest<HTMLElement>(".w-sheet")?.style.setProperty("--floor", color);
