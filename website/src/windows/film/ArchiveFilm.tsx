// One browser window, and every version of this website in it. The photo and the name move
// from one version to the next, and at the end the tiles do.
import { useRef, type CSSProperties, type RefObject } from "react";
import { clamp, mix, out, place, seg, useDraw, type Draw } from "./engine";
import "./archive.css";

const AT = "/projects/archive/";
/** Every version was captured in a window this big. */
const W = 1440;
const H = 1080;
type Box = [x: number, y: number, width: number, height: number];

/** How far down the first website scrolls. */
const SCROLL = 2285 - H;
const PHOTO: Box[] = [
  [220, 322, 1000, 719],
  [0, 0, W, H],
  [504, 131, 432, 641],
  [12, 68, 465, 327],
];
const NAME: Box[] = [
  [414, 120, 613, 60],
  [297, 560, 846, 398],
  [18, 579, 582, 276],
  // Where "Hello, I'm Pierce" is on the fourth one.
  [612, 474, 300, 128],
];
/** The same tile on the fourth and the fifth version, or on one of them. */
const TILES: [name: string, old: Box | null, now: Box | null][] = [
  ["songs", null, [12, 12, 465, 345]],
  ["places", [487, 68, 228, 327], null],
  ["photo", PHOTO[3], [487, 12, 228, 345]],
  ["education", [725, 68, 228, 327], [725, 12, 228, 345]],
  ["neon", [963, 68, 465, 327], [963, 12, 465, 345]],
  ["tools", [12, 405, 465, 158], [12, 367, 465, 168]],
  ["resume", [12, 573, 228, 158], [12, 545, 228, 168]],
  ["socials", [250, 573, 228, 158], [250, 545, 228, 168]],
  ["coder", [963, 405, 465, 327], [963, 367, 465, 345]],
  ["athletics", [12, 741, 465, 327], [12, 723, 465, 345]],
  ["syllabus", [487, 741, 465, 327], null],
  ["study", null, [487, 723, 465, 345]],
  ["projects", [963, 741, 228, 327], [963, 723, 228, 345]],
  ["time", null, [1200, 723, 228, 168]],
  ["contact", [1200, 741, 228, 327], [1200, 900, 228, 168]],
  ["intro", [487, 405, 465, 327], [487, 367, 465, 345]],
];
const THEMES: [name: string, page: string][] = [
  ["classic", "#ffffff"],
  ["wisconsin", "#eef0f1"],
  ["vermont", "#eaf0e5"],
  ["doug", "#eceae1"],
];
const YEARS = ["2021", "2025", "2025 to 2026", "2026", "Now"];
/** How many clicks the bear wanted. */
const CLICKS = 150;

const crop = (src: string, [x, y, w, h]: Box): CSSProperties => ({
  backgroundImage: `url(${AT}${src}.webp)`,
  backgroundSize: `${(W / w) * 100}% ${(H / h) * 100}%`,
  backgroundPosition: `${(x / (W - w)) * 100}% ${(y / (H - h)) * 100}%`,
});
const between = (a: Box, b: Box, t: number) =>
  a.map((n, i) => mix(n, b[i], t)) as Box;
const set = (element: HTMLElement, [x, y, w, h]: Box) => {
  element.style.left = `${(x / W) * 100}%`;
  element.style.top = `${(y / H) * 100}%`;
  element.style.width = `${(w / W) * 100}%`;
  element.style.height = `${(h / H) * 100}%`;
};
const show = (element: HTMLElement | SVGElement, amount: number) => {
  element.style.opacity = String(amount);
  element.style.visibility = amount > 0.004 ? "inherit" : "hidden";
};
const Bar = ({ children }: { children?: string }) => (
  <div className="a-bar">
    <i />
    <i />
    <i />
    <span>{children}</span>
  </div>
);

