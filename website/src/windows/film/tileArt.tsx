// Drawings for the splits, time, history and memo windows.
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Art } from "./neonArt";

const late = (d: number) => ({ "--d": d }) as CSSProperties;
const list = <T,>(n: number, make: (i: number) => T) =>
  Array.from({ length: n }, (_, i) => make(i));
/** A name in the corner, and something big under it. */
export const Fact = ({
  name,
  big,
  children,
}: {
  name: string;
  big?: string;
  children?: ReactNode;
}) => (
  <>
    <div className="n-name">{name}</div>
    {big && <div className="n-big">{big}</div>}
    {children}
  </>
);

/** A track from above: two straights and two bends. */
const OVAL = "M110 20H290a80 80 0 0 1 0 160H110a80 80 0 0 1 0 -160Z";
export const Track = ({ lanes = 3, run = false }) => (
  <Art box="0 0 400 200" className="t-whole">
    <path d={OVAL} fill="none" stroke="var(--c)" strokeWidth="38" />
    {list(lanes - 1, (i) => (
      <path
        key={i}
        d={OVAL}
        fill="none"
        stroke="var(--b)"
        strokeWidth="1.6"
        transform={`translate(200 100) scale(${1 + (i - (lanes - 2) / 2) * 0.09} ${1 + (i - (lanes - 2) / 2) * 0.16}) translate(-200 -100)`}
      />
    ))}
    {run && (
      <path
        className="n-draw"
        d={OVAL}
        pathLength="1"
        fill="none"
        stroke="var(--hi)"
        strokeWidth="9"
        strokeLinecap="round"
      />
    )}
    <path d="M200 161v38" stroke="#fff" strokeWidth="6" />
  </Art>
);
/** The first 9 meters of a mile, up close: they end at the finish line. */
export const Start = () => (
  <svg className="t-start" viewBox="0 0 600 260" preserveAspectRatio="none">
    {list(6, (i) => (
      <path
        key={i}
        d={`M0 ${20 + i * 44}H600`}
        stroke="var(--b)"
        strokeWidth="3"
        vectorEffect="non-scaling-stroke"
      />
    ))}
    <rect
      className="t-dash"
      x="150"
      y="108"
      width="270"
      height="44"
      fill="var(--hi)"
    />
    <path
      d="M150 20V240"
      stroke="#fff"
      strokeWidth="5"
      strokeDasharray="10 8"
      vectorEffect="non-scaling-stroke"
    />
    <path
      d="M420 20V240"
      stroke="#fff"
      strokeWidth="12"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
);
export const Laps = () => (
  <Art box="0 0 260 76" className="t-low">
    {list(4, (i) => (
      <g key={i} className="n-pop" style={late(i)}>
        <rect
          x={8 + i * 64}
          y="14"
          width="52"
          height="48"
          rx="24"
          fill="none"
          stroke="var(--a)"
          strokeWidth="11"
        />
      </g>
    ))}
  </Art>
);
/** How far around the race this lap ends. */
export const Along = ({ part }: { part: number }) => (
  <i className="t-along" style={{ "--part": part } as CSSProperties} />
);
export const Races = () => (
  <div className="t-races">
    {["800m", "1500m", "Mile", "3000m", "5000m", "10,000m"].map((race) => (
      <b key={race} data-on={race === "Mile" || undefined}>
        {race}
      </b>
    ))}
  </div>
);
/** The week in the planner's screenshot. The two empty days share what is left. */
const MILES = [6, 8, 0, 10, 5, 0, 14];
export const Week = () => (
  <Art box="0 0 420 170" className="t-week">
    {MILES.map((miles, i) => {
      const tall = (miles || 6) * 9.4;
      return (
        <g key={i}>
          <rect
            className="n-grow"
            style={late(miles ? i / 2 : 5)}
            x={6 + i * 60}
            y={138 - tall}
            width="46"
            height={tall}
            rx="8"
            fill={miles ? "var(--a)" : "var(--hi)"}
          />
          <text x={29 + i * 60} y="162" textAnchor="middle" fill="#fff">
            {"MTWTFSS"[i]}
          </text>
        </g>
      );
    })}
  </Art>
);

