/**
 * Hex <-> OKLCH conversion (via linear sRGB / OKLab), using Björn Ottosson's
 * OKLab matrices. OKLCH gives perceptually uniform lightness, so a palette can
 * fix each role's lightness and stay readable whatever its hue.
 */
export type Oklch = { l: number; c: number; h: number };

function toLinear(c: number) {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function toSrgb(c: number) {
  const v = c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;
  return Math.min(1, Math.max(0, v));
}

/** The three channels of a six-digit hex color, 0 to 255. */
function channels(hex: string) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

function toHex(values: number[]) {
  return `#${values.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
}

export function hexToOklch(hex: string): Oklch {
  const [r, g, b] = channels(hex).map((v) => toLinear(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const ob = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const c = Math.hypot(a, ob);
  const h = c < 1e-6 ? 0 : (Math.atan2(ob, a) * 180) / Math.PI;
  return { l: lightness, c, h: (h + 360) % 360 };
}

export function oklchToHex({ l, c, h }: Oklch) {
  const rad = (h * Math.PI) / 180;
  const a = c * Math.cos(rad);
  const b = c * Math.sin(rad);
  const l3 = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m3 = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s3 = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return toHex(
    [
      4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
      -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
      -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
    ].map((v) => toSrgb(v) * 255),
  );
}

/** `top` at `alpha` (0 to 1) laid over the opaque `bottom`. */
export function composite(top: string, alpha: number, bottom: string) {
  const under = channels(bottom);
  return toHex(channels(top).map((v, i) => v * alpha + under[i] * (1 - alpha)));
}

/** Relative luminance, from 0 to 1. */
export function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((v) => toLinear(v / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
