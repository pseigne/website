// The drawings on the Neon window's tiles, in the manner of the Coder Cards ones. `--in`
// goes from 0 to 1 as a tile's picture comes in, and the pieces of the picture follow it.
import type { CSSProperties, ReactNode } from "react";
import { type LucideIcon } from "lucide-react";

const EMBLEM = "/images/neon-brand/emblem.svg";
const list = <T,>(n: number, make: (i: number) => T) =>
  Array.from({ length: n }, (_, i) => make(i));
/** When a piece comes in, compared to the rest of its tile. */
const late = (d: number) => ({ "--d": d }) as CSSProperties;

export const Art = ({
  box = "0 0 320 200",
  className = "",
  children,
}: {
  box?: string;
  className?: string;
  children: ReactNode;
}) => (
  <svg
    className={`n-art ${className}`}
    viewBox={box}
    preserveAspectRatio={
      className.includes("t-whole") ? "xMidYMid meet" : "xMidYMax meet"
    }
  >
    {children}
  </svg>
);
/** Head and shoulders, standing on y. */
const Person = ({
  x,
  y,
  s = 1,
  fill,
}: {
  x: number;
  y: number;
  s?: number;
  fill: string;
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
    <circle cy="-66" r="21" />
    <path d="M-38 0V-8A32 32 0 0 1 -6 -40H6A32 32 0 0 1 38 -8V0Z" />
  </g>
);

/** Three people around a table, talking. */
export const Table = () => (
  <Art box="0 0 320 214">
    {[
      [62, 1, "var(--b)"],
      [258, 1, "var(--b)"],
      [160, 1.18, "var(--a)"],
    ].map(([x, s, fill], i) => (
      <g key={i} className="n-up" style={late(i)}>
        <Person x={x as number} y={176} s={s as number} fill={fill as string} />
      </g>
    ))}
    {[
      [26, 26, 72, "var(--a)"],
      [222, 26, 72, "var(--a)"],
      [116, 0, 88, "var(--hi)"],
    ].map(([x, y, w, fill], i) => (
      <g key={i} className="n-pop" style={late(i + 2)}>
        <path
          d={`M${x} ${+y + 14}a14 14 0 0 1 14 -14h${+w - 28}a14 14 0 0 1 14 14v12a14 14 0 0 1 -14 14h${-(+w / 2 - 22)}l-8 10l-8 -10h${-(+w / 2 - 22)}a14 14 0 0 1 -14 -14z`}
          fill={fill as string}
        />
        {[-1, 0, 1].map((k) => (
          <circle
            key={k}
            cx={+x + +w / 2 + k * 14}
            cy={+y + 20}
            r="4"
            fill="var(--bg)"
          />
        ))}
      </g>
    ))}
    <path
      d="M4 176H316a4 4 0 0 1 4 4V214H0V180a4 4 0 0 1 4 -4Z"
      fill="var(--c)"
    />
  </Art>
);
/** Documents go onto the anvil, and a model comes off it. */
export const Anvil = () => (
  <Art box="0 0 320 214">
    {[
      [18, 34, -14],
      [246, 34, 14],
    ].map(([x, y, turn], i) => (
      <g key={x} className="n-up" style={late(i)}>
        <g transform={`rotate(${turn} ${x + 28} ${y + 36})`}>
          <path
            d={`M${x + 8} ${y}h28l20 20v44a8 8 0 0 1 -8 8h-40a8 8 0 0 1 -8 -8v-56a8 8 0 0 1 8 -8z`}
            fill="var(--a)"
          />
          <path
            d={`M${x + 12} ${y + 32}h30M${x + 12} ${y + 44}h30M${x + 12} ${y + 56}h18`}
            stroke="var(--bg)"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      </g>
    ))}
    <path
      className="n-draw"
      d="M90 40Q122 22 132 52M230 40Q198 22 188 52"
      pathLength="1"
      stroke="var(--b)"
      strokeWidth="5"
      strokeLinecap="round"
      fill="none"
    />
    <g className="n-pop" style={late(3)}>
      {list(3, (i) => (
        <path
          key={i}
          d={`M${142 + i * 18} 50V126M122 ${70 + i * 18}H198`}
          stroke="var(--hi)"
          strokeWidth="5"
          strokeLinecap="round"
        />
      ))}
      <rect x="130" y="58" width="60" height="60" rx="13" fill="var(--hi)" />
      <circle cx="160" cy="88" r="13" fill="var(--bg)" />
    </g>
    <path
      d="M66 132H252C252 154 226 162 200 164C196 176 200 188 214 192V214H106V192C120 188 124 176 120 164C92 162 70 152 66 132Z"
      fill="var(--c)"
    />
  </Art>
);
/** The servers stay in your own house. */
export const House = () => (
  <Art box="0 0 320 224">
    <path
      d="M160 4L290 92a10 10 0 0 1 4 8V224H26V100a10 10 0 0 1 4 -8Z"
      fill="var(--c)"
    />
    {list(3, (i) => (
      <g key={i} className="n-up" style={late(i)}>
        <rect
          x="82"
          y={86 + i * 44}
          width="156"
          height="36"
          rx="9"
          fill="var(--b)"
        />
        <circle cx="102" cy={104 + i * 44} r="6" fill="var(--hi)" />
        <circle cx="121" cy={104 + i * 44} r="6" fill="var(--a)" />
        <path
          d={`M150 ${104 + i * 44}h68`}
          stroke="var(--bg)"
          strokeWidth="7"
          strokeLinecap="round"
        />
      </g>
    ))}
    <g className="n-pop" style={late(4)}>
      <path
        d="M232 168V152a22 22 0 0 1 44 0V168"
        fill="none"
        stroke="var(--a)"
        strokeWidth="10"
      />
      <rect x="218" y="164" width="72" height="54" rx="13" fill="var(--a)" />
      <path
        d="M254 184v14"
        stroke="var(--bg)"
        strokeWidth="9"
        strokeLinecap="round"
      />
    </g>
  </Art>
);
export const Cap = () => (
  <Art box="0 0 320 190">
    <path
      className="n-up"
      style={late(2)}
      d="M36 160H284a8 8 0 0 1 8 8V190H28V168a8 8 0 0 1 8 -8Z"
      fill="var(--c)"
    />
    <g className="n-up" style={late(1)}>
      <path d="M88 78V126C88 150 232 150 232 126V78L160 108Z" fill="var(--b)" />
      <path d="M160 6L306 66L160 126L14 66Z" fill="var(--a)" />
      <path
        d="M160 66L262 88V128"
        fill="none"
        stroke="var(--hi)"
        strokeWidth="7"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path d="M262 124l11 30h-22z" fill="var(--hi)" />
    </g>
  </Art>
);
export const Badges = () => (
  <Art box="0 0 240 200">
    {[
      [-17, "var(--c)", "var(--b)"],
      [17, "var(--b)", "var(--c)"],
      [0, "var(--a)", "var(--bg)"],
    ].map(([turn, card, ink], i) => (
      <g key={i} className="n-up" style={late(i)}>
        <g transform={`rotate(${turn} 120 260)`}>
          <rect
            x="66"
            y="18"
            width="108"
            height="196"
            rx="16"
            fill={card as string}
          />
          <rect
            x="100"
            y="31"
            width="40"
            height="9"
            rx="4.5"
            fill={ink as string}
          />
          <svg x="66" y="50" width="108" height="92">
            <Person x={54} y={92} s={0.98} fill={ink as string} />
          </svg>
          <path
            d="M84 162h72M84 180h44"
            stroke={ink as string}
            strokeWidth="9"
            strokeLinecap="round"
          />
        </g>
      </g>
    ))}
    <g className="n-pop" style={late(4)}>
      <circle cx="172" cy="38" r="22" fill="var(--hi)" />
      <path
        d="M162 39l7 7l13 -15"
        fill="none"
        stroke="var(--bg)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  </Art>
);
export const Reading = () => (
  <Art box="0 0 260 200">
    <path
      className="n-up"
      d="M52 22a14 14 0 0 1 14 -14h84l42 42V200H52Z"
      fill="var(--a)"
    />
    <path d="M150 8l42 42h-30a12 12 0 0 1 -12 -12z" fill="var(--b)" />
    {list(6, (i) => (
      <path
        key={i}
        className="n-draw"
        style={late(i)}
        pathLength="1"
        d={`M74 ${48 + i * 25}h${[56, 92, 76, 92, 60, 84][i]}`}
        stroke={i === 2 || i === 4 ? "var(--hi)" : "var(--b)"}
        strokeWidth={i === 2 || i === 4 ? 15 : 9}
        strokeLinecap="round"
      />
    ))}
    <g className="n-pop" style={late(4)}>
      <path
        d="M205 150l32 34"
        stroke="var(--c)"
        strokeWidth="18"
        strokeLinecap="round"
      />
      <circle
        cx="180"
        cy="122"
        r="35"
        fill="var(--hi)"
        fillOpacity=".3"
        stroke="var(--c)"
        strokeWidth="12"
      />
    </g>
  </Art>
);
/** Lines of code, the way the Commit Energy tile draws them. */
const LINES = [
  [0, 58, 34, 82],
  [28, 40, 96, 30],
  [28, 74, 30, 52],
  [56, 34, 62],
  [28, 26, 48],
];
export const Typing = () => (
  <Art box="0 0 320 170" className="n-code">
    {LINES.map(([indent, ...words], row) => {
      const starts = words.map((_, i) =>
        words.slice(0, i).reduce((sum, word) => sum + word + 12, 16 + indent),
      );
      return words.map((word, i) => (
        <path
          key={`${row}-${i}`}
          className="n-draw"
          style={late(row + i * 0.6)}
          pathLength="1"
          d={`M${starts[i] + 9} ${18 + row * 32}h${word - 14}`}
          stroke={
            (row * 2 + i) % 5 === 1
              ? "var(--hi)"
              : i % 2
                ? "var(--b)"
                : "var(--a)"
          }
          strokeWidth="17"
          strokeLinecap="round"
        />
      ));
    })}
    <path
      className="n-pop"
      style={late(5)}
      d="M154 134v30"
      stroke="var(--hi)"
      strokeWidth="6"
      strokeLinecap="round"
    />
  </Art>
);

export const Seals = () => (
  <Art box="0 0 300 156">
    {list(17, (i) => {
      const row = i < 6 ? 0 : i < 11 ? 1 : 2;
      const x = [25, 50, 25][row] + (i - [0, 6, 11][row]) * 50;
      const y = 24 + row * 50;
      return (
        <g key={i} className="n-pop" style={late(i / 3)}>
          <path d={`M${x - 11} ${y + 9}v21l11 -7l11 7v-21z`} fill="var(--c)" />
          <circle
            cx={x}
            cy={y}
            r="18"
            fill={i % 3 ? "var(--a)" : "var(--hi)"}
          />
          <circle cx={x} cy={y} r="8" fill="var(--bg)" />
        </g>
      );
    })}
  </Art>
);
export const Year = () => (
  <Art box="0 0 220 200">
    <path className="n-up" d="M186 74L208 200H40Z" fill="var(--c)" />
    <g className="n-up">
      <rect x="20" y="22" width="172" height="164" rx="16" fill="#fff" />
      <path
        d="M20 38a16 16 0 0 1 16 -16h140a16 16 0 0 1 16 16v26H20Z"
        fill="var(--b)"
      />
      <path
        d="M62 10v26M150 10v26"
        stroke="var(--hi)"
        strokeWidth="11"
        strokeLinecap="round"
      />
      <text x="106" y="145" textAnchor="middle" fill="var(--bg)">
        2000
      </text>
    </g>
  </Art>
);
/** Paying for every question climbs, and your own computer stays where it is. */
export const Fees = () => (
  <svg className="n-fees" viewBox="0 0 400 160" preserveAspectRatio="none">
    <path d="M0 152C150 146 290 96 400 6V160H0Z" fill="var(--c)" />
    <path
      d="M0 152C150 146 290 96 400 6"
      stroke="var(--b)"
      strokeWidth="6"
      vectorEffect="non-scaling-stroke"
      fill="none"
    />
    <path
      d="M0 157H400"
      stroke="var(--hi)"
      strokeWidth="10"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
);
/** A small Coder Card: the tiles of the 2026 one, where they really are. */
const MINI = [
  [0, 0, 28, 39, 1],
  [29, 0, 40, 17, 0],
  [70, 0, 28, 17, 0],
  [29, 18, 40, 39, 0],
  [70, 18, 11.5, 17, 2],
  [82.5, 18, 15.5, 17, 1],
  [70, 36, 28, 17, 2],
  [0, 40, 28, 30, 0],
  [29, 58, 40, 17, 0],
  [70, 54, 28, 35, 2],
  [0, 71, 28, 18, 2],
  [29, 76, 40, 13, 1],
];
export const MiniCard = () => (
  <Art box="0 0 106 97">
    <rect width="106" height="97" rx="6" fill="#070d2c" />
    <g transform="translate(4 4)">
      {MINI.map(([x, y, w, h, color], i) => (
        <rect
          key={i}
          className="n-pop"
          style={late(i / 2)}
          x={x}
          y={y}
          width={w}
          height={h}
          rx="3"
          fill={["#1d43b8", "#33319a", "#0a4f8d"][color]}
        />
      ))}
      <text x="49" y="42" textAnchor="middle" fill="#fff" className="n-year">
        2026
      </text>
      <g className="n-pop" style={late(6)} fill="none" strokeWidth="5">
        <circle cx="84" cy="71.5" r="9" stroke="#ffb547" />
        <path d="M84 62.5a9 9 0 0 0 -9 9" stroke="#a9b6ff" />
        <path d="M3 27L14 9L24 20L19 33Z" fill="#a39cff" stroke="none" />
        <path
          d="M34 14v-5M41 14v-2M48 14v-3M55 14v-1M62 14v-11"
          stroke="#7ea6ff"
        />
        <path
          d="M30 74C40 74 42 62 46 64S51 72 55 60S60 73 68 71"
          stroke="#7ea6ff"
          strokeWidth="1.6"
        />
        <path d="M4 51h20M4 58h14" stroke="#eef1ff" strokeWidth="4" />
        <path d="M4 82h12M4 77h18" stroke="#6cc5fb" strokeWidth="3" />
      </g>
    </g>
  </Art>
);

/** The page people land on, before and after, with only the words that changed. */
const Bar = ({ links }: { links: number }) => (
  <div className="n-bar">
    <img src={EMBLEM} alt="" />
    {list(links, (i) => (
      <i key={i} />
    ))}
    <em />
  </div>
);
export const OldPage = () => (
  <div className="n-page">
    <Bar links={4} />
    <p>
      AI Teams, Enterprise Agents, AI Companions, and Avatars You Truly Own.
    </p>
    <span>
      <i />
      <i />
    </span>
    <div>
      <em />
      <em />
    </div>
  </div>
);
export const NewPage = () => (
  <div className="n-page n-page2">
    <img src={EMBLEM} alt="" />
    <Bar links={5} />
    <p>
      Own your AI.
      <b>Don’t rent it.</b>
    </p>
    <div>
      <em />
    </div>
  </div>
);

export const Name = ({
  Icon,
  children,
}: {
  Icon: LucideIcon;
  children: string;
}) => (
  <div className="n-name">
    <Icon strokeWidth={2.2} />
    {children}
  </div>
);
const Big = ({ children }: { children: string }) => (
  <div className="n-big">{children}</div>
);
export const State = ({ live = false }) => (
  <div className="n-state" data-live={live || undefined}>
    {live ? "Live" : "In progress"}
  </div>
);
export const Drawn = ({
  Icon,
  name,
  verb,
  children,
}: {
  Icon: LucideIcon;
  name: string;
  verb?: string;
  children: ReactNode;
}) => (
  <>
    <Name Icon={Icon}>{name}</Name>
    {verb && <Big>{verb}</Big>}
    {children}
  </>
);
