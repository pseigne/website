/**
 * The site's color themes, from Coder Cards. Every tile belongs to one of nine
 * palette slots (butter, sage, lilac, ...), and a theme gives each slot a full
 * set of roles: a surface and the inks and accents that read on it. look.ts
 * turns them into CSS variables.
 *
 * Roles are generated: each has a fixed OKLCH lightness and chroma for a light
 * or a dark tile, and only the hue moves, so text stays readable. A theme's
 * tone is `auto` (the page behind the tiles may be light or dark), `light` or
 * `dark` (always that, tiles included).
 *
 * To change a theme's colors, edit THEMES at the end of this file.
 */
import { composite, hexToOklch, oklchToHex } from "./color";
import { distinctFill } from "./shellFill";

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

/** Every role for a tile of color `bg`. `vivid` scales the accents' chroma on top of `chroma`. */
function rolesOn(
  bg: string,
  tone: PageMode,
  h: number,
  chroma = 1,
  vivid = 1,
): Roles {
  const t = ROLE_TARGETS[tone];
  const role = ([l, c]: readonly [number, number], scale = 1) =>
    oklchToHex({ l, c: c * chroma * scale, h });
  const ink = role(t.ink);
  const accent = role(t.accent, vivid);
  return {
    bg,
    ink,
    muted: role(t.muted),
    accent,
    accent2: role(t.accent2, vivid),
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
  lightBg?: string,
) {
  const color = (l: number, c: number) => oklchToHex({ l, c: c * chroma, h });
  const light: Page = {
    bg: lightBg ?? color(0.935, 0.012),
    surface: color(0.97, 0.01),
    ink: color(0.3, 0.012),
    muted: color(0.5, 0.015),
    line: color(0.86, 0.012),
  };
  const dark: Page = {
    bg: color(0.17, 0.025),
    surface: color(0.22, 0.025),
    ink: color(0.9, 0.012),
    muted: color(0.72, 0.02),
    line: color(0.3, 0.02),
  };
  const tiles = SLOT_IDS.map((slot) => slots[slot].bg);
  const apart = (page: Page) => ({ ...page, bg: distinctFill(page.bg, tiles) });
  return {
    light: apart(tone === "dark" ? dark : light),
    dark: apart(tone === "light" ? light : dark),
  };
}

/** Exact colors: a surface per slot, and any roles to use instead of the generated ones. */
type Painted = {
  name: string;
  tiles: Record<Slot, [bg: string, own?: Partial<Roles>]>;
  /** The page's color and the hue its text and controls take. */
  page: [bg: string, hue: number];
  /** One hue for every tile's text and accents, instead of each tile's own. */
  inkHue?: number;
  /** The three dots on the theme's circle. */
  dots: [string, string, string];
};
/** Generated from hues. */
type Generated = {
  name: string;
  tone?: Tone;
  hues?: Record<Slot, number>;
  /** Scales every chroma; 0 for grays. */
  chroma?: number;
  /** One hue under every tile (an editor's background), the accents keeping their own. */
  surface?: { hue: number; chroma: number };
  vivid?: number;
};
type Spec = { name: string } | Painted | Generated;

function paint({ tiles, inkHue, page: [pageBg, pageHue] }: Painted): Theme {
  const slots = slotMap((slot) => {
    const [bg, own] = tiles[slot];
    const { l, c, h } = hexToOklch(bg);
    return {
      ...rolesOn(
        bg,
        l < 0.56 ? "dark" : "light",
        inkHue ?? (c < 0.02 ? pageHue : h),
      ),
      ...own,
    };
  });
  return {
    tone: "auto",
    slots,
    page: pagesFor("auto", pageHue, 1, slots, pageBg),
  };
}

function generate({
  tone = "auto",
  hues,
  chroma = 1,
  surface,
  vivid = 1,
}: Generated): Theme {
  const slots = slotMap((slot) => {
    const h = hues?.[slot] ?? 0;
    const bgHue = surface?.hue ?? h;
    const bgChroma = chroma * (surface?.chroma ?? 1);
    const deep = isDarkSlot(slot);
    const classic = CLASSIC_LCH[slot];
    const bg =
      tone === "dark"
        ? oklchToHex({
            l: deep ? 0.22 : 0.3,
            c: (deep ? 0.055 : 0.05) * bgChroma,
            h: bgHue,
          })
        : oklchToHex({
            l: deep ? Math.min(classic.l, 0.42) : classic.l,
            c: classic.c * bgChroma,
            h: bgHue,
          });
    return rolesOn(
      bg,
      tone === "dark" || deep ? "dark" : "light",
      h,
      chroma,
      vivid,
    );
  });
  const pageHue = surface?.hue ?? hues?.lilac ?? 0;
  return {
    tone,
    slots,
    page: pagesFor(tone, pageHue, chroma * (surface?.chroma ?? 1), slots),
  };
}

/** A code editor's theme: its background under every tile, its syntax colors as the accents. */
function editor(
  name: string,
  tone: PageMode,
  bg: string,
  vivid: number,
  colors: Record<Slot, string>,
): Generated {
  const { h, c } = hexToOklch(bg);
  return {
    name,
    tone,
    vivid,
    surface: { hue: Math.round(h), chroma: c < 0.01 ? 0 : 0.6 },
    hues: slotMap((slot) => Math.round(hexToOklch(colors[slot]).h)),
  };
}

const DOUG = {
  accent2: "#F58A1F",
  accentSoft: "#FFC93C",
  paper: "#FFFBEA",
  knockout: "#FFFDF5",
};

export const THEMES = {
  /** The website's own colors: no theme at all. */
  classic: { name: "Classic" },
  // `tiles` gives each slot an exact color. The second value replaces generated roles.
  // Track: the red surface, white lanes, the infield, the sand pit and the sky.
  track: {
    name: "Track",
    page: ["#F6E7E0", 35],
    dots: ["#B3412C", "#FFFFFF", "#6FA868"],
    tiles: {
      lilac: ["#B3412C", { accent: "#FFFFFF", muted: "#FFE4DA" }],
      rose: ["#E58F75", { muted: "#4A241A", accent: "#54220F" }],
      indigo: ["#F3C9BA"],
      amber: ["#F1DFBB", { accent: "#8E2F1D", accent2: "#C9583F" }],
      butter: [
        "#FFFCF8",
        {
          accent: "#A63A26",
          accent2: "#D9694F",
          accentSoft: "#F3C9BA",
          paper: "#FBEDE6",
        },
      ],
      teal: ["#A5CB98"],
      sky: ["#C3DFEF"],
      sage: ["#2F6B45", { accent: "#FFFFFF", muted: "#DCEBDD" }],
      midnight: ["#2B1D1A", { accent: "#F5A48E" }],
    },
  },
  // Vermont: the Green Mountains, from spruce to spring meadow.
  vermont: {
    name: "Vermont",
    page: ["#EDF3E8", 145],
    dots: ["#1F5C40", "#8FBE7F", "#D9E8BF"],
    tiles: {
      lilac: ["#1F5C40", { accent: "#BFE3A6", muted: "#DCEBDD" }],
      rose: ["#8FBE7F", { muted: "#303C2C" }],
      indigo: ["#BBD9A6"],
      amber: ["#DCE9C3"],
      butter: ["#F8FBF1", { accentSoft: "#D3E6C2", paper: "#EDF4E2" }],
      teal: ["#A6CFB4"],
      sky: ["#CDE2D7"],
      sage: ["#3A6B35", { accent: "#D9EFB8", muted: "#DCEBDD" }],
      midnight: ["#102C20", { accent: "#A9D68F" }],
    },
  },
  // UVA: brand.virginia.edu's UVA Blue #232D4B and UVA Orange #E57200, with their 25% tints.
  uva: {
    name: "UVA",
    page: ["#EDEFF3", 268],
    dots: ["#232D4B", "#E57200", "#F9DCBF"],
    tiles: {
      lilac: ["#232D4B", { accent: "#FF9A3D", muted: "#C8CBD2" }],
      rose: [
        "#E57200",
        {
          ink: "#0F1528",
          muted: "#151C33",
          accent: "#1A2340",
          accent2: "#232D4B",
          accentSoft: "#F39A47",
        },
      ],
      indigo: ["#C8CBD2", { accent: "#232D4B" }],
      amber: ["#F9DCBF", { accent: "#232D4B", accent2: "#E57200" }],
      butter: [
        "#FFFFFF",
        {
          accent: "#232D4B",
          accent2: "#E57200",
          accentSoft: "#F9DCBF",
          paper: "#F4F5F8",
        },
      ],
      teal: ["#C8CBD2", { accent: "#232D4B", accent2: "#E57200" }],
      sky: [
        "#F9DCBF",
        { accent: "#8A3F00", accent2: "#E57200", accentSoft: "#F5BC85" },
      ],
      sage: ["#3C4C7C", { accent: "#FFB56B" }],
      midnight: ["#141B30", { accent: "#FF9A3D" }],
    },
  },
  // Wisconsin: brand.wisc.edu's Badger Red #C5050C, Dark Red #9B0000, white, Light Gray #E1E5E7 and Black #121212.
  wisconsin: {
    name: "Wisconsin",
    page: ["#EEF0F1", 27],
    dots: ["#C5050C", "#FFFFFF", "#121212"],
    tiles: {
      lilac: [
        "#C5050C",
        { ink: "#FFFFFF", accent: "#FFFFFF", muted: "#FFE9E8" },
      ],
      rose: ["#F6CFCD", { accent: "#9B0000", accent2: "#C5050C" }],
      indigo: ["#D3D9DC", { accent: "#9B0000" }],
      amber: [
        "#FFFFFF",
        {
          accent: "#C5050C",
          accent2: "#C5050C",
          accentSoft: "#F6CFCD",
          paper: "#F5F6F7",
        },
      ],
      butter: [
        "#FFFFFF",
        {
          accent: "#C5050C",
          accent2: "#C5050C",
          accentSoft: "#E1E5E7",
          paper: "#F5F6F7",
        },
      ],
      teal: [
        "#D3D9DC",
        { accent: "#B00008", accent2: "#C5050C", accentSoft: "#BCC5CA" },
      ],
      sky: [
        "#F6CFCD",
        { accent: "#9B0000", accent2: "#C5050C", accentSoft: "#EFA9A6" },
      ],
      sage: ["#9B0000", { accent: "#FFFFFF" }],
      midnight: ["#121212", { accent: "#FF9791" }],
    },
  },
  mono: { name: "Mono", chroma: 0 },
  tokyoNight: editor("Tokyo Night", "dark", "#1A1B26", 1.2, {
    butter: "#E0AF68",
    sage: "#9ECE6A",
    lilac: "#BB9AF7",
    teal: "#73DACA",
    amber: "#FF9E64",
    rose: "#F7768E",
    sky: "#7DCFFF",
    indigo: "#7AA2F7",
    midnight: "#7AA2F7",
  }),
  vscodeDark: editor("VS Code Dark", "dark", "#1E1E1E", 1.2, {
    butter: "#DCDCAA",
    sage: "#6A9955",
    lilac: "#C586C0",
    teal: "#4EC9B0",
    amber: "#CE9178",
    rose: "#D16969",
    sky: "#9CDCFE",
    indigo: "#569CD6",
    midnight: "#569CD6",
  }),
  vscodeLight: editor("VS Code Light", "light", "#F3F3F3", 1.6, {
    butter: "#795E26",
    sage: "#098658",
    lilac: "#AF00DB",
    teal: "#267F99",
    amber: "#A31515",
    rose: "#CD3131",
    sky: "#0070C1",
    indigo: "#0000FF",
    midnight: "#0000FF",
  }),
  // Doug the Duck: his yellow, pond blue for the ink and orange for the details.
  doug: {
    name: "Doug",
    page: ["#ECEAE1", 95],
    inkHue: 250,
    dots: ["#FAE05E", "#FDD763", "#2E516D"],
    tiles: {
      lilac: ["#F7ECA1", DOUG],
      rose: ["#FDD763", DOUG],
      indigo: ["#F8EB85", DOUG],
      amber: ["#FADC78", DOUG],
      butter: ["#FAE05E", DOUG],
      teal: ["#F5F0B9", DOUG],
      sky: ["#F5E78F", DOUG],
      sage: ["#2E516D"],
      midnight: ["#13253B"],
    },
  },
} satisfies Record<string, Spec>;

export type ThemeId = keyof typeof THEMES;
export const THEME_IDS = Object.keys(THEMES) as ThemeId[];
export const isTheme = (id: unknown): id is ThemeId =>
  typeof id === "string" && Object.hasOwn(THEMES, id);

/** The full theme, or null for Classic. */
export function resolveTheme(id: ThemeId): Theme | null {
  const spec: Spec = THEMES[id];
  if (id === "classic") return null;
  return "tiles" in spec ? paint(spec) : generate(spec);
}

export function themeTone(id: ThemeId): Tone {
  const spec: Spec = THEMES[id];
  return "tone" in spec ? (spec.tone ?? "auto") : "auto";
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