/** Now, once a second, for the tiles that are right for today. */
const useNow = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
};
const DAY = 864e5;
const yearOf = (now: Date) => {
  const year = now.getFullYear();
  const [start, end] = [year, year + 1].map((y) => +new Date(y, 0, 1));
  return {
    year,
    days: Math.round((end - start) / DAY),
    done: (+now - start) / (end - start),
  };
};
/** One dot for each part of a stretch of time, with the ones that are over filled in. */
const Dots = ({
  count,
  over,
  across,
}: {
  count: number;
  over: number;
  across: number;
}) => {
  const down = Math.ceil(count / across);
  return (
    <Art box={`0 0 ${across * 10} ${down * 10}`} className="t-dots">
      {list(count, (i) => (
        <circle
          key={i}
          className="t-dot"
          style={late((i / count) * 6)}
          cx={5 + (i % across) * 10}
          cy={5 + Math.floor(i / across) * 10}
          r="3.6"
          fill={i < over ? "var(--hi)" : "var(--c)"}
        />
      ))}
    </Art>
  );
};
export const YearDots = () => {
  const { year, days, done } = yearOf(useNow());
  return (
    <Fact name={String(year)}>
      <Dots count={days} over={Math.floor(done * days)} across={25} />
    </Fact>
  );
};
export const YearPercent = () => {
  const { done } = yearOf(useNow());
  return (
    <Fact name="Over so far" big={`${(done * 100).toFixed(2)}%`}>
      <Along part={done} />
    </Fact>
  );
};
export const Stretch = ({
  of,
}: {
  of: "Month" | "Decade" | "Century" | "Millennium";
}) => {
  const now = useNow();
  const year = now.getFullYear();
  const [count, over, across] = {
    Month: [
      new Date(year, now.getMonth() + 1, 0).getDate(),
      now.getDate() - 1,
      7,
    ],
    Decade: [10, year % 10, 5],
    Century: [100, year % 100, 13],
    Millennium: [10, Math.floor((year % 1000) / 100), 5],
  }[of];
  return (
    <Fact name={of}>
      <Dots count={count} over={over} across={across} />
    </Fact>
  );
};
export const Clock = () => {
  const now = useNow();
  const seconds = now.getSeconds();
  const minutes = now.getMinutes() + seconds / 60;
  return (
    <Art box="0 0 200 200" className="t-whole">
      <circle cx="100" cy="100" r="92" fill="var(--a)" />
      {list(12, (i) => (
        <path
          key={i}
          d="M100 18v13"
          stroke="var(--bg)"
          strokeWidth="6"
          strokeLinecap="round"
          transform={`rotate(${i * 30} 100 100)`}
        />
      ))}
      <g stroke="var(--bg)" strokeLinecap="round">
        <path
          d="M100 100V58"
          strokeWidth="11"
          transform={`rotate(${(now.getHours() + minutes / 60) * 30} 100 100)`}
        />
        <path
          d="M100 100V36"
          strokeWidth="8"
          transform={`rotate(${minutes * 6} 100 100)`}
        />
      </g>
      <path
        d="M100 116V28"
        stroke="var(--hi)"
        strokeWidth="4"
        strokeLinecap="round"
        transform={`rotate(${seconds * 6} 100 100)`}
      />
      <circle cx="100" cy="100" r="8" fill="var(--hi)" />
    </Art>
  );
};
export const TwoDays = () => (
  <Art box="0 0 200 170">
    {[0, 1].map((i) => (
      <g key={i} className="n-up" style={late(i)}>
        <rect
          x={16 + i * 62}
          y={18 + i * 26}
          width="106"
          height="112"
          rx="13"
          fill={i ? "var(--a)" : "var(--b)"}
        />
        <path
          d={`M${16 + i * 62} ${31 + i * 26}a13 13 0 0 1 13 -13h80a13 13 0 0 1 13 13v17h-106z`}
          fill="var(--hi)"
        />
      </g>
    ))}
    <text x="131" y="133" textAnchor="middle" fill="var(--bg)">
      2
    </text>
  </Art>
);

