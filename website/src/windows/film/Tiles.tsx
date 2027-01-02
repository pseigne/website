import type { ReactNode, Ref } from "react";
import "./neon.css";
import "./tiles.css";

/** Every face a tile can show: how it looks, and what is on it. */
export type Faces = Record<string, [look: string, face: ReactNode]>;
/** The tiles that morph.ts moves around. Each has all of its faces on it at once. */
export const Tiles = ({
  ref,
  shown,
  faces,
}: {
  ref: Ref<HTMLDivElement>;
  shown: string[][];
  faces: Faces;
}) => (
  <div ref={ref} className="n-tiles">
    {shown.map((keys, i) => (
      <div key={i} className="n-tile">
        {keys.map((key) => (
          <div
            key={key}
            data-face={key}
            data-wipe={key === "home" ? "" : undefined}
            className={`n-face ${faces[key][0]
              .split(" ")
              .map((look) => `n-${look}`)
              .join(" ")}`}
          >
            {faces[key][1]}
          </div>
        ))}
      </div>
    ))}
  </div>
);
