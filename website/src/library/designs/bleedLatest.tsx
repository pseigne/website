/* eslint-disable react-refresh/only-export-components */
// Newest versions of the Neon brand, and of before and after.
import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useOver, useScrub } from "../live";
import { Stage, times, type Design } from "../kit";
import { IDENTITY, neon, Poster, VISITORS } from "./bleed";
import { NEW, OLD, redesign } from "./bleedMore";
import { Picks } from "./project";

const design = (
  id: string,
  name: string,
  why: string,
  render: () => ReactNode,
): Design => ({ id, name, why, grows: true, render });

/* Neon: the parts of the brand. Each one is always whole, whatever its size. */
const PIECES: [name: string, art: ReactNode][] = [
  ["Logo", <i key="logo" className="b-emblem" />],
  ["Font", <b key="font">Aa</b>],
  [
    "Line",
    <b key="line" className="b-tagline">
      Own
      <br />
      your <span>AI.</span>
    </b>,
  ],
  [
    "Site",
    <img
      key="site"
      src="/projects/neon-ai/live/home.webp"
      alt=""
      draggable={false}
    />,
  ],
];
const PIECE_NAMES = PIECES.map(([name]) => name);

/** Flat blocks that touch. The one you are on takes more of the room. */
function Blocks({ cls }: { cls: string }) {
  const [over, setOver] = useState<number | null>(null);
  const [kept, setKept] = useState(0);
  const open = useNavigate();
  const shown = over ?? kept;
  return (
    <Poster
      {...neon}
      cls={cls}
      ask={IDENTITY}
      fact={VISITORS}
      controls={
        <div
          className="b-blocks"
          data-at={shown}
          role="group"
          aria-label="Parts of the brand"
        >
          {PIECES.map(([name, art], i) => (
            <button
              key={name}
              data-on={shown === i || undefined}
              aria-label={name}
              aria-pressed={shown === i}
              onPointerEnter={(event) =>
                event.pointerType === "mouse" && setOver(i)
              }
              onPointerLeave={() => setOver(null)}
              // The one that is open goes to the project, like the rest of the tile.
              onClick={() =>
                shown === i
                  ? open(neon.to, { state: { fromPortfolio: true } })
                  : setKept(i)
              }
            >
              <span className="b-piece">{art}</span>
            </button>
          ))}
        </div>
      }
    >
      {null}
    </Poster>
  );
}
function Pages() {
  const [over, scrub] = useScrub(PIECES.length);
  const [kept, setKept] = useState(0);
  const at = over ?? kept;
  return (
    <Poster
      {...neon}
      cls="b-pages"
      ask={IDENTITY}
      fact={VISITORS}
      at={at}
      events={scrub}
      controls={
        <div className="b-stage-picks">
          <Picks
            label="Parts of the brand"
            options={PIECE_NAMES}
            value={PIECE_NAMES[at]}
            onPick={(name) => setKept(PIECE_NAMES.indexOf(name))}
          />
        </div>
      }
    >
      {PIECES.map(([name, art], i) => (
        <div key={name} data-on={i === at || undefined}>
          <span className="b-piece">{art}</span>
        </div>
      ))}
    </Poster>
  );
}

/* Before and after */
const TWO = ["Before", "After"] as const;
const BeforeAfter = ({
  after,
  onSet,
}: {
  after: boolean;
  onSet: (after: boolean) => void;
}) => (
  <div className="b-stage-picks">
    <Picks
      label="Show"
      options={TWO}
      value={after ? "After" : "Before"}
      onPick={(one) => onSet(one === "After")}
    />
  </div>
);
const WORDY = [
  "AI Teams, Enterprise Agents,",
  "AI Companions, and Avatars",
  "You Truly Own.",
];
function Words() {
  const [after, set, events] = useOver();
  return (
    <Stage
      {...redesign}
      cls="d-bleed b-words"
      data-after={after || undefined}
      {...events}
    >
      <p className="b-wordy" aria-hidden={after || undefined}>
        {WORDY.map((line) => (
          <span key={line}>{line} </span>
        ))}
      </p>
      <p className="b-few" aria-hidden={!after || undefined}>
        <span>Own your AI.</span> <span>Don’t rent it.</span>
      </p>
      <h2>
        <i className="b-emblem" aria-hidden="true" />
        Neon.ai
      </h2>
      <BeforeAfter after={after} onSet={set} />
    </Stage>
  );
}
function Moves() {
  const [after, set, events] = useOver();
  return (
    <Stage
      {...redesign}
      cls="d-bleed b-moves"
      data-after={after || undefined}
      {...events}
    >
      <div aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          {times(5, (i) => (
            <path
              key={i}
              d={`M${48 + i * 9}-4C${58 + i * 8} ${34 - i * 3} ${82 + i * 4} ${30 - i * 2} 104 ${66 - i * 14}`}
            />
          ))}
        </svg>
        <i className="b-emblem" />
        {times(13, (i) => (
          <u key={i} />
        ))}
      </div>
      <h2>Neon.ai</h2>
      <BeforeAfter after={after} onSet={set} />
    </Stage>
  );
}
const VERSIONS = [
  ["June", OLD],
  ["Summer", "/projects/neon-ai/summer-2026-hero.webp"],
  ["Now", NEW],
] as const;
const WHEN = VERSIONS.map(([name]) => name);
function Deck() {
  const [over, scrub] = useScrub(VERSIONS.length);
  const [kept, setKept] = useState(2);
  const at = over ?? kept;
  return (
    <Stage {...redesign} cls="d-bleed b-deck" {...scrub}>
      <div data-at={at} aria-hidden="true">
        {VERSIONS.map(([name, src], i) => (
          <img
            key={name}
            src={src}
            alt=""
            draggable={false}
            data-place={i === at ? "front" : i < at ? "left" : "right"}
          />
        ))}
      </div>
      <h2>Neon.ai</h2>
      <div className="b-stage-picks">
        <Picks
          label="Show"
          options={WHEN}
          value={WHEN[at]}
          onPick={(name) => setKept(WHEN.indexOf(name))}
        />
      </div>
    </Stage>
  );
}

export const LATEST_POSTERS = {
  neon: [
    design(
      "blocks",
      "Four blocks",
      "The logo, the font, the line and the site, each in its own block. Point at or tap one and it grows.",
      () => <Blocks cls="b-quad" />,
    ),
    design(
      "row",
      "One row",
      "The headline gets the top, and the same four parts fill the bottom.",
      () => <Blocks cls="b-row" />,
    ),
    design(
      "pages",
      "One part at a time",
      "Each part fills the whole tile in its own color, with a button for each.",
      () => <Pages />,
    ),
  ],
  redesign: [
    design(
      "words",
      "The headline",
      "The old headline gets crossed out, and the new one takes over the tile.",
      () => <Words />,
    ),
    design(
      "moves",
      "The page moves around",
      "A drawing of the old page. Every part slides to where it is on the new one.",
      () => <Moves />,
    ),
    design(
      "deck",
      "June, summer, now",
      "All three homepages, each shown whole, with a button for each.",
      () => <Deck />,
    ),
  ],
};
