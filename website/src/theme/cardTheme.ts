/**
 * The site's color themes. A theme is nine poster colors, one per slot, and every
 * tile wears one of them from edge to edge (board/tiles.ts says which). Each color
 * has its background, its text and one accent. The quieter roles are mixed from
 * those, and look.ts turns them all into CSS variables.
 *
 * The slots have the same job in every theme: `lilac` is the theme's signature
 * color, `rose` its second, `sage` a deep one, `midnight` the darkest, `butter`
 * the lightest, `sky` a light one, and `teal`, `amber` and `indigo` tell neighbors
 * apart.
 *
 * To change a theme, edit THEMES at the end of this file, or try colors at
 * /#/tiles/themes and press Copy.
 */
import { composite, hexToOklch, oklchToHex } from "./color";
import { draftFrom, editsOf, type Color, type Shift } from "./edits";
import { contrast, readable } from "./readable";
import { deltaE as apart, distinctFill } from "./shellFill";

export const SLOT_IDS = [
  "butter",
  "sage",
  "lilac",
  "teal",
  "amber",
  "rose",
  "sky",
  "indigo",
  "midnight",
] as const;
export type Slot = (typeof SLOT_IDS)[number];
export type PageMode = "light" | "dark";
export type Tone = "auto" | PageMode;

export type Roles = {
  /** The tile itself. */
  bg: string;
  ink: string;
  muted: string;
  accent: string;
  /** A lighter partner to the accent, for secondary marks. */
  accent2: string;
  accentSoft: string;
  chip: string;
  line: string;
  /** Text on the accent. */
  knockout: string;
  /** Sheets, books and screens drawn inside a tile. */
  paper: string;
};

type Page = {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  line: string;
};
export type Theme = {
  tone: Tone;
  slots: Record<Slot, Roles>;
  page: Record<PageMode, Page>;
};

const slotMap = <T>(make: (slot: Slot) => T) =>
  Object.fromEntries(SLOT_IDS.map((slot) => [slot, make(slot)])) as Record<
    Slot,
    T
  >;

/** Coder Cards' own surfaces. Generated themes keep their lightness and chroma. */
const CLASSIC_SURFACES: Record<Slot, string> = {
  butter: "#efe69e",
  sage: "#3b6953",
  lilac: "#d8d2e7",
  teal: "#a3d1c6",
  amber: "#e5d0a4",
  rose: "#f0b6bf",
  sky: "#afd6ee",
  indigo: "#b4b0dd",
  midnight: "#15243b",
};
const CLASSIC_LCH = slotMap((slot) => hexToOklch(CLASSIC_SURFACES[slot]));
/** The slots that are dark in every theme. */
const isDarkSlot = (slot: Slot) => slot === "sage" || slot === "midnight";

/** Role targets per tile tone: lightness, chroma. Translucent roles are an alpha over the surface. */
const ROLE_TARGETS = {
  light: {
    ink: [0.21, 0.012],
    muted: [0.39, 0.03],
    accent: [0.37, 0.08],
    accent2: [0.52, 0.09],
    knockout: [0.99, 0.006],
    paper: [0.95, 0.025],
    soft: 0.22,
    chip: 0.1,
    line: 0.12,
  },
  dark: {
    ink: [0.97, 0.012],
    muted: [0.84, 0.03],
    accent: [0.82, 0.1],
    accent2: [0.66, 0.1],
    knockout: [0.2, 0.03],
    paper: [0.38, 0.04],
    soft: 0.24,
    chip: 0.14,
    line: 0.18,
  },
} as const;

/** Every role for a tile of color `bg`. */
function rolesOn(bg: string, tone: PageMode, h: number, chroma = 1): Roles {
  const t = ROLE_TARGETS[tone];
  const role = ([l, c]: readonly [number, number]) =>
    oklchToHex({ l, c: c * chroma, h });
  const ink = role(t.ink);
  const accent = role(t.accent);
  return {
    bg,
    ink,
    muted: role(t.muted),
    accent,
    accent2: role(t.accent2),
    accentSoft: composite(accent, t.soft, bg),
    chip: composite(ink, t.chip, bg),
    line: composite(ink, t.line, bg),
    knockout: role(t.knockout),
    paper: role(t.paper),
  };
}