export default function ArchiveFilm({
  draws,
}: {
  draws: RefObject<Set<Draw>>;
}) {
  const stack = useRef<HTMLDivElement>(null);
  const browser = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  // The first and third pages are under the photo, and the rest is over it.
  const pages = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLDivElement>(null);
  const bear = useRef<HTMLImageElement>(null);
  const hand = useRef<SVGSVGElement>(null);
  const count = useRef<HTMLDivElement>(null);
  const prize = useRef<HTMLDivElement>(null);
  const tiles = useRef<HTMLDivElement>(null);

  useDraw(draws, ({ p, stop, w, h, open, hero, under }) => {
    const spot = place(w, h, w > 820 ? 1.27 : 1.02, under);
    const { width } = spot;
    // A phone has room for a row of all the versions under the window.
    const small = spot.wide ? 0 : (w - 40 - 32) / 5;
    const height = width * 0.75 + width * 0.046;
    const left = spot.x - width / 2;
    const top = spot.y - height / 2 - (small && small * 0.55);

    // The summary has all five windows. The newer ones drop away and the first one stays.
    const t = 1 - hero;
    const kept = t > 0.985;
    show(stack.current!, kept ? 0 : 1);
    if (!kept)
      [...stack.current!.children].forEach((child, i) => {
        const element = child as HTMLElement;
        const come = out(open, i * 0.09, 0.55 + i * 0.09);
        const go = i ? seg(t, (4 - i) * 0.09, (4 - i) * 0.09 + 0.5) : 0;
        const grow = i ? 0 : seg(t, 0.3, 0.98);
        const aside = i - 2;
        element.style.width = `${width}px`;
        element.style.left = `${left}px`;
        element.style.top = `${top}px`;
        element.style.zIndex = String(i);
        element.style.transform = `translate3d(${aside * width * 0.105 * (1 - grow)}px, ${
          aside * height * 0.112 * (1 - grow) +
          (1 - come) * h * 0.5 +
          go * h * 1.15
        }px, 0) rotateY(${-16 * (1 - grow)}deg) rotateX(${5 * (1 - grow)}deg) rotateZ(${go * 7}deg) scale(${mix(0.62, 1, grow)})`;
        show(element, clamp(come * 1.6) * (1 - clamp(go * 3 - 2)));
      });

    const frame = browser.current!;
    frame.style.width = `${width}px`;
    frame.style.left = `${left}px`;
    frame.style.top = `${top}px`;
    show(frame, kept ? 1 : 0);
    show(row.current!, small && seg(t, 0.8, 1));
    if (!kept) return;
    const now = p < 1.68 ? 0 : p < 2.5 ? 1 : p < 3.5 ? 2 : p < 4.5 ? 3 : 4;
    if (small) {
      row.current!.style.top = `${top + height + 26}px`;
      [...row.current!.children].forEach((child, i) =>
        child.toggleAttribute("data-on", i === now),
      );
    }
    const label = frame.querySelector("span")!;
    if (label.textContent !== YEARS[now]) label.textContent = YEARS[now];

    // The first website scrolls down to its bear, and back up before it changes.
    const down = SCROLL * (seg(p, 0.1, 0.9) - seg(p, 1.05, 1.36));
    const steps = [seg(p, 1.36, 1.94), seg(p, 2.08, 2.86), seg(p, 3.06, 3.72)];
    const at = steps.findLastIndex((step) => step > 0);
    const from = Math.max(0, at);
    const step = Math.max(0, steps[from]);
    const move = (boxes: Box[]) => {
      const box = between(boxes[from], boxes[from + 1], step);
      box[1] -= from ? 0 : down;
      return box;
    };
    const red = seg(p, 1.9, 2) - seg(p, 3.1, 3.5);
    const { page, step: turn, low } = themeAt(stop(5), p);
    view.current!.style.background =
      red > 0
        ? `color-mix(in srgb, #ef392b ${red * 100}%, #fff)`
        : low || turn
          ? page
          : "#fff";
    const [one, three, two, four] = [
      ...pages.current!.children,
      ...over.current!.children,
    ] as HTMLElement[];
    one.style.transform = `translateY(${(-down / 2285) * 100}%)`;
    show(one, 1 - seg(p, 1.38, 1.6));
    show(two, seg(p, 1.74, 1.96) * (1 - seg(p, 2.04, 2.2)));
    show(three, seg(p, 2.5, 2.8) * (1 - seg(p, 3.04, 3.24)));
    show(four, seg(p, 3.5, 3.75) * (1 - seg(p, 4.06, 4.25)));

    const picture = photo.current!;
    const landed = steps[2] === 1;
    show(picture, landed ? 0 : 1);
    if (!landed) {
      set(picture, move(PHOTO));
      picture.style.borderRadius = `${(steps[2] * 22 * width) / W}px`;
      [...picture.children].forEach((face, i) =>
        show(
          face as HTMLElement,
          // The new photo comes in over the old one.
          i === from ? 1 : i === from + 1 ? seg(step, 0.15, 0.65) : 0,
        ),
      );
    }
    const words = name.current!;
    const said = 1 - seg(p, 3.5, 3.72);
    show(words, said);
    if (said) {
      set(words, move(NAME));
      [...words.children].forEach((face, i) =>
        show(
          face as HTMLElement,
          i === from
            ? i === 2
              ? 1
              : 1 - seg(step, 0.25, 0.6)
            : i === from + 1
              ? seg(step, 0.25, 0.6)
              : 0,
        ),
      );
    }

    // The bear counts the clicks, and has a prize at 150.
    const there = 1 - seg(p, 1.05, 1.2);
    const clicks = Math.round(CLICKS * clamp(stop(1) / 0.8));
    const pressed = clicks && clicks < CLICKS ? Math.abs(Math.sin(clicks)) : 0;
    show(bear.current!, 1 - seg(p, 1.38, 1.6));
    bear.current!.style.transform = `scale(${1 - pressed * 0.07}, ${1 - pressed * 0.04})`;
    show(hand.current!, seg(p, 0.75, 0.95) * there);
    hand.current!.style.transform = `translate(${pressed * -12}%, ${pressed * -12}%)`;
    show(count.current!, clicks ? there : 0);
    const text = String(clicks);
    if (count.current!.textContent !== text) count.current!.textContent = text;
    const won = seg(stop(1), 0.84, 1) * there;
    show(prize.current!, clamp(won * 2));
    prize.current!.style.transform = `translate(-50%, ${(1 - won) * -30}%) scale(${mix(0.92, 1, won)})`;

    // The tiles turn up one by one, and then take the places they have now.
    show(tiles.current!, p > 3.2 ? 1 : 0);
    if (p > 3.2)
      [...tiles.current!.children].forEach((child, i) => {
        const [id, old, next] = TILES[i];
        const element = child as HTMLElement;
        const [x, y] = old ?? next!;
        const late = (x + y * 0.6) / 2100;
        const morph = seg(p, 4.08 + late * 0.4, 4.52 + late * 0.4);
        set(element, between(old ?? next!, next ?? old!, morph));
        const come = !old
          ? seg(p, 4.45 + late * 0.2, 4.75 + late * 0.2)
          : id === "photo"
            ? Number(landed)
            : id === "intro"
              ? seg(p, 3.42, 3.68)
              : seg(p, 3.28 + late * 0.34, 3.56 + late * 0.34);
        const gone = next ? 0 : seg(morph, 0, 0.45);
        const pop = id === "photo" || id === "intro" ? 1 : come;
        element.style.transform = `scale(${mix(0.72, 1, pop) * mix(1, 0.8, gone)})`;
        show(element, come * (1 - gone));
        const wait = ((x + y) / (W + H)) * 0.45;
        const wiped = seg(turn, wait, wait + 0.5);
        [...element.children].forEach((face, n) => {
          const design = face as HTMLElement;
          if (!n) show(design, morph < 1 || !next ? 1 : 0);
          else {
            const theme = n - 1;
            const on = theme === low || (theme === low + 1 && wiped > 0);
            show(design, on ? seg(morph, 0.2, 0.75) : 0);
            design.style.clipPath =
              theme === low + 1 && wiped < 1
                ? `circle(${wiped * 150}% at 0 0)`
                : "none";
          }
        });
      });
  });

  return (
    <div className="f-set">
      <div ref={stack} className="a-stack">
        {YEARS.map((year, i) => (
          <div key={year} className="f-prop a-browser">
            <Bar>{year}</Bar>
            <img src={`${AT}whole-${i + 1}.webp`} alt="" />
          </div>
        ))}
      </div>
      <div ref={row} className="a-row">
        {YEARS.map((year, i) => (
          <img key={year} src={`${AT}whole-${i + 1}.webp`} alt="" />
        ))}
      </div>
      <div ref={browser} className="f-prop a-browser">
        <Bar>{YEARS[0]}</Bar>
        <div
          ref={view}
          className="a-view"
          role="img"
          aria-label="A browser window with my websites from 2021 to now. The photo and my name move from one to the next, and the last two are made of tiles."
        >
          <div ref={pages} className="a-pages">
            <img src={`${AT}v1-page.webp`} alt="" />
            <img src={`${AT}v3-ui.webp`} alt="" />
          </div>
          <div ref={photo} className="a-photo">
            <img src={`${AT}v1-photo.webp`} alt="" />
            <img src={`${AT}v2-photo.webp`} alt="" />
            <img src={`${AT}v3-photo.webp`} alt="" />
            <i style={crop("v4", PHOTO[3])} />
          </div>
          <div ref={over} className="a-pages">
            <img src={`${AT}v2-ui.webp`} alt="" />
            <i style={crop("v4", [400, 0, 640, 64])} />
          </div>
          <div ref={tiles} className="a-tiles">
            {TILES.map(([id, old, next]) => (
              <div key={id}>
                <i style={old ? crop("v4", old) : undefined} />
                {next &&
                  THEMES.map(([theme]) => (
                    <i key={theme} style={crop(`v5-${theme}`, next)} />
                  ))}
              </div>
            ))}
          </div>
          <div ref={name} className="a-name">
            <img src={`${AT}v1-name.webp`} alt="" />
            <img src={`${AT}v2-name.webp`} alt="" />
            <img src={`${AT}v3-name.webp`} alt="" />
          </div>
          <div ref={count} className="a-count" />
          <img ref={bear} className="a-bear" src={`${AT}v1-bear.webp`} alt="" />
          <svg ref={hand} className="a-hand" viewBox="0 0 24 24">
            <path d="M5 2.5v17l4.6-4.4 3 6.9 3.2-1.4-3-6.8h6.4z" />
          </svg>
          <div ref={prize} className="a-prize">
            CONGRATULATIONS! YOU WON UNLOCKED:
            https://www.youtube.com/watch?v=dQw4w9WgXcQ
            <b>OK</b>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Which theme the last version has, and how far it is into the next. */
function themeAt(stop: number, p: number) {
  const at = p < 5 ? 0 : stop;
  const low = Math.min(THEMES.length - 1, Math.floor(at));
  const step = low === THEMES.length - 1 ? 0 : at - low;
  const page = THEMES[low + (step > 0.5 ? 1 : 0)][1];
  return { low, step, page };
}
