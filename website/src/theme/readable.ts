// Whether one color can be read on another.
import { hexToOklch, luminance, oklchToHex } from "./color";

/** WCAG contrast, from 1 to 21. */
export function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** `color` made lighter or darker, only as far as it takes to read on `bg`. */
export function readable(color: string, bg: string, least: number) {
  if (contrast(color, bg) >= least) return color;
  const { l, c, h } = hexToOklch(color);
  const up = contrast(bg, "#ffffff") > contrast(bg, "#000000");
  for (let step = 0.02; step <= 1; step += 0.02) {
    const moved = up ? l + step : l - step;
    if (moved < 0 || moved > 1) break;
    // Very light and very dark colors can hold less chroma.
    const near = oklchToHex({
      l: moved,
      c: c * Math.min(1, 4 * Math.min(moved, 1 - moved)),
      h,
    });
    if (contrast(near, bg) >= least) return near;
  }
  return up ? "#ffffff" : "#000000";
}