/** The page behind the tiles, light and dark, kept apart from every tile's color. */
function pagesFor(
  tone: Tone,
  h: number,
  chroma: number,
  slots: Record<Slot, Roles>,
  /** The color chosen for the page: the dark one, for a theme that is always dark. */
  own: string,
) {
  const color = (l: number, c: number) => oklchToHex({ l, c: c * chroma, h });
  const light: Page = {
    bg: own,
    surface: color(0.97, 0.01),
    ink: color(0.3, 0.012),
    muted: color(0.5, 0.015),
    line: color(0.86, 0.012),
  };
  const dark: Page = {
    bg: tone === "dark" ? own : color(0.17, 0.025),
    surface: color(0.22, 0.025),
    ink: color(0.9, 0.012),
    muted: color(0.72, 0.02),
    line: color(0.3, 0.02),
  };
  const tiles = SLOT_IDS.map((slot) => slots[slot].bg);
  const moved = (page: Page) => ({ ...page, bg: distinctFill(page.bg, tiles) });
  return {
    light: moved(tone === "dark" ? dark : light),
    dark: moved(tone === "light" ? light : dark),
  };
}

type Spec = {
  name: string;
  /** Editor themes are always light or always dark. */
  tone?: Tone;
  /** The page's color, and the hue of its text and lines. */
  page: [bg: string, hue: number];
  /** Background, accent, and the text where the usual near black or near white is not right. */
  tiles: Record<Slot, [bg: string, accent: string, ink?: string]>;
};

const NAMES = {
  /** The website's own colors: no theme at all. */
  classic: "Classic",
  track: "Track",
  vermont: "Vermont",
  uva: "UVA",
  wisconsin: "Wisconsin",
  mono: "Mono",
  tokyoNight: "Tokyo Night",
  vscodeDark: "VS Code Dark",
  vscodeLight: "VS Code Light",
  doug: "Doug",
  /** Only exists once someone starts one at /#/tiles/themes. */
  draft: "My draft",
} as const;
export type ThemeId = keyof typeof NAMES;

