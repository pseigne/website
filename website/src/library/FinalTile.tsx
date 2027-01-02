// One final tile, drawn as the homepage draws it.
import { type CSSProperties } from "react";
import type { Size, TileId } from "../board/tiles";
import { homeTiles } from "../pages/homeTiles";
import type { CssVars } from "../theme/look";
import { chosenFor, designsOf } from ".";
import type { Controls } from "./kit";

export default function FinalTile({
  id,
  size: [w, h],
  wide,
  colors,
  controls,
}: {
  id: TileId;
  size: Size;
  /** The layout for bigger screens. */
  wide: boolean;
  /** Its theme's colors. Without them it keeps its own. */
  colors?: CssVars;
  controls: Controls;
}) {
  return (
    <div className={`bento-grid board ${wide ? "free" : "flow"}`}>
      <div
        data-tile={id}
        data-w={w}
        data-h={h}
        className={colors ? "cell themed" : "cell"}
        style={{ ...colors, "--zoom": 1 } as CSSProperties}
      >
        <div className="cell-body">
          {designsOf(id)
            .find((design) => design.id === chosenFor(id, {}))
            ?.render(controls) ?? homeTiles(controls)[id]}
        </div>
      </div>
    </div>
  );
}
