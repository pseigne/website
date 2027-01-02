import type { Size } from "../board/tiles";
import { useLayoutEffect, useState } from "react";

const MARGIN = 12;
export const GAP = 10;

/** Sets the sizes the current tiles' styles read, as Home.tsx does, so they look as they do on the homepage. */
export function useTileSize(
  /** The library pages that shrink their tiles draw them as a window this wide would. */
  least = 0,
) {
  const [windowWidth, setWidth] = useState(
    () => document.documentElement.clientWidth,
  );
  useLayoutEffect(() => {
    const update = () => setWidth(document.documentElement.clientWidth);
    addEventListener("resize", update);
    return () => removeEventListener("resize", update);
  }, []);
  const wide = windowWidth >= 700;
  const width = wide ? Math.max(windowWidth, least) : windowWidth;
  const columns = width >= 1100 ? 3 : 2;
  const big = (width - 2 * MARGIN - (columns - 1) * GAP) / columns;
  const tall = big * 0.573;
  useLayoutEffect(() => {
    const root = document.documentElement;
    const layout = {
      "board-wide": wide,
      "board-650": wide,
      "board-short": wide && tall < 230,
      "board-under-1024": !wide,
      "board-under-360": width < 360,
    };
    for (const [name, on] of Object.entries(layout))
      root.classList.toggle(name, on);
    root.style.setProperty(
      "--vw",
      `${wide ? (big * 3 + 44) / 100 : width / 100}px`,
    );
    root.style.setProperty(
      "--vh",
      `${wide ? (tall * 3 + 100) / 100 : innerHeight / 100}px`,
    );
    return () => {
      root.classList.remove(...Object.keys(layout));
      root.style.removeProperty("--vw");
      root.style.removeProperty("--vh");
    };
  }, [wide, big, tall, width]);
  return { wide, tall, width: width - 2 * MARGIN };
}

export type TileSize = [name: string, size: Size | null];
/** The sizes the library can show. The first is each tile's own, from the homepage. */
export const SIZES: TileSize[] = [
  ["Homepage", null],
  ["Small", [1, 1]],
  ["Short", [2, 1]],
  ["Narrow", [1, 2]],
  ["Regular", [2, 2]],
  ["Large", [2, 3]],
  ["Wide", [3, 2]],
];