/** The keys to the tribunal, on the papal side. */
export const Church = () => (
  <Art box="0 0 220 300">
    <path
      className="n-up"
      d="M110 8v58M88 30h44"
      stroke="var(--hi)"
      strokeWidth="11"
      strokeLinecap="round"
    />
    <g className="n-up" style={late(1)}>
      <path d="M110 66L172 132H48Z" fill="var(--a)" />
      <rect x="62" y="132" width="96" height="168" fill="var(--a)" />
      <path
        d="M6 208a8 8 0 0 1 8 -8H62V300H6ZM214 208a8 8 0 0 0 -8 -8H158V300H214Z"
        fill="var(--b)"
      />
      <path d="M92 300V248a18 18 0 0 1 36 0V300Z" fill="var(--bg)" />
      <circle cx="110" cy="172" r="17" fill="var(--bg)" />
      <path
        d="M24 262v-20a10 10 0 0 1 20 0v20zM176 262v-20a10 10 0 0 1 20 0v20z"
        fill="var(--bg)"
      />
    </g>
  </Art>
);
const CROWN = "M20 150L6 48L62 92L110 14L158 92L214 48L200 150Z";
export const Crown = ({ small = false }) => (
  <Art box={small ? "0 0 220 200" : "0 0 220 230"} className="t-whole">
    <g className="n-up" style={late(1)}>
      <path
        d={CROWN}
        fill="var(--hi)"
        strokeLinejoin="round"
        stroke="var(--hi)"
        strokeWidth="10"
      />
      <rect x="15" y="164" width="190" height="28" rx="9" fill="var(--a)" />
      {[
        [6, 44],
        [110, 10],
        [214, 44],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="11" fill="var(--a)" />
      ))}
      <path d="M110 96l17 22l-17 22l-17 -22z" fill="var(--bg)" />
    </g>
  </Art>
);
/** A sealed letter: the Pope's permission, and later his objection. */
export const Bull = ({ no = false }) => (
  <Art box="0 0 220 130">
    <path
      className="n-up"
      d="M34 0H186a10 10 0 0 1 10 10V130H24V10a10 10 0 0 1 10 -10Z"
      fill="var(--a)"
    />
    <path
      className="n-draw"
      pathLength="1"
      d="M50 28h120M50 50h120M50 72h70"
      stroke="var(--b)"
      strokeWidth="9"
      strokeLinecap="round"
    />
    <g className="n-pop" style={late(3)}>
      <circle cx="158" cy="92" r="27" fill={no ? "var(--c)" : "var(--hi)"} />
      <path
        d={no ? "M147 81l22 22M169 81l-22 22" : "M146 93l9 9l17 -19"}
        fill="none"
        stroke={no ? "#fff" : "var(--bg)"}
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  </Art>
);
/** A thousand people accused, and how many of them were conversos. */
export const Accused = ({ of }: { of: number }) => {
  // Two lines of round stitches are far lighter to move than a thousand circles.
  const dots = (from: number, to: number) =>
    list(
      to - from,
      (i) =>
        `M${5 + Math.floor((from + i) / 20) * 10} ${5 + ((from + i) % 20) * 10}h.01`,
    ).join("");
  return (
    <Art box="0 0 500 200" className="t-accused">
      <g strokeWidth="7.4" strokeLinecap="round">
        <path d={dots(0, of)} stroke="var(--hi)" />
        <path d={dots(of, 1000)} stroke="#fff" />
      </g>
    </Art>
  );
};
export const Book = () => (
  <Art box="0 0 200 200" className="t-whole">
    <path
      className="n-up"
      d="M100 60C76 40 44 36 8 40V176C44 172 76 178 100 196C124 178 156 172 192 176V40C156 36 124 40 100 60Z"
      fill="var(--a)"
    />
    <path d="M100 60V196" stroke="var(--b)" strokeWidth="6" />
    <path
      className="n-draw"
      pathLength="1"
      d="M28 70c18 -1 34 2 50 11M28 98c18 -1 34 2 50 11M28 126c18 -1 34 2 50 11"
      fill="none"
      stroke="var(--b)"
      strokeWidth="8"
      strokeLinecap="round"
    />
    <path
      className="n-pop"
      style={late(3)}
      d="M146 78v62M126 98h40"
      stroke="var(--hi)"
      strokeWidth="12"
      strokeLinecap="round"
    />
  </Art>
);
/** One person, and everyone they come from. */
export const Family = () => (
  <Art box="0 0 280 330" className="t-family">
    <path
      className="n-draw"
      pathLength="1"
      d="M140 280V226M70 180V212H210V180M70 226H70M35 84V118H105V84M175 84V118H245V84M70 118V150M210 118V150"
      fill="none"
      stroke="var(--b)"
      strokeWidth="6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {[
      [140, 284, 38, 0],
      [70, 164, 29, 2],
      [210, 164, 29, 2],
      [35, 62, 23, 4],
      [105, 62, 23, 4],
      [175, 62, 23, 4],
      [245, 62, 23, 4],
    ].map(([x, y, r, d], i) => (
      <g key={i} className="n-pop" style={late(d)}>
        <circle cx={x} cy={y} r={r} fill={i === 3 ? "var(--hi)" : "var(--a)"} />
        <circle cx={x} cy={y - r * 0.24} r={r * 0.32} fill="var(--bg)" />
        <path
          d={`M${x - r * 0.56} ${y + r * 0.62}a${r * 0.56} ${r * 0.5} 0 0 1 ${r * 1.12} 0z`}
          fill="var(--bg)"
        />
      </g>
    ))}
  </Art>
);
export const Scales = () => (
  <Art box="0 0 360 260" className="t-whole">
    <path
      d="M180 34V232M120 244H240"
      stroke="var(--a)"
      strokeWidth="14"
      strokeLinecap="round"
    />
    <g className="t-tip">
      <path
        d="M64 60L296 60"
        stroke="var(--hi)"
        strokeWidth="13"
        strokeLinecap="round"
      />
      {[64, 296].map((x) => (
        <g key={x}>
          <path
            d={`M${x} 60l-44 92M${x} 60l44 92`}
            stroke="var(--b)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path d={`M${x - 54} 152h108a54 46 0 0 1 -108 0z`} fill="var(--a)" />
        </g>
      ))}
    </g>
    <circle cx="180" cy="34" r="17" fill="var(--hi)" />
  </Art>
);

