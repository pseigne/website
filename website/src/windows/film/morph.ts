// Tiles that change shape, place and picture from one rest to the next.
import { clamp, mix, seg } from "./engine";
import { areaOf } from "./float";

/** What a tile shows and where it is, in twelfths of the picture's area. */
export type Tile = [face: string, x: number, y: number, w: number, h: number];
/** Where the tiles are each time they come to rest. A gap is a tile that isn't out. */
export type Rests = (Tile | null)[][];

/** The faces each tile ever shows. */
export const shownBy = (rests: Rests) =>
  Array.from(
    { length: Math.max(...rests.map((rest) => rest.length)) },
    (_, i) => [
      ...new Set(rests.flatMap((rest) => (rest[i] ? [rest[i][0]] : []))),
    ],
  );
/** Where a tile that isn't out waits: the nearest place it was or will be. */
const placeOf = (rests: Rests, rest: number, i: number): Tile => {
  for (let k = 0; k < rests.length; k++)
    for (const near of [rest - k, rest + k]) {
      const tile = rests[near]?.[i];
      if (tile) return tile;
    }
  return ["", 0, 0, 12, 12];
};
export type Area = ReturnType<typeof tileArea>;
/** The space the tiles share. A wide and low window would stretch them, so it keeps its
 *  shape. */
export const tileArea = (
  w: number,
  h: number,
  under: number,
  room?: [number, number],
) => {
  const area = areaOf({ w, h, under });
  const { x, aw, wide } = area;
  // On a phone, the words above and the hint below decide how much room there is.
  const [top, bottom] = room ?? [area.y - area.ah / 2, area.y + area.ah / 2];
  const y = (top + bottom) / 2;
  const ah = bottom - top;
  const tw = Math.min(aw, ah * 1.16);
  const th = Math.min(ah, tw * (wide ? 1.2 : 1.36));
  return {
    tw,
    th,
    x0: x - tw / 2,
    y0: y - th / 2,
    gap: clamp(tw * 0.016, 6, 12),
    round: clamp(tw * 0.034, 13, 26),
  };
};
export const boxOf = ([, x, y, w, h]: Tile, { x0, y0, tw, th, gap }: Area) => [
  x0 + (x / 12) * tw + gap / 2,
  y0 + (y / 12) * th + gap / 2,
  (w / 12) * tw - gap,
  (h / 12) * th - gap,
];
export const drawTiles = (
  root: HTMLElement,
  rests: Rests,
  at: number,
  { h, open, area }: { h: number; open: number; area: Area },
) => {
  const from = Math.floor(at);
  const part = at - from;
  const enter = 1 - (1 - open) ** 3;
  root.style.setProperty("--n", `${clamp(area.tw / 44, 11.5, 17)}px`);
  [...root.children].forEach((child, i) => {
    const element = child as HTMLElement;
    const a = rests[from][i];
    const b = rests[Math.min(from + 1, rests.length - 1)][i];
    // The tiles set off one after another.
    const wait = Math.min(0.24, i * 0.045);
    const t = seg(part, wait, wait + 0.76);
    const shown = a && b ? 1 : a ? 1 - clamp(t * 1.7) : b ? clamp(t * 2) : 0;
    element.style.visibility = shown < 0.005 ? "hidden" : "visible";
    if (shown < 0.005) return;
    const one = boxOf(a ?? placeOf(rests, from, i), area);
    const two = boxOf(b ?? placeOf(rests, from, i), area);
    const [x, y, bw, bh] = one.map((n, k) => mix(n, two[k], t));
    // A new one grows out from behind the others. Mid-move, all of them lift a little.
    const grown = a && b ? 1 : mix(0.72, 1, a ? 1 - t : t);
    const lift = Math.sin(t * Math.PI);
    const { style } = element;
    style.left = `${x}px`;
    style.top = `${y}px`;
    style.width = `${bw}px`;
    style.height = `${bh}px`;
    style.borderRadius = `${area.round}px`;
    style.opacity = String(shown);
    style.transform =
      open < 1
        ? `translate3d(0, ${(1 - enter) * h * (0.5 + i * 0.12)}px, 0) rotateX(${(1 - enter) * 34}deg)`
        : `scale(${grown * (1 - lift * 0.05)}) rotate(${lift * (i % 2 ? 2.4 : -2.4)}deg)`;
    for (const face of element.children as unknown as HTMLElement[]) {
      const key = face.dataset.face;
      const was = a?.[0] === key;
      const will = b?.[0] === key;
      // The next picture covers the last one while the tile is on its way.
      const there =
        was && will
          ? 1
          : was
            ? b && !(from === 0 && element.querySelector("[data-wipe]"))
              ? 1 - seg(t, 0.55, 0.75)
              : 1
            : will
              ? a
                ? seg(t, 0.26, 0.46)
                : 1
              : 0;
      face.style.visibility = there < 0.005 ? "hidden" : "inherit";
      face.style.opacity = String(there);
      face.style.zIndex = will ? "1" : "0";
      // Its pieces come in while the tile is still settling.
      face.style.setProperty(
        "--in",
        was ? (from ? "1" : String(enter)) : String(seg(part, 0.36, 1)),
      );
      // One page over another version of itself wipes across on a diagonal.
      if (face.dataset.wipe === undefined) continue;
      const wiping = from === 0 && will && !was;
      const cut = mix(-30, 130, seg(part, 0.1, 0.9));
      face.style.clipPath = wiping
        ? `polygon(0 0, ${cut + 15}% 0, ${cut - 15}% 100%, 0 100%)`
        : "";
      if (wiping) {
        face.style.opacity = "1";
        face.style.visibility = "inherit";
      }
    }
  });
};
