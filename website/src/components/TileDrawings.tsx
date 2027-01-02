// The drawings inside the tiles. They are built from the card's own colors
// (--art-*) and the theme's nine slot colors (--s-*), so a new theme
// recolors them, and they run off the card's edge as part of it.
import type { Slot } from "../theme/cardTheme";

const box = (x: number, y: number, w: number, h: number, slot: Slot) => (
  <rect x={x} y={y} width={w} height={h} rx="7" fill={`var(--s-${slot})`} />
);
const label = (x: number, y: number, text: string, slot: Slot, size = 6) => (
  <text
    x={x}
    y={y}
    fontSize={size}
    fontWeight="700"
    fill={`var(--s-${slot}-ink)`}
  >
    {text}
  </text>
);
const polar = (cx: number, cy: number, r: number, deg: number) =>
  [
    cx + r * Math.cos((deg * Math.PI) / 180),
    cy + r * Math.sin((deg * Math.PI) / 180),
  ]
    .map((n) => n.toFixed(1))
    .join(" ");
const arc = (cx: number, cy: number, r: number, a: number, b: number) =>
  `M${polar(cx, cy, r, a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${polar(cx, cy, r, b)}`;

const STACK: [Slot, number, number][] = [
  ["teal", -90, 102],
  ["sky", 106, 166],
  ["amber", 170, 210],
  ["rose", 214, 238],
  ["lilac", 242, 266],
];

/** A Coder Card in miniature, colored by the page's theme like the real one. */
function MiniCard({ className, title }: { className: string; title?: string }) {
  return (
    <svg
      className={`mini-card ${className}`}
      viewBox="0 0 400 300"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <rect width="400" height="300" rx="13" fill="var(--art-paper)" />
      {[12, 21, 30].map((x) => (
        <circle
          key={x}
          cx={x}
          cy="9"
          r="2.7"
          fill="var(--art-muted)"
          opacity=".55"
        />
      ))}
      {box(4, 19, 112, 113, "lilac")}
      {label(11, 31, "CHARACTER STATS", "lilac")}
      <path
        d="M60 46 94 71 81 112 39 112 26 71Z"
        fill="none"
        stroke="var(--s-lilac-ink)"
        strokeOpacity=".25"
      />
      <path
        d="M60 51 90 72 67 88 52 111 46 77Z"
        fill="var(--s-lilac-accent)"
        fillOpacity=".18"
        stroke="var(--s-lilac-accent)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {box(120, 19, 160, 43, "sage")}
      {label(127, 31, "WEEKLY RHYTHM", "sage")}
      <path
        d="M120 50h20l20-9 20 7 20-13 20 16 20-3 20-8 20 5"
        fill="none"
        stroke="var(--s-sage-accent)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {box(284, 19, 112, 43, "teal")}
      {label(291, 31, "COMMITS", "teal")}
      {label(291, 54, "120", "teal", 20)}
      {box(120, 66, 160, 113, "sky")}
      <path
        d="M120 100V73q0-7 7-7h146q7 0 7 7v20q-40 14-80 4t-80 3Z"
        fill="var(--s-sky-soft)"
      />
      <circle
        cx="200"
        cy="106"
        r="18"
        fill="var(--s-sky-ink)"
        stroke="var(--s-sky)"
        strokeWidth="3"
      />
      <text
        x="200"
        y="111"
        textAnchor="middle"
        fontSize="14"
        fontWeight="800"
        fill="var(--s-sky)"
      >
        PS
      </text>
      <text
        x="200"
        y="140"
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="var(--s-sky-ink)"
      >
        @pseigne
      </text>
      <path
        d="M150 153h100M162 162h76"
        stroke="var(--s-sky-ink)"
        strokeOpacity=".4"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {box(4, 136, 112, 43, "butter")}
      {label(11, 148, "STYLE", "butter")}
      {label(11, 170, "97.3%", "butter", 18)}
      {box(284, 66, 54, 43, "indigo")}
      {label(290, 78, "REPOS", "indigo")}
      {label(290, 101, "8", "indigo", 18)}
      {box(342, 66, 54, 43, "indigo")}
      {label(348, 78, "NAMING", "indigo")}
      {label(348, 101, "9.0", "indigo", 18)}
      {box(284, 113, 112, 43, "amber")}
      {label(291, 125, "PREDICTED ROLE", "amber")}
      {label(291, 144, "Data Scientist", "amber", 12)}
      {box(4, 183, 112, 66, "teal")}
      {label(11, 195, "WORK-LIFE BALANCE", "teal")}
      <path
        d={arc(60, 242, 32, 180, 319)}
        fill="none"
        stroke="var(--s-teal-accent)"
        strokeWidth="9"
      />
      <path
        d={arc(60, 242, 32, 322, 360)}
        fill="none"
        stroke="var(--s-teal-ink)"
        strokeOpacity=".25"
        strokeWidth="9"
      />
      {box(120, 183, 160, 66, "midnight")}
      {label(127, 195, "PEAK HOUR", "midnight")}
      {label(127, 211, "11:00 PM", "midnight", 13)}
      <path
        d="M120 238h22q10-1 16-10h18q8-30 13-31t10 27q8 2 12-20t11 19q8-39 14-37t13 28l31-9v37q0 7-7 7H127q-7 0-7-7Z"
        fill="var(--s-midnight-accent)"
        fillOpacity=".2"
        stroke="var(--s-midnight-accent)"
        strokeWidth="1.4"
      />
      {box(4, 253, 112, 43, "rose")}
      {label(11, 265, "COMMIT ENERGY", "rose")}
      {label(11, 284, "Concise", "rose", 13)}
      {box(120, 253, 160, 43, "butter")}
      {label(127, 265, "STYLE SCORE", "butter")}
      {Array.from({ length: 16 }, (_, i) => (
        <circle
          key={i}
          cx={130 + i * 9.3}
          cy="281"
          r="3.3"
          fill={`var(--s-butter-${i < 15 ? "accent" : "ink"})`}
          opacity={i < 15 ? 1 : 0.25}
        />
      ))}
      {box(284, 160, 112, 136, "teal")}
      {label(291, 172, "TECH STACK", "teal")}
      {STACK.map(([s, a, b]) => (
        <path
          key={s}
          d={arc(340, 232, 34, a, b)}
          fill="none"
          stroke={`var(--s-${s}-accent)`}
          strokeWidth="17"
        />
      ))}
      <text
        x="340"
        y="236"
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="var(--s-teal-ink)"
      >
        65%
      </text>
    </svg>
  );
}

