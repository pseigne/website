// Placing and drifting, shared by the films.
import { clamp, roomUnder, still, type Frame } from "./engine";

/** Where the picture goes: beside the words, or under them on a phone. */
export const areaOf = ({ w, h, under }: Pick<Frame, "w" | "h" | "under">) => {
  const wide = w > 820;
  const { y, high } = roomUnder(h, under);
  const x = wide ? w * 0.7 : w / 2;
  return wide
    ? {
        wide,
        x,
        y: h / 2,
        aw: Math.min(w * 0.5, (w - 66 - x) * 2),
        ah: h * 0.8,
      }
    : { wide, x, y, aw: w * 0.9, ah: high };
};
/** Puts something at a point, by its middle. */
export const setAt = (
  element: Element,
  [x, y, w, h]: [number, number, number, number],
  transform: string,
  opacity: number,
) => {
  const { style } = element as HTMLElement;
  style.left = `${x - w / 2}px`;
  style.top = `${y - h / 2}px`;
  style.width = `${w}px`;
  style.height = `${h}px`;
  style.transform = transform;
  style.opacity = String(clamp(opacity));
  style.visibility = opacity < 0.005 ? "hidden" : "visible";
};
/** A slow drift, so that nothing hangs perfectly still. */
export const drift = (time: number, i: number, size: number) =>
  still() ? 0 : Math.sin(time * 0.7 + i * 2.1) * size;
/** Arrives fast and settles. */
export const out = (t: number) => 1 - (1 - clamp(t)) ** 3;