const THEMES: Record<Exclude<ThemeId, "classic" | "draft">, Spec> = {
  // A meet: the red surface, white lanes, the infield, the sky and the sun.
  track: {
    name: NAMES.track,
    page: ["#FBE9DF", 40],
    tiles: {
      lilac: ["#C8351D", "#FFD9A0"],
      rose: ["#FF8A5C", "#6B1406"],
      sage: ["#1F5B3A", "#B9E48A"],
      midnight: ["#1B2238", "#FF9F7A"],
      butter: ["#FFFDF8", "#C8351D"],
      sky: ["#A9D8F5", "#0C4A78"],
      teal: ["#7CC36B", "#0F4023"],
      amber: ["#FFD34D", "#8F290B"],
      indigo: ["#2566A8", "#FFE08A"],
    },
  },
  // The Green Mountains, from spruce to spring meadow.
  vermont: {
    name: NAMES.vermont,
    page: ["#E6F1DA", 135],
    tiles: {
      lilac: ["#14573A", "#BDE88F"],
      rose: ["#6DBB5E", "#0C3A20"],
      sage: ["#27713F", "#D8F59B"],
      midnight: ["#0B2A1E", "#8FD694"],
      butter: ["#FBFEF2", "#27713F"],
      sky: ["#B7E0CB", "#14573A"],
      teal: ["#0E6B66", "#B5F0DC"],
      amber: ["#CBE86B", "#2A5A12"],
      indigo: ["#4FAE90", "#06281F", "#06281F"],
    },
  },
  // UVA Blue #232D4B and UVA Orange #E57200 from brand.virginia.edu, and shades of the two.
  uva: {
    name: NAMES.uva,
    page: ["#E6EAF4", 268],
    tiles: {
      lilac: ["#232D4B", "#FF9A3D"],
      rose: ["#E57200", "#1B2340", "#0F1528"],
      sage: ["#3F5AA3", "#FFD1A1"],
      midnight: ["#0F1630", "#FF9A3D"],
      butter: ["#FFFFFF", "#B85600"],
      sky: ["#BCCBEF", "#232D4B"],
      teal: ["#FFD1A1", "#8A3F00"],
      amber: ["#FFA24A", "#232D4B", "#0F1528"],
      indigo: ["#6C8FE3", "#0D1536", "#0A1024"],
    },
  },
  // brand.wisc.edu's Badger Red #C5050C, Dark Red #9B0000, white and Black #121212, and shades of them.
  wisconsin: {
    name: NAMES.wisconsin,
    page: ["#EEF0F1", 27],
    tiles: {
      lilac: ["#C5050C", "#FFD4D0", "#FFFFFF"],
      rose: ["#F59A98", "#7A0000"],
      sage: ["#9B0000", "#FFB9B3", "#FFFFFF"],
      midnight: ["#121212", "#FF7A73"],
      butter: ["#FFFFFF", "#C5050C"],
      sky: ["#D3DADE", "#9B0000"],
      teal: ["#3B4248", "#FFB0AB"],
      amber: ["#FBCBC8", "#A80008"],
      indigo: ["#A9B3B9", "#7A0000"],
    },
  },
  mono: {
    name: NAMES.mono,
    page: ["#F0F0F1", 0],
    tiles: {
      lilac: ["#2A2A2D", "#C9C9CE", "#FFFFFF"],
      rose: ["#98989D", "#2C2C2F", "#0A0A0B"],
      sage: ["#525257", "#DCDCE0", "#FFFFFF"],
      midnight: ["#0A0A0B", "#B9B9BF", "#FFFFFF"],
      butter: ["#FFFFFF", "#5A5A5F", "#0A0A0B"],
      sky: ["#D6D6DA", "#48484C", "#0A0A0B"],
      teal: ["#6B6B70", "#E9E9EC", "#FFFFFF"],
      amber: ["#BEBEC3", "#3A3A3E", "#0A0A0B"],
      indigo: ["#3E3E42", "#CDCDD2", "#FFFFFF"],
    },
  },
  // The editor's syntax colors as whole tiles, on its background.
  tokyoNight: {
    name: NAMES.tokyoNight,
    tone: "dark",
    page: ["#16161E", 282],
    tiles: {
      lilac: ["#BB9AF7", "#3B1D7A", "#16161E"],
      rose: ["#F7768E", "#5A0B20", "#16161E"],
      sage: ["#9ECE6A", "#2B4512", "#16161E"],
      midnight: ["#2C3250", "#7DCFFF"],
      butter: ["#C0CAF5", "#2F3FA0", "#16161E"],
      sky: ["#7DCFFF", "#0B4468", "#16161E"],
      teal: ["#73DACA", "#0A4A42", "#16161E"],
      amber: ["#FF9E64", "#6A2500", "#16161E"],
      indigo: ["#3D59A1", "#FFD08A"],
    },
  },
  vscodeDark: {
    name: NAMES.vscodeDark,
    tone: "dark",
    page: ["#181818", 0],
    tiles: {
      lilac: ["#0070C1", "#CFEBFF"],
      rose: ["#CE9178", "#561E0D", "#181818"],
      sage: ["#264F3C", "#7FE0B0"],
      midnight: ["#303034", "#9CDCFE"],
      butter: ["#DCDCAA", "#5B4A00", "#181818"],
      sky: ["#9CDCFE", "#0A4A75", "#181818"],
      teal: ["#4EC9B0", "#05453A", "#181818"],
      amber: ["#C586C0", "#43103F", "#181818"],
      indigo: ["#4B3A78", "#DCDCAA"],
    },
  },
  vscodeLight: {
    name: NAMES.vscodeLight,
    tone: "light",
    page: ["#EDEDED", 250],
    tiles: {
      lilac: ["#0070C1", "#CFEBFF"],
      rose: ["#AF00DB", "#FBD3FF"],
      sage: ["#087A50", "#C9FFE4"],
      midnight: ["#1F1F1F", "#4FC1FF"],
      butter: ["#FFFFFF", "#0000FF"],
      sky: ["#BFE0F7", "#0451A5"],
      teal: ["#22748C", "#CFF6FF"],
      amber: ["#F8DC6B", "#795E26"],
      indigo: ["#A31515", "#FFD0C8"],
    },
  },
  // Doug the Duck: his yellow and his orange beak, on a pond.
  doug: {
    name: NAMES.doug,
    page: ["#FFF0A3", 100],
    tiles: {
      lilac: ["#FFDE3B", "#9A3B00", "#12283F"],
      rose: ["#FF9A2E", "#5A2500", "#12283F"],
      sage: ["#1F5F8B", "#FFE15A"],
      midnight: ["#12283F", "#FFD23F"],
      butter: ["#FFFEF8", "#B84A00", "#12283F"],
      sky: ["#A6DDF2", "#0F4C73", "#12283F"],
      teal: ["#3BA9CC", "#0A2F47", "#0B1D30"],
      amber: ["#FFC41F", "#7A2C00", "#12283F"],
      indigo: ["#17456B", "#FFC46B"],
    },
  },
};

export const THEME_IDS = (Object.keys(NAMES) as ThemeId[]).filter(
  (id) => id !== "draft",
);
export const themeName = (id: ThemeId) => NAMES[id];
export const isTheme = (id: unknown): id is ThemeId =>
  typeof id === "string" &&
  Object.hasOwn(NAMES, id) &&
  (id !== "draft" || draftFrom() !== null);

/** A theme as written here. A draft starts from one of the others. */
function specOf(id: Exclude<ThemeId, "classic">): Spec {
  if (id !== "draft") return THEMES[id];
  return THEMES[(draftFrom() ?? "track") as keyof typeof THEMES];
}

const deep = (bg: string) => contrast(bg, "#ffffff") > contrast(bg, "#111111");

