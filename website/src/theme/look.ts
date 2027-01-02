// The chosen theme as CSS variables. Classic is the website's own look, so it
// only sets the control colors and the small Coder Cards' colors.
import { TILES, TILE_IDS, type TileId } from "../board/tiles";
import { appPalette } from "./appPalette";
import {
  CLASSIC_ROLES,
  marksOn,
  resolveTheme,
  SLOT_IDS,
  themeTone,
  type PageMode,
  type Slot,
  type ThemeId,
} from "./cardTheme";
import { composite } from "./color";
import { editsOf } from "./edits";
import { contrast } from "./readable";

/** What the visitor picked: follow the default, or always light or dark. */
export type Mode = "auto" | PageMode;
export type CssVars = Record<`--${string}`, string>;

/**
 * A theme that is always light or dark wins, then the visitor's choice. Auto
 * follows their system for Classic and is light for the other themes.
 */
export function pageMode(
  theme: ThemeId,
  mode: Mode,
  systemDark: boolean,
): PageMode {
  const tone = themeTone(theme);
  if (tone !== "auto") return tone;
  if (mode !== "auto") return mode;
  return theme === "classic" && systemDark ? "dark" : "light";
}

/** Variables for the whole page. */
export function pageVars(id: ThemeId, mode: PageMode): CssVars {
  const theme = resolveTheme(id);
  const app = appPalette(id, mode);
  const vars: CssVars = {};
  for (const [role, value] of Object.entries(app))
    vars[`--app-${role}`] = value;
  if (theme) {
    const page = theme.page[mode];
    Object.assign(vars, {
      "--canvas": page.bg,
      "--surface": page.surface,
      "--text": page.ink,
      "--muted": page.muted,
      "--line": page.line,
      "--soft": app["tint-strong"],
    });
  }
  for (const slot of SLOT_IDS) {
    const roles = theme?.slots[slot] ?? CLASSIC_ROLES[slot];
    vars[`--s-${slot}`] = roles.bg;
    vars[`--s-${slot}-ink`] = roles.ink;
    vars[`--s-${slot}-accent`] = roles.accent;
    vars[`--s-${slot}-soft`] = roles.accentSoft;
  }
  // What each tile wears, for the small pictures of them in "More work".
  if (theme)
    for (const tile of TILE_IDS) {
      const slot = slotOf(id, tile);
      if (!slot) continue;
      vars[`--of-${tile}`] = theme.slots[slot].bg;
      vars[`--of-${tile}-ink`] = theme.slots[slot].ink;
      vars[`--of-${tile}-hi`] = theme.slots[slot].accent;
    }
  return vars;
}

/** The slot a tile wears, with any change made at /#/tiles/themes. Null for a photo. */
export const slotOf = (id: ThemeId, tile: TileId) =>
  TILES[tile].slot && (editsOf(id).wears?.[tile] ?? TILES[tile].slot);

/** Each tile's variables, or undefined where the site's own colors stay: Classic, and the two photo tiles. */
export function tileVars(id: ThemeId): Partial<Record<TileId, CssVars>> {
  const theme = resolveTheme(id);
  if (!theme) return {};
  const made: Partial<Record<Slot, CssVars>> = {};
  const wearing = (slot: Slot) => {
    const roles = theme.slots[slot];
    const vars: CssVars = {
      "--surface": roles.bg,
      "--text": roles.ink,
      "--muted": roles.muted,
      "--soft": roles.chip,
      "--well": roles.chip,
      "--line": roles.line,
      "--accent": roles.accent,
      "--accent-2": roles.accent2,
      "--accent-soft": roles.accentSoft,
      "--knockout": roles.knockout,
      "--paper": roles.paper,
      "--fold": composite(roles.accentSoft, 0.6, roles.bg),
    };
    // For charts and maps with more than one group.
    marksOn(theme, roles.bg, roles.accent, 4).forEach((mark, i) => {
      vars[`--mark-${i + 1}`] = mark;
      vars[`--mark-${i + 1}-ink`] =
        contrast(mark, "#ffffff") > 4.5 ? "#ffffff" : "#111114";
    });
    return vars;
  };
  return Object.fromEntries(
    TILE_IDS.flatMap((tile) => {
      const slot = slotOf(id, tile);
      return slot ? [[tile, (made[slot] ??= wearing(slot))]] : [];
    }),
  );
}

const CLASSIC_DOTS = {
  light: ["#ffffff", "#e1eaf0", "#cfddee", "#1c1c1f"],
  dark: ["#0e0e10", "#20333d", "#2b3a2a", "#34363b"],
};

/** A theme's circle in the panel: the page, then three dots. */
export function themeDots(id: ThemeId, mode: PageMode): string[] {
  const theme = resolveTheme(id);
  if (!theme) return CLASSIC_DOTS[mode];
  return [
    theme.page[mode].bg,
    ...(["lilac", "rose", "teal"] as const).map((slot) => theme.slots[slot].bg),
  ];
}

/** Four colors for the button on the introduction. */
export function buttonColors(id: ThemeId, mode: PageMode): string[] {
  const theme = resolveTheme(id);
  if (!theme) {
    return mode === "dark"
      ? ["#20333d", "#232326", "#2b3a2a", "#34363b"]
      : ["#e1eaf0", "#f0f0f3", "#cfddee", "#1c1c1f"];
  }
  return (["lilac", "rose", "teal", "midnight"] as const).map(
    (slot) => theme.slots[slot].bg,
  );
}