export function CoderArtwork() {
  return (
    <div className="project-art coder-art">
      <div className="coder-scene">
        <MiniCard className="coder-back coder-back-one" />
        <MiniCard className="coder-back coder-back-two" />
        <MiniCard
          className="coder-front"
          title="An example Coder Card with coding style, activity and language charts."
        />
      </div>
    </div>
  );
}

/** neon.ai's homepage, set into the card's corner. */
export function NeonArtwork() {
  return (
    <div className="inset-art neon-inset">
      <svg
        viewBox="0 0 440 300"
        preserveAspectRatio="xMinYMin slice"
        role="img"
        aria-label="Neon.ai’s homepage, with the headline Own your AI. Don’t rent it."
      >
        <rect width="900" height="900" fill="var(--site)" />
        <g stroke="var(--site-ink)" strokeOpacity=".13">
          {Array.from({ length: 15 }, (_, i) => (
            <path key={i} d={`M${250 + i * 16} 60V240`} />
          ))}
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d={`M232 ${68 + i * 15}H640`} />
          ))}
        </g>
        <path
          d="M262 92h60v50h72M300 210v-40h52"
          fill="none"
          stroke="var(--site-accent)"
          strokeOpacity=".75"
          strokeWidth="1.4"
        />
        {[
          [262, 92],
          [394, 142],
          [300, 210],
          [352, 170],
        ].map(([x, y]) => (
          <path
            key={x}
            d={`M${x - 6} ${y}h12M${x} ${y - 6}v12`}
            stroke="var(--site-accent)"
            strokeWidth="1.6"
          />
        ))}
        <circle
          cx="28"
          cy="26"
          r="6"
          fill="none"
          stroke="var(--site-accent)"
          strokeWidth="3"
        />
        <text
          x="40"
          y="31"
          fontSize="14"
          fontWeight="800"
          fill="var(--site-ink)"
        >
          Neon.ai
        </text>
        <path d="M0 50H900" stroke="var(--site-ink)" strokeOpacity=".16" />
        <text
          x="22"
          y="116"
          fontSize="37"
          fontWeight="900"
          letterSpacing="-1.4"
          fill="var(--site-ink)"
        >
          Own your AI.
        </text>
        <text
          x="22"
          y="154"
          fontSize="37"
          fontWeight="900"
          letterSpacing="-1.4"
          fill="var(--site-accent)"
        >
          Don’t rent it.
        </text>
        <path
          d="M23 178h196M23 190h150"
          stroke="var(--site-ink)"
          strokeOpacity=".4"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <rect
          x="22"
          y="210"
          width="112"
          height="28"
          rx="14"
          fill="var(--site-accent)"
        />
        <text
          x="78"
          y="228"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill="var(--site-on)"
        >
          Watch a panel
        </text>
        <rect
          x="142"
          y="210"
          width="66"
          height="28"
          rx="14"
          fill="none"
          stroke="var(--site-ink)"
          strokeOpacity=".4"
        />
        <text
          x="175"
          y="228"
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill="var(--site-ink)"
        >
          Contact
        </text>
        {(
          [
            ["17", 22],
            ["2000", 122],
            ["$0", 232],
            ["BSD-3", 332],
          ] as const
        ).map(([n, x]) => (
          <g key={n}>
            <path
              d={`M${x} 268h82`}
              stroke="var(--site-ink)"
              strokeOpacity=".3"
            />
            <text
              x={x}
              y="294"
              fontSize="20"
              fontWeight="600"
              fill="var(--site-ink)"
            >
              {n}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

const lines = (x: number, y: number, widths: number[], gap = 11) =>
  widths.map((w, i) => (
    <path
      key={`${x}${y}${i}`}
      d={`M${x} ${y + i * gap}h${w}`}
      stroke="var(--art-ink)"
      strokeOpacity=".22"
      strokeWidth="4"
      strokeLinecap="round"
    />
  ));

/** The Syllabus Analyzer's course page, drawn on the card's own paper. */
export function SyllabusArtwork() {
  return (
    <div className="inset-art syllabus-inset" aria-hidden="true">
      <svg viewBox="0 0 420 300" preserveAspectRatio="xMinYMin slice">
        <rect width="900" height="900" fill="var(--art-paper)" />
        <rect width="92" height="900" fill="var(--art-soft)" />
        <text
          x="14"
          y="28"
          fontSize="10"
          fontWeight="600"
          fill="var(--art-ink)"
        >
          My courses
        </text>
        <rect x="12" y="40" width="68" height="26" rx="7" fill="var(--art-1)" />
        <text
          x="21"
          y="57"
          fontSize="10.5"
          fontWeight="700"
          fill="var(--art-on)"
        >
          CS571
        </text>
        <rect
          x="12"
          y="73"
          width="68"
          height="26"
          rx="7"
          fill="var(--art-paper)"
        />
        <text
          x="21"
          y="90"
          fontSize="10"
          fontWeight="550"
          fill="var(--art-ink)"
        >
          ECON 695
        </text>
        <text
          x="110"
          y="38"
          fontSize="25"
          fontWeight="800"
          fill="var(--art-ink)"
        >
          CS571
        </text>
        <text
          x="110"
          y="57"
          fontSize="12"
          fontWeight="650"
          fill="var(--art-ink)"
        >
          Building User Interfaces
        </text>
        {["Overview", "Calendar", "Staff", "Grading"].map((t, i) => (
          <text
            key={t}
            x={[110, 172, 232, 272][i]}
            y="84"
            fontSize="11"
            fontWeight={i ? 500 : 750}
            fill={i ? "var(--art-muted)" : "var(--art-1)"}
          >
            {t}
          </text>
        ))}
        <path d="M92 94H900" stroke="var(--art-ink)" strokeOpacity=".14" />
        <path d="M110 94h48" stroke="var(--art-1)" strokeWidth="3" />
        <g fill="var(--art-soft)">
          <rect x="110" y="108" width="290" height="50" rx="9" />
          <rect x="110" y="168" width="140" height="104" rx="9" />
          <rect x="260" y="168" width="140" height="104" rx="9" />
          <rect x="110" y="282" width="290" height="300" rx="9" />
        </g>
        <text x="122" y="127" fontSize="9.5" fill="var(--art-muted)">
          Credits
        </text>
        <text
          x="122"
          y="145"
          fontSize="14"
          fontWeight="750"
          fill="var(--art-ink)"
        >
          3
        </text>
        <text x="180" y="127" fontSize="9.5" fill="var(--art-muted)">
          Hours per week
        </text>
        <text
          x="180"
          y="145"
          fontSize="14"
          fontWeight="750"
          fill="var(--art-ink)"
        >
          6
        </text>
        <text x="284" y="127" fontSize="9.5" fill="var(--art-muted)">
          Grading
        </text>
        <text
          x="284"
          y="145"
          fontSize="12"
          fontWeight="750"
          fill="var(--art-ink)"
        >
          Points
        </text>
        <text
          x="122"
          y="188"
          fontSize="11"
          fontWeight="700"
          fill="var(--art-ink)"
        >
          Summary
        </text>
        {lines(124, 204, [108, 96, 112, 70])}
        <text
          x="272"
          y="188"
          fontSize="11"
          fontWeight="700"
          fill="var(--art-ink)"
        >
          Outcomes
        </text>
        {[204, 224, 244].map((y, i) => (
          <g key={y}>
            <circle cx="277" cy={y} r="3.6" fill="var(--art-1)" />
            {lines(289, y, [[88, 70, 92][i]])}
          </g>
        ))}
        <text
          x="122"
          y="304"
          fontSize="11"
          fontWeight="700"
          fill="var(--art-ink)"
        >
          Primary contacts
        </text>
      </svg>
    </div>
  );
}

/** The Projects card is a folder: its front carries the title, work sticks out. */
export function ProjectArtwork() {
  const sheet = (cls: string, children: React.ReactNode) => (
    <svg className={`folder-sheet ${cls}`} viewBox="0 0 120 92">
      <rect width="120" height="92" rx="9" fill="var(--art-paper)" />
      {children}
    </svg>
  );
  return (
    <div className="folder-card-art" aria-hidden="true">
      {sheet(
        "one",
        <>
          <path
            d="M12 16h44"
            stroke="var(--art-ink)"
            strokeOpacity=".5"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {[24, 38, 30, 48, 34, 20].map((h, i) => (
            <rect
              key={i}
              x={13 + i * 16.5}
              y={78 - h}
              width="11"
              height={h}
              rx="3"
              fill={i === 3 ? "var(--art-1)" : "var(--art-2)"}
            />
          ))}
        </>,
      )}
      {sheet(
        "two",
        <>
          <path
            d="M12 16h30"
            stroke="var(--art-ink)"
            strokeOpacity=".5"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M10 66q14-4 22-18t20 2 18-16 20-2 20-14"
            fill="none"
            stroke="var(--art-1)"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </>,
      )}
      {sheet(
        "three",
        Array.from({ length: 60 }, (_, i) => (
          <circle
            key={i}
            cx={15 + (i % 10) * 10}
            cy={15 + Math.floor(i / 10) * 11}
            r="3.1"
            fill="var(--art-1)"
            opacity={i < 43 ? 1 : 0.25}
          />
        )),
      )}
      <div className="folder-face" />
    </div>
  );
}

export function EnvelopeArtwork() {
  return (
    <svg className="envelope-svg" viewBox="0 0 130 120" aria-hidden="true">
      <path d="M8 52 65 8l57 44v80H8Z" fill="var(--art-2)" />
      <g className="envelope-letter">
        <rect
          x="22"
          y="14"
          width="86"
          height="90"
          rx="5"
          fill="var(--art-paper)"
        />
        <text
          x="32"
          y="36"
          fontSize="13"
          fontWeight="700"
          fill="var(--art-ink)"
        >
          Hello,
        </text>
        <path
          d="M33 47h60M33 56h44"
          stroke="var(--art-ink)"
          strokeOpacity=".25"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
      <path d="M8 52 65 92l57-40v80H8Z" fill="var(--art-1)" />
      <path
        d="M8 132 52 83M122 132 78 83"
        stroke="var(--art-on)"
        strokeOpacity=".35"
        strokeWidth="1.6"
      />
      <circle cx="65" cy="92" r="11" fill="var(--art-paper)" />
      <text
        x="65"
        y="96"
        textAnchor="middle"
        fontSize="10"
        fontWeight="800"
        fill="var(--art-ink)"
      >
        PS
      </text>
    </svg>
  );
}