/** A color after the theme's three sliders. */
function shifted(color: string, { hue = 0, strength = 1, light = 0 }: Shift) {
  const { l, c, h } = hexToOklch(color);
  return oklchToHex({
    l: Math.min(0.99, Math.max(0.04, l + light)),
    c: c * strength,
    h: (h + hue + 360) % 360,
  });
}

/** A slot's three colors, with any changes made at /#/tiles/themes. `auto` is what the text and accent are until someone picks their own. */
export function colorsOf(
  id: Exclude<ThemeId, "classic">,
  slot: Slot,
): Required<Color> & { auto: { ink: string; accent: string } } {
  const { tiles, page } = specOf(id);
  const [bg, hi, text] = tiles[slot];
  const { colors, shift } = editsOf(id);
  const own = colors?.[slot];
  const ground = own?.bg ?? (shift ? shifted(bg, shift) : bg);
  const { h, c } = hexToOklch(ground);
  const made = () =>
    rolesOn(
      ground,
      deep(ground) ? "dark" : "light",
      c < 0.02 ? page[1] : h,
      id === "mono" && c < 0.02 ? 0 : 1,
    ).ink;
  // On another background the text and the accent move until they can be read.
  const moved = ground !== bg;
  const auto = {
    ink: text && (!moved || contrast(text, ground) >= 7) ? text : made(),
    accent: moved ? readable(shift ? shifted(hi, shift) : hi, ground, 4.5) : hi,
  };
  return {
    bg: ground,
    ink: own?.ink ?? auto.ink,
    accent: own?.accent ?? auto.accent,
    auto,
  };
}

/** A button or a tag on a tile. It moves away from the text, so the words on it stay as clear as on the tile. */
const well = (ink: string, bg: string) =>
  contrast(bg, "#000000") < 2.4
    ? composite("#ffffff", 0.14, bg)
    : contrast(ink, "#000000") > 8
      ? composite("#000000", 0.2, bg)
      : composite("#ffffff", 0.34, bg);

/** The full theme, or null for Classic. */
export function resolveTheme(id: ThemeId): Theme | null {
  if (id === "classic") return null;
  const { tone = "auto", page } = specOf(id);
  const pageHue = page[1];
  const slots = slotMap((slot): Roles => {
    const { bg, ink, accent } = colorsOf(id, slot);
    const { c, h } = hexToOklch(bg);
    const gray = id === "mono" && c < 0.02;
    const roles = rolesOn(
      bg,
      deep(bg) ? "dark" : "light",
      c < 0.02 ? pageHue : h,
      gray ? 0 : 1,
    );
    return {
      ...roles,
      ink,
      accent,
      muted: readable(composite(ink, 0.78, bg), bg, 4.5),
      accent2: composite(accent, 0.62, bg),
      accentSoft: composite(accent, 0.24, bg),
      chip: well(ink, bg),
      line: composite(ink, 0.16, bg),
      knockout: readable(bg, accent, 4.5),
    };
  });
  return {
    tone,
    slots,
    page: pagesFor(tone, pageHue, id === "mono" ? 0 : 1, slots, pageColor(id)),
  };
}

export const themeTone = (id: ThemeId): Tone =>
  id === "classic" ? "auto" : (specOf(id).tone ?? "auto");

/** What the theme's page is set to, before it is nudged away from the tiles. */
export function pageColor(id: Exclude<ThemeId, "classic">) {
  const { page, shift } = editsOf(id);
  const [own] = specOf(id).page;
  return page ?? (shift ? shifted(own, { ...shift, light: 0 }) : own);
}

/** `count` colors from the theme that can be told apart from each other and from `bg`, `first` and then the strongest first. */
export function marksOn(
  theme: Theme,
  bg: string,
  first: string,
  count: number,
) {
  const options = SLOT_IDS.map((slot) => theme.slots[slot].bg);
  const marks = [first];
  while (marks.length < count) {
    const score = (color: string) =>
      Math.min(...marks.map((mark) => apart(mark, color, 1.6))) *
      (contrast(color, bg) < 2.4 ? 0.1 : 1);
    marks.push(options.reduce((a, b) => (score(b) > score(a) ? b : a)));
  }
  const [lead, ...others] = marks;
  return [lead, ...others.sort((a, b) => contrast(b, bg) - contrast(a, bg))];
}

/** The roles the small Coder Cards take under Classic. */
export const CLASSIC_ROLES = slotMap((slot) => ({
  ...rolesOn(
    CLASSIC_SURFACES[slot],
    isDarkSlot(slot) ? "dark" : "light",
    CLASSIC_LCH[slot].h,
  ),
  ink: { sage: "#ecfdf5", midnight: "#f1f5f9" }[slot as string] ?? "#18181b",
}));
