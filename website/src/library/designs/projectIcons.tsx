// The small flat icons of the project tiles. They take the tile's own colors:
// --hi is the tile's accent, and currentColor is its text.
import type { ReactNode } from "react";

const icon = (draw: ReactNode) =>
  function Icon() {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {draw}
      </svg>
    );
  };
const HI = { fill: "var(--hi)" };
const INK = { fill: "currentColor" };
const HOLE = { fill: "var(--bg)" };
const line = (stroke: string, strokeWidth: number) =>
  ({
    fill: "none",
    stroke,
    strokeWidth,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  }) as const;

export const Stats = icon(
  <>
    <rect x="2" y="12" width="5.4" height="10" rx="1.6" {...HI} />
    <rect x="9.3" y="7" width="5.4" height="15" rx="1.6" {...INK} />
    <rect x="16.6" y="2" width="5.4" height="20" rx="1.6" {...HI} />
  </>,
);
export const Cap = icon(
  <>
    <path d="M12 3 .8 8.800 12 14.600l11.200-5.800z" {...HI} />
    <path
      d="M5 12.600v4.600c0 1.900 3.200 3.800 7 3.800s7-1.900 7-3.800v-4.600l-7 3.700z"
      {...INK}
    />
    <path d="M21.600 9.800v6" {...line("var(--hi)", 1.8)} />
  </>,
);
export const Trend = icon(
  <path
    d="M2 17.500 8.500 11l4.500 4.500L21.500 6M15 5h7.500v7.500"
    {...line("var(--hi)", 3.2)}
  />,
);
export const Stopwatch = icon(
  <>
    <rect x="9.500" y="1" width="5" height="3.500" rx="1" {...HI} />
    <circle cx="12" cy="13.500" r="9" {...INK} />
    <path d="M12 8.500v5l3.200 2" {...line("var(--bg)", 2.2)} />
  </>,
);
export const Page = icon(
  <>
    <rect x="3.500" y="1.500" width="17" height="21" rx="2.500" {...INK} />
    <path d="M7.500 7h9M7.500 12h9M7.500 17h5" {...line("var(--bg)", 2)} />
  </>,
);
export const Shoe = icon(
  <>
    <path
      d="M2.500 7.500c1.800 1.400 4 1.200 5.200-.9l.9-1.600 5.600 6.200c1.500 1.600 3.600 2 5.500 2.600 1.700.5 2.800 1.700 2.800 3.200H2.500z"
      {...HI}
    />
    <rect
      x="1.500"
      y="17.600"
      width="21.500"
      height="3.400"
      rx="1.700"
      {...INK}
    />
    <path
      d="m10.400 9.600 2-1.500M12.600 12l2-1.500"
      {...line("var(--bg)", 1.6)}
    />
  </>,
);
export const Card = icon(
  <>
    <rect x="1" y="3.500" width="22" height="17" rx="3" {...HI} />
    <circle cx="7.800" cy="10" r="2.700" {...HOLE} />
    <path
      d="M3.800 17c.4-2.300 2-3.400 4-3.400s3.600 1.100 4 3.400z"
      {...HOLE}
    />
    <path d="M15 9.500h4.500M15 14h4.500" {...line("var(--bg)", 2)} />
  </>,
);
export const Scroll = icon(
  <>
    <rect x="5" y="3" width="14" height="18" {...INK} />
    <rect x="2" y="1.500" width="20" height="4.500" rx="2.250" {...HI} />
    <rect x="2" y="18" width="20" height="4.500" rx="2.250" {...HI} />
    <path d="M8.500 10h7M8.500 14h4.500" {...line("var(--bg)", 1.8)} />
  </>,
);
export const Calendar = icon(
  <>
    <path
      d="M4.500 3.500h15A2.500 2.500 0 0 1 22 6v3H2V6a2.500 2.500 0 0 1 2.500-2.500z"
      {...HI}
    />
    <path
      d="M2 10.500h20v9a2.500 2.500 0 0 1-2.500 2.500h-15A2.500 2.500 0 0 1 2 19.500z"
      {...INK}
    />
    <path d="M7 1.800v3M17 1.800v3" {...line("currentColor", 2.2)} />
    <path d="m8.500 16 2.500 2.300 4.500-4.500" {...line("var(--bg)", 2)} />
  </>,
);
export const Browser = icon(
  <>
    <path d="M4 3h16a3 3 0 0 1 3 3v2.500H1V6a3 3 0 0 1 3-3z" {...HI} />
    <path d="M1 10h22v8a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3z" {...INK} />
  </>,
);

export const Snow = icon(
  <path
    d="M12 2v20M3.300 7l17.400 10M20.700 7 3.300 17M9 3.500l3 2.800 3-2.800M9 20.500l3-2.800 3 2.800M3 10.700l3.800-1.200L6 5.600M21 13.300l-3.800 1.200.8 3.900M3 13.300l3.800 1.200-.8 3.900M21 10.700l-3.800-1.200.8-3.900"
    {...line("var(--cold, #a9dcff)", 1.9)}
  />,
);
export const Sun = icon(
  <>
    <path
      d="M12 1v2.500M12 20.500V23M1 12h2.500M20.500 12H23M4.200 4.200 6 6M18 18l1.800 1.800M4.200 19.800 6 18M18 6l1.800-1.800"
      {...line("var(--warm, #ffd34d)", 2.4)}
    />
    <circle cx="12" cy="12" r="5.800" fill="var(--warm, #ffd34d)" />
  </>,
);
export const Coin = icon(
  <>
    <circle cx="12" cy="12" r="10.500" fill="var(--give)" />
    <path
      d="M15.400 8.600c-.6-1.100-1.800-1.700-3.400-1.700-1.900 0-3.400.9-3.400 2.500 0 3.500 7 1.700 7 5.200 0 1.600-1.600 2.500-3.600 2.500-1.700 0-3-.7-3.600-1.900M12 5v14"
      {...line("var(--bg)", 2)}
    />
  </>,
);
export const Ballot = icon(
  <>
    <path d="M7 1.500h10a1 1 0 0 1 1 1V13H6V2.500a1 1 0 0 1 1-1z" {...INK} />
    <path d="m9 6.800 2.200 2.200 4-4.300" {...line("var(--bg)", 2)} />
    <rect x="1" y="12" width="22" height="10" rx="1.500" fill="var(--vote)" />
    <path d="M6 14.800h12" {...line("var(--bg)", 2)} />
  </>,
);
