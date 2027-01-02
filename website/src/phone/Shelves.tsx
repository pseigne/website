// The homepage on a phone: a row of tiles for each topic, to swipe through sideways.
import { useState, type ReactNode } from "react";
import type { TileId } from "../board/tiles";
import type { VisitorId } from "../board/visitors";
import "./phone.css";

const SHELVES: { id: VisitorId; name: string; tiles: TileId[] }[] = [
  {
    id: "design",
    name: "Design and frontend",
    tiles: [
      "coder",
      "neon",
      "redesign",
      "syllabus",
      "process",
      "time",
      "archive",
    ],
  },
  {
    id: "data",
    name: "Data and research",
    tiles: ["songs", "study", "ballot", "methods", "history"],
  },
  {
    id: "runner",
    name: "Running",
    tiles: ["tracker", "athletics", "paces"],
  },
];
/** The tiles about me, in two columns. A row is 78px. */
const ABOUT: [id: TileId, w: 1 | 2, h: number][] = [
  ["photo", 1, 4],
  ["resume", 1, 2],
  ["socials", 1, 2],
  ["education", 2, 3],
  ["places", 1, 4],
  ["tools", 1, 2],
  ["contact", 1, 2],
];

export default function Shelves({
  visitor,
  tile,
}: {
  /** Who the page opened for. Their shelf comes first. */
  visitor: VisitorId;
  /** Draws a tile, in its cell. */
  tile: (id: TileId, size?: [w: number, h: number]) => ReactNode;
}) {
  // Set once: Doug's buttons scroll to a shelf, so it must not move under them.
  const [shelves] = useState(() => [
    ...SHELVES.filter(({ id }) => id === visitor),
    ...SHELVES.filter(({ id }) => id !== visitor),
  ]);
  return (
    <>
      <div className="bento-grid board flow ph-bento">
        {tile("intro", [2, 4])}
      </div>
      {shelves.map(({ id, name, tiles }) => (
        <section key={id} id={`shelf-${id}`} className="ph-shelf">
          <h2>{name}</h2>
          <div className="bento-grid board flow ph-row">
            {tiles.map((tileId) => tile(tileId))}
          </div>
        </section>
      ))}
      <section className="ph-shelf">
        <h2>About me</h2>
        <div className="bento-grid board flow ph-bento">
          {ABOUT.map(([id, w, h]) => tile(id, [w, h]))}
        </div>
      </section>
    </>
  );
}