export const Capitol = () => (
  <Art box="0 0 420 230">
    <path
      className="n-up"
      d="M210 2v26"
      stroke="var(--hi)"
      strokeWidth="8"
      strokeLinecap="round"
    />
    <g className="n-up" style={late(1)}>
      <rect x="194" y="24" width="32" height="26" rx="5" fill="var(--b)" />
      <path d="M142 104C142 28 278 28 278 104Z" fill="var(--a)" />
      <rect x="130" y="104" width="160" height="34" fill="var(--b)" />
      {list(7, (i) => (
        <rect
          key={i}
          x={140 + i * 21}
          y="108"
          width="10"
          height="26"
          fill="var(--a)"
        />
      ))}
    </g>
    <g className="n-up" style={late(2)}>
      <path d="M96 164L210 128L324 164Z" fill="var(--a)" />
      <rect x="20" y="164" width="380" height="66" fill="var(--b)" />
      {list(15, (i) => (
        <rect
          key={i}
          x={32 + i * 25}
          y="172"
          width="12"
          height="46"
          rx="2"
          fill="var(--a)"
        />
      ))}
      <rect x="8" y="216" width="404" height="14" rx="4" fill="var(--a)" />
    </g>
  </Art>
);
export const Coin = () => (
  <Art box="0 0 200 200" className="t-whole">
    <circle cx="108" cy="104" r="88" fill="var(--c)" />
    <circle className="n-pop" cx="96" cy="96" r="88" fill="var(--hi)" />
    <circle
      cx="96"
      cy="96"
      r="68"
      fill="none"
      stroke="var(--bg)"
      strokeWidth="6"
      strokeOpacity=".5"
    />
    <path
      d="M78 58V134M78 62h24a16 16 0 0 1 0 32H78M78 94h28a18 18 0 0 1 0 36H78M88 48v14M104 48v14M88 130v14M104 130v14"
      fill="none"
      stroke="var(--bg)"
      strokeWidth="10"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Art>
);
export const Letter = () => (
  <Art box="0 0 260 150">
    <path
      className="n-up"
      d="M24 0H236a10 10 0 0 1 10 10V150H14V10a10 10 0 0 1 10 -10Z"
      fill="var(--a)"
    />
    <text x="34" y="42" fill="var(--bg)" className="t-to">
      To: Sen. Welch
    </text>
    <path
      className="n-draw"
      pathLength="1"
      d="M38 72h184M38 98h184M38 124h118"
      stroke="var(--b)"
      strokeWidth="11"
      strokeLinecap="round"
    />
  </Art>
);
/** The Senate's seats in five rows, filled from the left with the votes for it. */
const SEATS = [14, 17, 20, 23, 26]
  .flatMap((count, row) =>
    list(count, (i) => {
      const turn = Math.PI * (1 - i / (count - 1));
      const far = 92 + row * 25;
      return {
        x: 200 + Math.cos(turn) * far,
        y: 204 - Math.sin(turn) * far,
        turn,
      };
    }),
  )
  .sort((a, b) => b.turn - a.turn);
