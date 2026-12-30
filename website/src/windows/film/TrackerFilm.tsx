// Runners come up a track to the line, the track settles into the page I built, a few
// rows of that page lift out, and then fifty shot puts land.
import { useRef, type RefObject } from "react";
import { clamp, mix, seg, still, useDraw, type Draw } from "./engine";
import { Browser } from "./props";
import { areaOf, drift, out, setAt } from "./float";

// Both drawings come from the tracker's own pages, in the pixels of their screenshots.
/** The 2025-26 men's mile: 16 in, and then the next 34. */
const LANES = [874.5, 895.5, 915.5, 936, 956.5, 976.5, 997.5, 1017.5];
const LINE = 343.5;
const RUNNERS: [lane: number, y: number][] = [
  [3, 129.5], [4, 158.5], [3, 186.5], [4, 188.5], [2, 193.5], [5, 200], [1, 205],
  [6, 217.5], [0, 228.5], [7, 239.5], [0, 250.5], [7, 260.5], [3, 305.5], [4, 319.5],
  [3, 339.5], [4, 343.5], [3, 388], [4, 390], [2, 395], [5, 408], [1, 416], [0, 427],
  [6, 427], [7, 438], [1, 439], [2, 441], [0, 449], [3, 477], [3, 511], [4, 521],
  [2, 526], [5, 533], [1, 535.5], [0, 538.5], [6, 538], [7, 552], [0, 560], [1, 560],
  [6, 564], [7, 572], [2, 575], [5, 575], [3, 613.5], [4, 616], [2, 620], [5, 621],
  [1, 625], [6, 631], [0, 639], [7, 643],
]; // prettier-ignore
/** The part of the page the track is drawn from. */
const TRACK = { x: 866, y: 108, w: 162, h: 556 };
const SHOT = { w: 1200, h: 806 };
/** The 2025-26 women's shot put, the same way: where each one landed. */
const PUTS: [x: number, y: number][] = [
  [1030, 236], [1047.5, 300], [928.5, 312.5], [981.5, 323.5], [911.5, 330.5],
  [995.5, 351], [945, 366], [960.5, 366], [969.5, 383], [1036.5, 410.5],
  [1021.5, 414.5], [884, 420.5], [1031.5, 421.5], [1047.5, 422.5], [1012.5, 423.5],
  [1065, 433.5], [888, 442], [907, 442], [919, 442], [955, 442], [970, 442],
  [1011, 440], [1022, 435], [1043, 433], [1051, 441], [919, 460], [939, 464],
  [956, 455], [966, 461], [983, 453], [944, 482], [962, 473], [980, 474], [990, 478],
  [1015, 469], [1028, 474], [1037, 465], [946, 498], [959, 501], [968, 493],
  [976, 501], [979, 488], [989, 497], [999, 487], [1000, 505], [1009, 496],
  [1010, 485], [1031, 487], [1051, 494], [1031, 503],
]; // prettier-ignore
const SECTOR = { x: 805, y: 210, w: 348, h: 560 };
const CIRCLE = [979, 757];
/** Rows 10 to 18 of the women's 200m, cut where one row or line ends. */
const TABLE = { x: 28, y: 195, w: 701, h: 449 };
const ROWS: [from: number, to: number, lift: number][] = [
  [195, 275, 0],
  [275, 315, -1],
  [315, 519, 0],
  [519, 600, 1],
  [600, 644, 0],
];
const inside = (value: number, start: number, size: number) =>
  `${((value - start) / size) * 100}%`;

