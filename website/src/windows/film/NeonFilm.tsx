// One set of tiles the whole way, like the Coder Cards film. The homepage is the first of
// them. It makes room for a tile per page, and the tiles keep changing shape and picture
// until the ones that didn't match close up into the brand's own. Then the live page opens.
import { useRef, type RefObject } from "react";
import { clamp, mix, seg, still, useDraw, type Draw } from "./engine";
import { areaOf, drift } from "./float";
import NeonBackground from "./NeonBackground";
import { boxOf, drawTiles, shownBy, tileArea, type Tile } from "./morph";
import { FACES } from "./neonTiles";
import { Tiles } from "./Tiles";
import { Browser } from "./props";

const AT = "/projects/neon-ai/";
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
    ["pageCcai", 0, 4.2, 6, 3.6],
    ["pageBrain", 6, 0.6, 6, 3.6],
    ["pagePlatform", 6, 4.2, 6, 3.6],
    ["pageSolutions", 0, 7.8, 6, 3.6],
    ["pageResearch", 6, 7.8, 6, 3.6],
  ],
  [],
];
/** The rests that matter to the parts that aren't tiles. */
const MIXED = 7;
const BRAND = 8;
const LIVE = 9;
const PAGES = 10;
const SHOWN = shownBy(RESTS);
/** The live homepage, in the three parts it stops at. */
const HOME = ["home", "forge", "teams"];
/** A screenshot's height for its width. */
const PAGE = 680 / 1280;
/** The same without the site's menu. */
const PART = 636 / 1280;
const FRAME = 26;

export default function NeonFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const tiles = useRef<HTMLDivElement>(null);
  const night = useRef<HTMLDivElement>(null);
  const lines = useRef<SVGSVGElement>(null);
  const live = useRef<HTMLDivElement>(null);
  const home = useRef<HTMLDivElement>(null);
  const emblem = useRef<HTMLImageElement>(null);

  useDraw(draws, ({ p, w, h, open, stop, time, hero, under }) => {
    // Two scenes rest twice, so there are two more rests than scenes.
    const at = Math.min(RESTS.length - 1, p + stop(2) + stop(4));
    const { wide, x, y, aw, ah } = areaOf({ w, h, under });
    const root = tiles.current!;
    const area = tileArea(w, h, under);
    const { x0, y0, tw, th, gap, round } = area;
    root.style.zIndex = at > LIVE ? "5" : "1";

    // The live page, and its place among the others
    const alone = Math.min(aw, (ah - FRAME) / PAGE);
    // A phone's window opens downward until all three parts of the homepage show. A short
    // phone doesn't have the room, so there the page scrolls the rest of the way.
    const fits = ((ah - FRAME) / aw - PAGE) / PART;
    const more = wide ? 0 : fits < 1.4 ? Math.max(0, fits) : 2;
    const page = wide
      ? alone
      : mix(Math.min(aw, (ah - FRAME) / (PAGE + more * PART)), alone, hero);
    const small = (6 / 12) * tw - gap;
    const smallScale = Math.min(
      small / page,
      ((3.6 / 12) * th - gap) / (page * PAGE + FRAME),
    );

    const box = (tile: Tile) => boxOf(tile, area);
    drawTiles(root, RESTS, at, { h, open, area });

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
    const parts = Math.min(more, stop(7) * (1 - join));
    const whole = page * (PAGE + parts * PART) + FRAME;
    // It opens downward, from the top of the room it will take.
    const lower = wide
      ? 0
      : (1 - join) * (1 - hero) * ((parts - more) / 2) * page * PART;
    const frame = live.current!.firstElementChild as HTMLElement;
    const scale = mix(1, smallScale, join);
    frame.style.width = `${page}px`;
    frame.style.height = `${whole}px`;
    frame.style.left = `${mix(x, x0 + gap / 2 + small / 2, join) - page / 2}px`;
    frame.style.top = `${mix(y, y0 + (2.4 / 12) * th, join) - whole / 2}px`;
    frame.style.transform = `translate3d(0, ${(1 - near) * h * 0.9 + lower}px, 0) scale(${scale})`;
    frame.style.visibility = near > 0 || hero > 0 ? "visible" : "hidden";
    // On the summary it stands in front of the old homepage, and scrolling takes it away.
    if (hero > 0) {
      const come = 1 - (1 - clamp(open * 1.6 - 0.6)) ** 3;
      const off = 1 - hero;
      const size = wide ? 0.96 : 0.84;
      frame.style.transform = `translate3d(${aw * (wide ? 0.03 : 0.05) + off * w * 0.5}px, ${ah * (wide ? 0.19 : 0.23) + off * h * 0.5 + (1 - come) * h * 0.6 + drift(time, 1, 4)}px, ${off * 260}px) rotateY(${-9 - off * 24}deg) rotateX(3deg) scale(${size})`;
    }
    Object.assign(
      home.current!.style,
      wide
        ? { inset: "" }
        : {
            inset: `${page * (PAGE - PART)}px 0 auto`,
            height: `${page * PART}px`,
          },
    );
    const down =
      Math.max(0, stop(7) - more) * (1 - seg(at, LIVE + 0.05, LIVE + 0.5));
    [...home.current!.children].forEach((shot, i) => {
      (shot as HTMLElement).style.transform =
        `translate3d(0, ${(i - down) * 100}%, 0)`;
    });
    root.style.transformOrigin = `${x}px ${y}px`;
    root.style.transform = `translate3d(${-aw * 0.07 * hero}px, ${(at < LIVE && !still() ? drift(time, 0, 3) : 0) - ah * (wide ? 0.2 : 0.1) * hero}px, ${-120 * hero}px) rotateY(${-9 * hero}deg) scale(${mix(1, wide ? 0.88 : 0.72, hero)})`;
    return !still() && at < BRAND;
  });
  return (
    <div className="f-set" aria-hidden="true">
      <Tiles ref={tiles} shown={SHOWN} faces={FACES} />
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
