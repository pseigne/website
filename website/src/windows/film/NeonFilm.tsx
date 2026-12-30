// One set of tiles the whole way, like the Coder Cards film. The homepage is the first of
// them. It makes room for a tile per page, and the tiles keep changing shape and picture
// until the ones that didn't match close up into the brand's own. Then the live page opens.
import { useRef, type RefObject } from "react";
import { clamp, mix, seg, still, useDraw, type Draw } from "./engine";
import { areaOf, drift } from "./float";
import NeonBackground from "./NeonBackground";
import { FACES } from "./neonTiles";
import { Browser } from "./props";

const AT = "/projects/neon-ai/";
/** What a tile shows and where it is, in twelfths of the picture's area. */
type Tile = [face: string, x: number, y: number, w: number, h: number];
const LOGO: Tile = ["emblem", 0, 0, 6.6, 7.6];
const TYPE: Tile = ["type", 6.6, 0, 5.4, 7.6];
/** Each row is one place the tiles come to rest. A gap is a tile that isn't out yet, or has
 *  gone. A tile that goes on to the same face as others closes up behind them. */
const RESTS: (Tile | null)[][] = [
  // The homepage, before and after
  [["old", 0, 1.2, 12, 9.6]],
  [["home", 0, 1.2, 12, 9.6]],
  // The pages it needs: the products, then what people build with them
  [
    ["home", 0, 0, 5.4, 5.4],
    ["ccai", 0, 5.4, 6.6, 6.6],
    ["brain", 5.4, 0, 6.6, 5.4],
    ["private", 6.6, 5.4, 5.4, 6.6],
  ],
  [
    ["advising", 0, 0, 6.8, 5.6],
    ["experts", 6.8, 0, 5.2, 6.6],
    ["review", 0, 5.6, 4.8, 6.4],
    ["code", 4.8, 6.6, 7.2, 5.4],
  ],
  // What each product does, in one verb
  [
    null,
    ["convene", 0, 6.6, 12, 5.4],
    ["forge", 0, 0, 6.4, 6.6],
    ["own", 6.4, 0, 5.6, 6.6],
  ],
  // Facts, then projects
  [
    null,
    ["founded", 7, 0, 5, 6.8],
    ["patents", 0, 0, 7, 6.8],
    ["fees", 0, 6.8, 12, 5.2],
  ],
  [
    null,
    ["advisingLive", 7.2, 0, 4.8, 7.2],
    ["cards", 0, 0, 7.2, 7.2],
    ["codeSoon", 0, 7.2, 12, 4.8],
  ],
  // Nothing matches
  [
    ["logoSite", 0, 0, 7, 3.2],
    ["font1", 8.6, 3.2, 3.4, 4.4],
    ["logoCompare", 3.2, 3.2, 5.4, 2.2],
    ["logoShield", 3.2, 5.4, 5.4, 2.2],
    ["logoPlain", 7, 7.6, 5, 1.8],
    ["mix1", 7, 0, 5, 3.2],
    ["mix2", 0, 3.2, 3.2, 4.4],
    ["mix3", 3.4, 7.6, 3.6, 4.4],
    ["font2", 0, 7.6, 3.4, 4.4],
    ["font3", 7, 9.4, 5, 2.6],
  ],
  // The brand guidelines
  [
    LOGO,
    TYPE,
    LOGO,
    LOGO,
    LOGO,
    ["red", 8.4, 7.6, 3.6, 4.4],
    ["purple", 0, 7.6, 4.8, 4.4],
    ["cyan", 4.8, 7.6, 3.6, 4.4],
    TYPE,
    TYPE,
  ],
  // The live page has the window to itself
  [],
  // Then the other pages around it. The live page goes in the gap.
  [
    null,
    ["pageCcai", 0, 5, 6.4, 3.6],
    ["pageBrain", 7.6, 0, 4.4, 5],
    ["pagePlatform", 6.4, 5, 5.6, 3.6],
    ["pageSolutions", 0, 8.6, 5.6, 3.4],
    ["pageResearch", 5.6, 8.6, 6.4, 3.4],
  ],
  [],
];
/** The rests that matter to the parts that aren't tiles. */
const MIXED = 7;
const BRAND = 8;
const LIVE = 9;
const PAGES = 10;
const COUNT = Math.max(...RESTS.map((rest) => rest.length));
/** The faces each tile ever shows. */
const SHOWN = Array.from({ length: COUNT }, (_, i) => [
  ...new Set(RESTS.flatMap((rest) => (rest[i] ? [rest[i][0]] : []))),
]);
/** Where a tile that isn't out waits: behind the nearest place it was or will be. */
const placeOf = (rest: number, i: number): Tile => {
  for (let k = 0; k < RESTS.length; k++)
    for (const near of [rest - k, rest + k]) {
      const tile = RESTS[near]?.[i];
      if (tile) return tile;
    }
  return LOGO;
};
/** The live homepage, in the three parts it stops at. */
const HOME = ["home", "forge", "teams"];
/** A screenshot's height for its width. */
const PAGE = 680 / 1280;
const FRAME = 26;