export default function TrackerFilm({
  draws,
}: {
  draws: RefObject<Set<Draw>>;
}) {
  const track = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const table = useRef<HTMLDivElement>(null);
  const sector = useRef<HTMLDivElement>(null);
  const finals = useRef<HTMLDivElement>(null);
  useDraw(draws, ({ p, w, h, open, time }) => {
    const { wide, x, y, aw, ah } = areaOf({ w, h });
    // The page, and the spot on it where the track belongs.
    const bw = Math.min(aw, (ah - 26) * (SHOT.w / SHOT.h));
    const bh = bw * (SHOT.h / SHOT.w) + 26;
    const scale = bw / SHOT.w;
    const rise = out(seg(p, 0.35, 0.85));
    const off = seg(p, 1.12, 1.55);
    const lean = `rotateY(${wide ? -7 : 0}deg) rotateX(3deg)`;
    const pageAt = (1 - rise) * h;
    setAt(
      page.current!.firstElementChild!,
      [x, y, bw, bh],
      `translate3d(0, ${pageAt - off * h}px, 0) ${lean}`,
      rise * (1 - clamp(off * 1.3)),
    );

    // The track, big and leaning back, then small and flat on the page
    const settle = seg(p, 0.3, 0.95);
    const tall = Math.min(ah * (wide ? 1.06 : 1.02), aw * 1.3);
    const broad = tall * (wide ? 0.62 : 0.52);
    const spot = {
      x: x - bw / 2 + (TRACK.x + TRACK.w / 2) * scale,
      y: y - bh / 2 + 26 + (TRACK.y + TRACK.h / 2) * scale,
    };
    const tw = mix(broad, TRACK.w * scale, settle);
    const th = mix(tall, TRACK.h * scale, settle);
    setAt(
      track.current!,
      [mix(x, spot.x, settle), mix(y, spot.y, settle), tw, th],
      `translate3d(0, ${pageAt * settle}px, 0) rotateX(${mix(46, 3, settle)}deg) rotateZ(${mix(wide ? -16 : -10, 0, settle)}deg)`,
      out(open * 1.4) * (1 - seg(p, 0.8, 0.95)),
    );
    const size = mix(clamp(broad / 24, 9, 17), 9 * scale, settle);
    const runners = track.current!.querySelectorAll("i");
    RUNNERS.forEach(([lane, ty], i) => {
      // Everyone comes up from the start, the leaders first.
      const t = still() ? 1 : out(clamp(open * 1.9 - i * 0.018));
      const dot = runners[i];
      const from = th * (1.12 - (ty - TRACK.y) / TRACK.h);
      const jog =
        i > 15 && !still()
          ? Math.sin(time * 1.1 + i * 1.7) * size * 0.2 * (1 - settle)
          : 0;
      dot.style.width = dot.style.height = `${size}px`;
      dot.style.transform = `translate(-50%, -50%) translateY(${(1 - t) * from + jog}px)`;
      dot.style.opacity = String(clamp(t * 4));
      dot.dataset.lane = String(lane);
    });
    line.current!.style.opacity = String(
      clamp(open * 2 - 1) * (1 - seg(p, 0.2, 0.4)),
    );
    line.current!.style.fontSize = `${clamp(aw / 40, 13, 17)}px`;

    // Rows of the page: one person drops out and two get in.
    const lay = out(seg(p, 1.4, 1.85));
    const lift = seg(p, 1.75, 1.98);
    const drop = seg(p, 2.12, 2.55);
    const rw = Math.min(aw * 0.94, ah * 1.2);
    const rh = rw * (TABLE.h / TABLE.w);
    setAt(
      table.current!,
      [x, y, rw, rh],
      `translate3d(0, ${(1 - lay) * h * 0.7 - drop * h * 0.8 + drift(time, 1, 5)}px, 0) rotateX(${mix(34, 12, lay)}deg) rotateY(${wide ? -14 : -5}deg) rotateZ(${wide ? 3 : 1}deg)`,
      clamp(lay * 2) * (1 - drop),
    );
    [...table.current!.children].forEach((row, i) => {
      const way = ROWS[i][2];
      const { style } = row as HTMLElement;
      style.transform = `translate3d(${way * -lift * rw * 0.045}px, 0, ${Math.abs(way) * lift * 14}px)`;
      style.boxShadow = way
        ? `0 ${lift * 18}px ${lift * 36}px rgb(40 10 0 / ${lift * 0.4})`
        : "";
    });

    // The shot put: each one leaves the circle and lands.
    const ready = seg(p, 2.35, 2.7);
    const leave = seg(p, 3.12, 3.55);
    const sh = Math.min(ah * 1.05, aw * 1.35);
    const sw = sh * (SECTOR.w / SECTOR.h);
    setAt(
      sector.current!,
      [x, y, sw, sh],
      `translate3d(0, ${(1 - ready) * h * 0.3 - leave * h * 0.8}px, 0) rotateX(${wide ? 44 : 38}deg) rotateZ(${wide ? -9 : -5}deg)`,
      clamp(ready * 1.5) * (1 - leave),
    );
    const ball = clamp(sw / 32, 9, 15);
    const puts = sector.current!.querySelectorAll("i");
    PUTS.forEach(([px, py], i) => {
      const t = seg(p, 2.52 + (i % 17) * 0.012, 2.76 + (i % 17) * 0.012);
      const { style } = puts[i];
      const back = 1 - t;
      const unit = sw / SECTOR.w;
      style.width = style.height = `${ball}px`;
      style.transform = `translate(-50%, -50%) translate3d(${(CIRCLE[0] - px) * unit * back}px, ${(CIRCLE[1] - py) * unit * back}px, ${Math.sin(t * Math.PI) * sh * 0.3 + 1}px)`;
      style.opacity = String(clamp(t * 6));
    });

    // Nationals
    const last = out(seg(p, 3.4, 3.92));
    const nw = Math.min(aw, (ah - 26) * 1.6);
    setAt(
      finals.current!.firstElementChild!,
      [x, wide ? y : y + ah * 0.05, nw, nw * 0.625 + 26],
      `translate3d(0, ${(1 - last) * h + drift(time, 3, 5)}px, 0) ${lean}`,
      clamp(last * 2),
    );
    return !still() && (p < 0.4 || (p > 1.4 && p < 2.6) || p > 3.4 || open < 1);
  });
  return (
    <div className="f-set" aria-hidden="true">
      <div ref={page}>
        <Browser url="pierceseigne.com">
          <img src="/projects/tfrrs-mile-table.webp" alt="" />
        </Browser>
      </div>
      <div ref={track} className="f-prop f-track3">
        <svg viewBox={`0 0 ${TRACK.w} ${TRACK.h}`} preserveAspectRatio="none">
          {Array.from({ length: 9 }, (_, i) => (
            <path
              key={i}
              d={`M${0.5 + (i * (TRACK.w - 1)) / 8} 0V${TRACK.h}`}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        <div
          ref={line}
          className="f-cut"
          style={{ top: inside(LINE, TRACK.y, TRACK.h) }}
        >
          <b>16th place</b>
        </div>
        {RUNNERS.map(([lane, ty], i) => (
          <i
            key={i}
            data-out={i > 15 || undefined}
            style={{
              left: inside(LANES[lane], TRACK.x, TRACK.w),
              top: inside(ty, TRACK.y, TRACK.h),
            }}
          />
        ))}
      </div>
      <div ref={table} className="f-prop f-rows">
        {ROWS.map(([from, to]) => (
          <div
            key={from}
            style={{
              top: inside(from, TABLE.y, TABLE.h),
              height: `${((to - from) / TABLE.h) * 100}%`,
            }}
          >
            <img
              src="/projects/tfrrs-field-line.webp"
              alt=""
              style={{
                width: `${(1200 / TABLE.w) * 100}%`,
                left: `${(-TABLE.x / TABLE.w) * 100}%`,
                top: `${(-from / (to - from)) * 100}%`,
              }}
            />
          </div>
        ))}
      </div>
      <div ref={sector} className="f-prop f-sector">
        <svg viewBox={`${SECTOR.x} ${SECTOR.y} ${SECTOR.w} ${SECTOR.h}`}>
          <path
            className="f-land"
            d="M817 242Q979 194 1141 242L979 757Z"
            fillOpacity=".14"
          />
          <path d="M817 242L979 757L1141 242" />
          <path d="M836 307Q979 266 1121 307M858 378Q979 341 1099 378M903 519Q979 496 1055 519" />
          <path className="f-arc" d="M878 438Q979 407 1080 438" />
          <circle cx={CIRCLE[0]} cy={CIRCLE[1]} r="9" />
          <text x="1088" y="436">
            17.15 m
          </text>
        </svg>
        {PUTS.map(([px, py], i) => (
          <i
            key={i}
            data-out={i > 15 || undefined}
            style={{
              left: inside(px, SECTOR.x, SECTOR.w),
              top: inside(py, SECTOR.y, SECTOR.h),
            }}
          />
        ))}
      </div>
      <div ref={finals}>
        <Browser url="pierceseigne.com">
          <img src="/projects/tfrrs-nationals.webp" alt="" />
        </Browser>
      </div>
    </div>
  );
}
