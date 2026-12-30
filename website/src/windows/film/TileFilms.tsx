// The windows told only with tiles. Each one is its faces and where they rest.
import { useRef, type RefObject } from "react";
import { mix, seg, still, useDraw, type Draw } from "./engine";
import { areaOf, drift } from "./float";
import { drawTiles, shownBy, tileArea, type Rests } from "./morph";
import { HISTORY, MEMO, SPLITS, TIME } from "./tileFaces";
import { Tiles, type Faces } from "./Tiles";

type Props = { draws: RefObject<Set<Draw>> };
/** Where the words of each scene end. */
const endsOf = (root: HTMLElement) =>
  [
    ...root
      .closest(".f-stage")!
      .querySelectorAll<HTMLElement>(".f-words section"),
  ].map((words) => {
    const last = words.lastElementChild as HTMLElement;
    return words.offsetTop + last.offsetTop + last.offsetHeight;
  });
function TileFilm({
  draws,
  faces,
  rests,
}: Props & { faces: Faces; rests: Rests }) {
  const tiles = useRef<HTMLDivElement>(null);
  const under = useRef({ size: "", tops: [0] });
  useDraw(draws, ({ p, w, h, open, time }) => {
    const root = tiles.current!;
    const at = Math.min(rests.length - 1, p);
    const { wide, y, ah } = areaOf({ w, h });
    let room: [number, number] | undefined;
    if (!wide) {
      const size = `${w} ${h}`;
      if (under.current.size !== size)
        under.current = { size, tops: endsOf(root) };
      const { tops } = under.current;
      const from = Math.floor(at);
      const next = Math.min(from + 1, tops.length - 1);
      const top = mix(tops[from], tops[next], seg(at - from, 0, 1));
      const hint = 26 * (1 - seg(at, 0, 0.6));
      room = [Math.max(y - ah / 2, top + 14), y + ah / 2 - hint];
    }
    const area = tileArea(w, h, room);
    drawTiles(root, rests, at, { h, open, area });
    root.style.transform = `translate3d(0, ${drift(time, 0, 3)}px, 0)`;
    return !still();
  });
  return (
    <div className="f-set" aria-hidden="true">
      <Tiles ref={tiles} shown={shownBy(rests)} faces={faces} />
    </div>
  );
}

const SPLITS_AT: Rests = [
  [
    ["goal", 0, 0, 12, 5],
    ["track", 0, 5, 12, 7],
  ],
  [
    ["nine", 0, 0, 4.6, 5],
    ["start", 0, 5, 12, 7],
    null,
    null,
    ["four", 4.6, 0, 7.4, 5],
  ],
  [
    ["lap1", 0, 0, 6, 4],
    ["lap4", 0, 8, 12, 4],
    ["lap2", 6, 0, 6, 4],
    null,
    ["lap3", 0, 4, 12, 4],
  ],
  [
    ["indoor", 0, 0, 5, 6],
    ["outdoor", 5, 0, 7, 6],
    ["races", 0, 6, 12, 6],
  ],
  [null, ["week", 0, 0, 12, 8], ["miles", 0, 8, 6, 4], ["left", 6, 8, 6, 4]],
];
const TIME_AT: Rests = [
  [
    ["year", 0, 0, 12, 8.4],
    ["percent", 0, 8.4, 12, 3.6],
  ],
  [
    ["month", 0, 0, 6.6, 6.4],
    ["decade", 6.6, 0, 5.4, 6.4],
    ["century", 0, 6.4, 6.6, 5.6],
    ["millennium", 6.6, 6.4, 5.4, 5.6],
  ],
  [
    ["clock", 0, 0, 7, 7.4],
    ["days", 7, 0, 5, 7.4],
    ["html", 0, 7.4, 4, 4.6],
    ["css", 4, 7.4, 4, 4.6],
    ["js", 8, 7.4, 4, 4.6],
  ],
];
const HISTORY_AT: Rests = [
  [
    ["church", 0, 0, 6, 12],
    ["crown", 6, 0, 6, 12],
  ],
  [
    ["took1482", 6, 0, 6, 5.4],
    ["took1483", 0, 5.4, 12, 6.6],
    ["took1478", 0, 0, 6, 5.4],
  ],
  [null, ["barcelona", 0, 0, 12, 6], null, ["valencia", 0, 6, 12, 6]],
  [null, ["belief", 0, 0, 5.4, 12], null, ["blood", 5.4, 0, 6.6, 12]],
  [null, null, null, ["law", 0, 1, 12, 10]],
];
const MEMO_AT: Rests = [
  [
    ["capitol", 0, 0, 12, 7.4],
    ["coin", 0, 7.4, 5, 4.6],
    ["letter", 5, 7.4, 7, 4.6],
  ],
  [["genius", 0, 0.8, 12, 10.4]],
  [["clarity", 0, 0.8, 12, 10.4]],
  [
    ["sec", 0, 0, 7.4, 12],
    ["cftc", 7.4, 0, 4.6, 12],
  ],
  [
    ["lummis", 0, 0, 6, 8.2],
    ["warren", 6, 0, 6, 8.2],
    ["agree", 0, 8.2, 6, 3.8],
    ["agree2", 6, 8.2, 6, 3.8],
  ],
];
export const SplitsFilm = (props: Props) => (
  <TileFilm {...props} faces={SPLITS} rests={SPLITS_AT} />
);
export const TimeFilm = (props: Props) => (
  <TileFilm {...props} faces={TIME} rests={TIME_AT} />
);
export const HistoryFilm = (props: Props) => (
  <TileFilm {...props} faces={HISTORY} rests={HISTORY_AT} />
);
export const MemoFilm = (props: Props) => (
  <TileFilm {...props} faces={MEMO} rests={MEMO_AT} />
);