export default function NeonFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const tiles = useRef<HTMLDivElement>(null);
  const night = useRef<HTMLDivElement>(null);
  const lines = useRef<SVGSVGElement>(null);
  const live = useRef<HTMLDivElement>(null);
  const home = useRef<HTMLDivElement>(null);
  const emblem = useRef<HTMLImageElement>(null);

  useDraw(draws, ({ p, w, h, open, stop, time }) => {
    // Two scenes rest twice, so there are two more rests than scenes.
    const at = Math.min(RESTS.length - 1, p + stop(2) + stop(4));
    const from = Math.floor(at);
    const part = at - from;
    const { wide, x, y, aw, ah } = areaOf({ w, h });
    // Wide and low windows would stretch the tiles, so their area keeps its shape.
    const tw = Math.min(aw, ah * 1.16);
    const th = Math.min(ah, tw * 1.2);
    const x0 = x - tw / 2;
    const y0 = y - th / 2;
    const gap = clamp(tw * 0.016, 6, 12);
    const round = clamp(tw * 0.034, 13, 26);
    const enter = 1 - (1 - open) ** 3;
    const root = tiles.current!;
    root.style.setProperty("--n", `${clamp(tw / 44, 11.5, 17)}px`);
    root.style.zIndex = at > LIVE ? "5" : "1";

    // The live page, and its place among the others
    const page = Math.min(aw, (ah - FRAME) / PAGE);
    const small = (7.6 / 12) * tw - gap;
    const smallScale = Math.min(
      small / page,
      ((5 / 12) * th - gap) / (page * PAGE + FRAME),
    );

    const box = ([, bx, by, bw, bh]: Tile) => [
      x0 + (bx / 12) * tw + gap / 2,
      y0 + (by / 12) * th + gap / 2,
      (bw / 12) * tw - gap,
      (bh / 12) * th - gap,
    ];
    [...root.children].forEach((child, i) => {
      const element = child as HTMLElement;
      const a = RESTS[from][i];
      const b = RESTS[Math.min(from + 1, RESTS.length - 1)][i];
      // The tiles set off one after another.
      const wait = Math.min(0.24, i * 0.045);
      const t = seg(part, wait, wait + 0.76);
      const shown = a && b ? 1 : a ? 1 - clamp(t * 1.7) : b ? clamp(t * 2) : 0;
      element.style.visibility = shown < 0.005 ? "hidden" : "visible";
      if (shown < 0.005) return;
      const one = box(a ?? placeOf(from, i));
      const two = box(b ?? placeOf(from, i));
      const [bx, by, bw, bh] = one.map((n, k) => mix(n, two[k], t));
      // A new one grows out from behind the others. Mid-move, all of them lift a little.
      const grown = a && b ? 1 : mix(0.72, 1, a ? 1 - t : t);
      const lift = Math.sin(t * Math.PI);
      const { style } = element;
      style.left = `${bx}px`;
      style.top = `${by}px`;
      style.width = `${bw}px`;
      style.height = `${bh}px`;
      style.borderRadius = `${round}px`;
      style.opacity = String(shown);
      style.transform =
        i || at > 1
          ? `scale(${grown * (1 - lift * 0.05)}) rotate(${lift * (i % 2 ? 2.4 : -2.4)}deg)`
          : `translate3d(0, ${(1 - enter) * h * 0.5}px, 0) rotateX(${(1 - enter) * 34}deg)`;
      for (const face of element.children as unknown as HTMLElement[]) {
        const key = face.dataset.face;
        const was = a?.[0] === key;
        const will = b?.[0] === key;
        const there =
          was && will
            ? 1
            : was
              ? b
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
        // The new headline wipes over the old one on a diagonal.
        const wiping = i === 0 && from === 0 && will && !was;
        const cut = mix(-30, 130, seg(part, 0.1, 0.9));
        face.style.clipPath = wiping
          ? `polygon(0 0, ${cut + 15}% 0, ${cut - 15}% 100%, 0 100%)`
          : "";
        if (wiping) face.style.opacity = "1";
        if (wiping) face.style.visibility = "inherit";
      }
    });

    // The logo's tile grows until it is the whole window, and the logo goes to the corner.
    const fold = seg(at, BRAND + 0.06, BRAND + 0.55);
    const [lx, ly, lw, lh] = box(LOGO);
    const ready = seg(at, MIXED + 0.62, MIXED + 0.98);
    const dark = night.current!.style;
    dark.left = `${mix(lx, 0, fold)}px`;
    dark.top = `${mix(ly, 0, fold)}px`;
    dark.width = `${mix(lw, w, fold)}px`;
    dark.height = `${mix(lh, h, fold)}px`;
    dark.borderRadius = `${round * (1 - fold)}px`;
    dark.visibility = at > BRAND + 0.02 ? "visible" : "hidden";
    night
      .current!.closest(".f-stage")!
      .toggleAttribute("data-brand", at > BRAND + 0.45);
    const size = mix(Math.min(lw, lh) * 0.62, 46, fold);
    const mark = emblem.current!.style;
    mark.width = mark.height = `${size}px`;
    mark.left = `${mix(lx + lw / 2, 87, fold) - size / 2}px`;
    mark.top = `${mix(ly + lh / 2, 56, fold) - size / 2}px`;
    mark.transform = `rotate(${(1 - ready) * -120}deg) scale(${mix(0.4, 1, ready)})`;
    mark.visibility = ready > 0 ? "visible" : "hidden";
    // A phone's corner belongs to the title.
    mark.opacity = String(ready * (wide ? 1 : 1 - fold));

    // The site's own background draws itself in.
    const [, marks, flow] = lines.current!.children;
    lines.current!.style.visibility = at > BRAND + 0.1 ? "visible" : "hidden";
    (marks as SVGGElement).style.opacity = String(
      seg(at, BRAND + 0.45, BRAND + 0.9),
    );
    [...flow.children].forEach((child, i) => {
      const t = seg(at, BRAND + 0.12 + i * 0.02, BRAND + 0.6 + i * 0.02);
      const [path, ring] = child.children as unknown as SVGElement[];
      path.style.strokeDashoffset = String(1 - t);
      path.style.opacity = t > 0 ? "1" : "0";
      if (ring) ring.style.opacity = String(clamp((t - 0.9) * 10));
    });

    // The live page opens and scrolls, joins the other pages as one of the tiles, and
    // comes back at the end.
    const near = seg(at, BRAND + 0.3, BRAND + 0.9);
    const join =
      seg(at, LIVE + 0.1, LIVE + 0.8) *
      (1 - seg(at, PAGES + 0.12, PAGES + 0.8));
    const whole = page * PAGE + FRAME;
    // The last words on a phone are longer, so the window sits lower under them.
    const dip = wide
      ? 0
      : seg(at, PAGES + 0.12, PAGES + 0.8) *
        Math.max(0, h - 14 - whole / 2 - y);
    const frame = live.current!.firstElementChild as HTMLElement;
    const scale = mix(1, smallScale, join);
    frame.style.width = `${page}px`;
    frame.style.height = `${whole}px`;
    frame.style.left = `${mix(x, x0 + gap / 2 + small / 2, join) - page / 2}px`;
    frame.style.top = `${mix(y, y0 + ((5 / 12) * th) / 2, join) - whole / 2}px`;
    frame.style.transform = `translate3d(0, ${(1 - near) * h * 0.9 + dip}px, 0) scale(${scale})`;
    frame.style.visibility = near > 0 ? "visible" : "hidden";
    const down = stop(7) * (1 - seg(at, LIVE + 0.05, LIVE + 0.5));
    [...home.current!.children].forEach((shot, i) => {
      (shot as HTMLElement).style.transform =
        `translate3d(0, ${(i - down) * 100}%, 0)`;
    });
    root.style.transform = `translate3d(0, ${at < LIVE && !still() ? drift(time, 0, 3) : 0}px, 0)`;
    return !still() && at < BRAND;
  });
  return (
    <div className="f-set" aria-hidden="true">
      <div ref={tiles} className="n-tiles">
        {SHOWN.map((faces, i) => (
          <div key={i} className="n-tile">
            {faces.map((key) => (
              <div
                key={key}
                data-face={key}
                className={`n-face n-${FACES[key][0].replace(" ", " n-").replace("n-n-", "n-")}`}
              >
                {FACES[key][1]}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div ref={night} className="f-block f-night" />
      <NeonBackground ref={lines} />
      <div ref={live} className="f-live">
        <Browser url="neon.ai">
          <div ref={home} className="f-home">
            {HOME.map((name) => (
              <img key={name} src={`${AT}live/${name}.webp`} alt="" />
            ))}
          </div>
          <img className="f-nav" src={`${AT}live/home-bar.webp`} alt="" />
        </Browser>
      </div>
      <img
        ref={emblem}
        className="f-block"
        src="/images/neon-brand/emblem.svg"
        alt=""
      />
    </div>
  );
}
