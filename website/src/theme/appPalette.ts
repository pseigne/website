/**
 * Colors for the controls around the tiles (menu bar, theme panel, buttons),
 * generated from one hue per theme the same way cardTheme.ts does it. Mono and
 * Classic have no hue and use plain ink on paper.
 */
import { composite, hexToOklch, oklchToHex } from "./color";
import { colorsOf, type PageMode, type ThemeId } from "./cardTheme";

type AppRole =
  | "accent"
  | "tint"
  | "tint-strong"
  | "tint-ink"
  | "paper"
  | "ink"
  | "ink-soft"
  | "line";

const HUES: Partial<Record<ThemeId, number>> = {
  track: 35,
  vermont: 150,
  uva: 268,
  wisconsin: 27,
  tokyoNight: 264,
  vscodeDark: 250,
  vscodeLight: 250,
  doug: 250,
};

const NEUTRAL: Record<PageMode, Partial<Record<AppRole, string>>> = {
  light: {
    paper: "#ffffff",
    ink: "#111114",
    "ink-soft": "#6b6b70",
    line: composite("#111114", 0.08, "#ffffff"),
    accent: "#111114",
  },
  dark: {
    paper: "#17171a",
    ink: "#f2f2f4",
    "ink-soft": "#a1a1a8",
    line: composite("#ffffff", 0.1, "#17171a"),
    accent: "#f2f2f4",
  },
};

/** [lightness, chroma] per role and mode. */
const TARGETS: Record<PageMode, Record<AppRole, [number, number]>> = {
  light: {
    accent: [0.52, 0.16],
    tint: [0.965, 0.02],
    "tint-strong": [0.885, 0.065],
    "tint-ink": [0.3, 0.07],
    paper: [0.997, 0.003],
    ink: [0.2, 0.012],
    "ink-soft": [0.5, 0.025],
    line: [0.905, 0.018],
  },
  dark: {
    accent: [0.74, 0.14],
    tint: [0.235, 0.035],
    "tint-strong": [0.35, 0.075],
    "tint-ink": [0.93, 0.04],
    paper: [0.205, 0.014],
    ink: [0.96, 0.008],
    "ink-soft": [0.74, 0.02],
    line: [0.31, 0.022],
  },
};

export function appPalette(theme: ThemeId, mode: PageMode) {
  const h =
    theme === "draft" ? hexToOklch(colorsOf(theme, "lilac").bg).h : HUES[theme];
  const roles = Object.fromEntries(
    Object.entries(TARGETS[mode]).map(([role, [l, c]]) => [
      role,
      oklchToHex({ l, c: h === undefined ? 0 : c, h: h ?? 0 }),
    ]),
  ) as Record<AppRole, string>;
  return h === undefined ? { ...roles, ...NEUTRAL[mode] } : roles;
}
