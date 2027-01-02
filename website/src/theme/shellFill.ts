/**
 * Keeps the page's background apart from its tiles. Where the two are equal,
 * or so close that no edge shows, a tile melts into the page. `distinctFill`
 * nudges the background's lightness away from the tiles, keeping its hue and
 * chroma, just far enough that every tile reads as its own shape.
 */
import { hexToOklch, oklchToHex } from "./color";

// An OKLab distance. A just-noticeable difference is about 0.02.
const MIN_DELTA_E = 0.03;
// How far one nudge moves the lightness, and the furthest it may go.
const STEP = 0.004;
const MAX_SHIFT = 0.4;

/** How different two colors look. A higher `light` counts lightness for more, as color blind people do. */
export function deltaE(a: string, b: string, light = 1) {
  const [one, two] = [a, b].map((hex) => {
    const { l, c, h } = hexToOklch(hex);
    const rad = (h * Math.PI) / 180;
    return [l * light, c * Math.cos(rad), c * Math.sin(rad)];
  });
  return Math.hypot(...one.map((v, i) => v - two[i]));
}

export function distinctFill(fill: string, tiles: string[]) {
  const distinct = (color: string) =>
    tiles.every((tile) => deltaE(color, tile) >= MIN_DELTA_E);
  if (distinct(fill)) return fill;
  const { l, c, h } = hexToOklch(fill);
  const closest = tiles.reduce((best, tile) =>
    deltaE(fill, tile) < deltaE(fill, best) ? tile : best,
  );
  const away = l >= hexToOklch(closest).l ? 1 : -1;
  for (const direction of [away, -away]) {
    for (let shift = STEP; shift <= MAX_SHIFT; shift += STEP) {
      const target = l + direction * shift;
      if (target < 0 || target > 1) break;
      const candidate = oklchToHex({ l: target, c, h });
      if (distinct(candidate)) return candidate;
    }
  }
  return fill;
}