const GATE = (SEATS[59].turn + SEATS[60].turn) / 2;
export const Senate = ({
  yes,
  no,
  joined = 0,
  needs = false,
}: {
  yes: number;
  no: number;
  /** How many of the yes votes to pick out. */
  joined?: number;
  /** Mark the 60 votes a bill needs to move forward. */
  needs?: boolean;
}) => (
  <Art box="0 0 400 216" className="t-senate">
    {SEATS.map(({ x, y }, i) => (
      <circle
        key={i}
        className="t-dot"
        style={late((i / 100) * 6)}
        cx={x}
        cy={y}
        r="9"
        fill={
          i < yes - joined
            ? "var(--a)"
            : i < yes
              ? "var(--hi)"
              : i < 100 - no
                ? "var(--c)"
                : "var(--b)"
        }
      />
    ))}
    {needs && (
      <g>
        <path
          className="n-draw"
          pathLength="1"
          d={`M${200 + Math.cos(GATE) * 86} ${204 - Math.sin(GATE) * 86}L${200 + Math.cos(GATE) * 212} ${204 - Math.sin(GATE) * 212}`}
          stroke="var(--hi)"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>
    )}
    <text x="200" y="200" textAnchor="middle" fill="#fff">
      {yes}
    </text>
  </Art>
);
export const Office = ({ floors, wide }: { floors: number; wide: number }) => (
  <Art box={`0 0 ${wide * 40 + 24} ${floors * 40 + 40}`}>
    <g className="n-up">
      <path
        d={`M0 24a8 8 0 0 1 8 -8H${wide * 40 + 16}a8 8 0 0 1 8 8V${floors * 40 + 40}H0Z`}
        fill="var(--a)"
      />
      {list(floors * wide, (i) => (
        <rect
          key={i}
          x={20 + (i % wide) * 40}
          y={34 + Math.floor(i / wide) * 40}
          width="24"
          height="24"
          rx="4"
          fill={(i * 7) % 5 === 1 ? "var(--hi)" : "var(--b)"}
        />
      ))}
    </g>
  </Art>
);
export const Speaker = ({ yes = false }) => (
  <Art box="0 0 220 210">
    <g className="n-up" fill="var(--a)">
      <circle cx="110" cy="86" r="34" />
      <path d="M46 210V186A58 58 0 0 1 104 128H116A58 58 0 0 1 174 186V210Z" />
    </g>
    <path
      d="M22 182H198a8 8 0 0 1 8 8V210H14V190a8 8 0 0 1 8 -8Z"
      fill="var(--c)"
    />
    <g className="n-pop" style={late(3)}>
      <circle cx="176" cy="52" r="32" fill="var(--hi)" />
      <path
        d={yes ? "M161 53l11 12l20 -24" : "M164 40l24 24M188 40l-24 24"}
        fill="none"
        stroke="var(--bg)"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  </Art>
);
/** What the colors in a picture stand for. */
export const Key = ({ items }: { items: [color: string, name: string][] }) => (
  <div className="t-key">
    {items.map(([color, name]) => (
      <span key={name}>
        <i style={{ background: `var(--${color})` }} />
        {name}
      </span>
    ))}
  </div>
);
