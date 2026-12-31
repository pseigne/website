// One running track, seen from closer or further away in every scene.
import { mix } from "./engine";

export type Track = {
  /** The edges of the infield. */
  l: number;
  t: number;
  r: number;
  b: number;
  /** How round the bends are, on the inside. */
  bend: number;
  lane: number;
  lanes: number;
};
export const between = (a: Track, b: Track, t: number): Track => ({
  l: mix(a.l, b.l, t),
  t: mix(a.t, b.t, t),
  r: mix(a.r, b.r, t),
  b: mix(a.b, b.b, t),
  bend: mix(a.bend, b.bend, t),
  lane: mix(a.lane, b.lane, t),
  lanes: mix(a.lanes, b.lanes, t),
});
/** Adds the line that is this many lanes out from the infield. */
export const addLine = (g: CanvasPath, track: Track, lanes: number) => {
  const { l, t, r, b, bend, lane } = track;
  const out = lanes * lane;
  g.roundRect(
    l - out,
    t - out,
    r - l + out * 2,
    b - t + out * 2,
    Math.max(0, bend + out),
  );
};
/** Where you are after this many meters, starting from the finish line. */
export const pointOn = (
  { l, t, r, b, lane }: Track,
  meters: number,
  lanes: number,
): [number, number] => {
  const tall = b - t > r - l;
  const long = tall ? b - t : r - l;
  const inside = (tall ? r - l : b - t) / 2;
  const half = long / 2 - inside;
  const radius = inside + lanes * lane;
  const lap = (((meters % 400) + 400) % 400) / 100;
  const part = lap % 1;
  let x: number;
  let y: number;
  if (lap < 1 || (lap >= 2 && lap < 3)) {
    const side = lap < 1 ? 1 : -1;
    const angle = (0.5 - part) * Math.PI;
    x = side * (half + Math.cos(angle) * radius);
    y = side * Math.sin(angle) * radius;
  } else {
    const side = lap < 2 ? -1 : 1;
    x = side * mix(-half, half, part);
    y = side * radius;
  }
  const cx = (l + r) / 2;
  const cy = (t + b) / 2;
  return tall ? [cx + y, cy - x] : [cx + x, cy + y];
};
