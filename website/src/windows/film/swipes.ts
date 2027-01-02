// On a phone, a finger pulls the story along: up or to the left goes on, the other way goes back.
import { useEffect, useRef, type RefObject } from "react";
import { clamp, mix, swiped, type Story } from "./engine";

/** How far a finger goes before it is a swipe and not a tap, in pixels. */
const SLOP = 9;

export function useSwipes(
  stage: RefObject<HTMLElement | null>,
  story: RefObject<Story | null>,
  /** The rests a swipe can end at. */
  steps: number[],
  moveTo: (rest: number, speed?: number) => void,
  go: (step: 1 | -1) => boolean,
) {
  /** If the last touch was a swipe, so its end is not a tap too. */
  const dragged = useRef(false);
  const use = { steps, moveTo, go };
  const latest = useRef(use);
  useEffect(() => void (latest.current = use));
  useEffect(() => {
    const element = stage.current!;
    let from: { x: number; y: number; step: number; lead: number } | null =
      null;
    let sideways = false;
    let moved = 0;
    let time = 0;
    /** In steps per second. */
    let speed = 0;
    /** The rests are not all one step apart. */
    const placeOf = (step: number) => {
      const { steps } = latest.current;
      const i = Math.floor(step);
      return mix(steps[i], steps[i + 1] ?? steps[i], step - i);
    };
    const down = (event: PointerEvent) => {
      if (!event.isPrimary) return void (from = null);
      dragged.current = false;
      if (event.pointerType !== "touch" || !swiped()) return;
      const { steps } = latest.current;
      const step = steps.indexOf(story.current!.goal());
      if (step < 0) return;
      from = { x: event.clientX, y: event.clientY, step, lead: 0 };
      moved = speed = 0;
      time = event.timeStamp;
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "touch" || !swiped()) return;
      // The charts read a finger as a mouse otherwise.
      event.stopPropagation();
      if (!from || !event.isPrimary) return;
      const x = from.x - event.clientX;
      const y = from.y - event.clientY;
      const { steps } = latest.current;
      if (!dragged.current) {
        if (Math.hypot(x, y) < SLOP) return;
        dragged.current = true;
        sideways = Math.abs(x) > Math.abs(y);
        from.x = event.clientX;
        from.y = event.clientY;
        // It may still be moving, so the finger takes it from where it is.
        const now = story.current!.place();
        const i = Math.max(
          0,
          steps.findLastIndex((rest) => rest <= now),
        );
        const gap = (steps[i + 1] ?? steps[i] + 1) - steps[i];
        from.lead = i + (now - steps[i]) / gap - from.step;
        moved = from.lead;
        time = event.timeStamp;
        return;
      }
      const room =
        (sideways ? element.clientWidth : element.clientHeight) * 0.6;
      const next = clamp(
        from.lead + (sideways ? x : y) / room,
        Math.max(-1, -from.step),
        Math.min(1, steps.length - 1 - from.step),
      );
      const ms = Math.max(1, event.timeStamp - time);
      speed = mix(speed, ((next - moved) / ms) * 1000, 0.5);
      moved = next;
      time = event.timeStamp;
      story.current!.hold(placeOf(from.step + moved));
    };
    const up = (event: PointerEvent) => {
      if (!from || !event.isPrimary) return;
      const { step } = from;
      from = null;
      if (!dragged.current) return;
      const { steps, moveTo } = latest.current;
      // A finger that stopped before it let go is not a flick.
      if (event.timeStamp - time > 90) speed = 0;
      const ahead = moved + speed * 0.12;
      const by = Math.abs(ahead) > 0.3 ? Math.sign(ahead) : 0;
      const end = clamp(step + by, 0, steps.length - 1);
      moveTo(steps[end], clamp(speed, -5, 5));
    };
    // A mouse wheel or a trackpad in a narrow window goes one step at a time.
    let rolled = 0;
    let last = 0;
    let done = false;
    const wheel = (event: WheelEvent) => {
      if (!swiped() || event.ctrlKey) return;
      event.preventDefault();
      if (event.timeStamp - last > 140) {
        rolled = 0;
        done = false;
      }
      last = event.timeStamp;
      rolled += event.deltaY;
      if (done || Math.abs(rolled) < 24) return;
      done = true;
      latest.current.go(rolled > 0 ? 1 : -1);
    };
    element.addEventListener("pointerdown", down);
    element.addEventListener("pointermove", move, { capture: true });
    element.addEventListener("pointerup", up);
    element.addEventListener("pointercancel", up);
    element.addEventListener("wheel", wheel, { passive: false });
    return () => {
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move, { capture: true });
      element.removeEventListener("pointerup", up);
      element.removeEventListener("pointercancel", up);
      element.removeEventListener("wheel", wheel);
    };
  }, [stage, story]);
  return dragged;
}
