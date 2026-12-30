// Pages that all look different drift around, one gets read, its answers fly out into a
// tidy list, and the list opens up into the real page.
import { useRef, type RefObject } from "react";
import { CalendarDays, Clock, GraduationCap, Award } from "lucide-react";
import { clamp, mix, seg, still, useDraw, type Draw } from "./engine";
import { Browser } from "./props";
import { areaOf, drift, out, setAt } from "./float";

/** Gray lines standing in for five syllabuses: x, y, width and height of each. */
const times = (n: number, line: (i: number) => number[]) =>
  Array.from({ length: n }, (_, i) => line(i));
const PAGES: number[][][] = [
  [[12, 13, 50, 10], ...times(12, (i) => [12 + (i % 3) * 26, 34 + Math.floor(i / 3) * 21, 23, 17])],
  [[24, 14, 52, 8], ...times(16, (i) => [i % 2 ? 54 : 12, 34 + Math.floor(i / 2) * 11, 34, 5])],
  times(9, (i) => [12, 14 + i * 12, i % 3 === 2 ? 46 : 76, 5]),
  [[12, 12, 76, 26], ...times(6, (i) => [12, 48 + i * 12, [76, 60, 70, 40, 76, 52][i], 4])],
  [...times(9, (i) => [12, 14 + i * 12, 16, 5]), ...times(9, (i) => [36, 14 + i * 12, [52, 40, 48, 30, 52, 44, 36, 50, 24][i], 5])],
]; // prettier-ignore
/** Where each floats: across, down, its size and how far it leans. */
const SPOTS = [
  [0.2, 0.27, 0.42, -11],
  [0.8, 0.24, 0.38, 9],
  [0.5, 0.52, 0.56, -3],
  [0.17, 0.78, 0.36, 8],
  [0.83, 0.75, 0.42, -8],
];
const FOUND = [
  [Award, "Credits", "3"],
  [CalendarDays, "Class", "Tue, Thu"],
  [Clock, "Work", "6 hours a week"],
  [GraduationCap, "An A", "94%"],
] as const;
/** The three screens, and how much of each to show so that no card is cut through. */
const SCREENS = [
  ["/images/syllabus.webp", 0.527],
  ["/projects/syllabus-calendar.webp", 0.578],
  ["/projects/syllabus-grading.webp", 0.612],
] as const;

export default function SyllabusFilm({
  draws,
}: {
  draws: RefObject<Set<Draw>>;
}) {
  const pages = useRef<HTMLDivElement>(null);
  const beam = useRef<HTMLDivElement>(null);
  const found = useRef<HTMLDivElement>(null);
  const screens = useRef<HTMLDivElement>(null);
  useDraw(draws, ({ p, w, h, open, stop, time }) => {
    const { wide, x, y, aw, ah } = areaOf({ w, h });
    const size = Math.min(ah, aw * (wide ? 1.05 : 1.1));
    const gather = seg(p, 0.15, 0.55);
    const read = seg(p, 0.55, 0.85);
    const gone = seg(p, 1.12, 1.5);
    const main = {
      x: x - aw * (wide ? 0.24 : 0.27),
      h: Math.min(size * 0.72, aw * 0.56),
    };
    [...pages.current!.children].forEach((child, i) => {
      const [fx, fy, part, turn] = SPOTS[i];
      const enter = out(open * 1.7 - i * 0.16);
      const front = i === 2;
      const ph = mix(size * part, front ? main.h : size * part * 0.8, gather);
      const px = x + (fx - 0.5) * aw;
      const py = y + (fy - 0.5) * size;
      setAt(
        child,
        [
          mix(px, main.x, front ? gather : gather * 0.75),
          mix(py, y, front ? gather : gather * 0.75),
          ph / 1.3,
          ph,
        ],
        `translate3d(${-gone * w * 0.12}px, ${(1 - enter) * h * 0.6 + drift(time, i, 8) * (1 - gather)}px, ${front ? 40 : 0}px) rotateZ(${mix(turn + drift(time, i + 3, 1.6) + (1 - enter) * 14, 0, front ? gather : 0)}deg)`,
        enter * (front ? 1 : 1 - clamp(gather * 1.4)) * (1 - gone),
      );
    });

    // The part of the page that has been read lights up behind the beam.
    const light = pages.current!.children[2].querySelector("g:last-child")!;
    (light as SVGElement).style.clipPath = `inset(0 0 ${(1 - read) * 100}% 0)`;
    setAt(
      beam.current!,
      [main.x, y - main.h / 2 + read * main.h, (main.h / 1.3) * 1.16, 4],
      "translate3d(0, 0, 42px)",
      Math.sin(read * Math.PI) * 3,
    );
    const row = Math.min(main.h / 4, 92);
    const fw = aw * (wide ? 0.46 : 0.48);
    [...found.current!.children].forEach((child, i) => {
      const t = out(seg(p, 0.6 + i * 0.07, 0.8 + i * 0.07));
      const end = x + aw / 2 - fw / 2;
      setAt(
        child,
        [mix(main.x, end, t), y + (i - 1.5) * row, fw, row],
        `translate3d(${gone * w * 0.12}px, ${drift(time, i, 2)}px, 41px) scale(${mix(0.4, 1, t)})`,
        clamp(t * 1.6) * (1 - gone),
      );
      (child as HTMLElement).style.fontSize = `${clamp(fw / 12.5, 13, 21)}px`;
    });

    // The real pages: one slides back while the next comes forward.
    const at = clamp(p - 2) + stop(3);
    [...screens.current!.children].forEach((child, i) => {
      const [, share] = SCREENS[i];
      const t = i ? seg(at, i - 0.75, i - 0.1) : out(seg(p, 1.3, 1.85));
      const over = seg(at, i + 0.25, i + 0.9);
      const bw = Math.min(aw, (ah - 26) / share);
      setAt(
        child,
        [x, y, bw, bw * share + 26],
        `translate3d(0, ${(1 - out(t)) * h * 0.9 - over * h * 0.9 + drift(time, i, 4)}px, 0) rotateY(${wide ? -8 : 0}deg) rotateX(${3 + (1 - t) * 20}deg)`,
        clamp(t * 2) * (1 - clamp(over * 1.2)),
      );
    });
    return !still() && (p < 0.5 || p > 0.6);
  });
  return (
    <div className="f-set" aria-hidden="true">
      <div ref={pages}>
        {PAGES.map((lines, i) => (
          <svg key={i} className="f-prop f-page" viewBox="0 0 100 130">
            <rect width="100" height="130" rx="5" />
            {[0, 1].slice(0, i === 2 ? 2 : 1).map((lit) => (
              <g key={lit} data-lit={lit || undefined}>
                {lines.map(([lx, ly, lw, lh], k) =>
                  !lit || [1, 3, 5, 8].includes(k) ? (
                    <rect
                      key={k}
                      x={lit ? lx - 2 : lx}
                      y={lit ? ly - 2.5 : ly}
                      width={lit ? lw * 0.62 : lw}
                      height={lit ? lh + 5 : lh}
                      rx="2.5"
                    />
                  ) : null,
                )}
              </g>
            ))}
          </svg>
        ))}
      </div>
      <div ref={beam} className="f-prop f-beam" />
      <div ref={found}>
        {FOUND.map(([Icon, name, value]) => (
          <div key={name} className="f-prop f-found">
            <Icon strokeWidth={1.7} />
            <span>{name}</span>
            <b>{value}</b>
          </div>
        ))}
      </div>
      <div ref={screens}>
        {SCREENS.map(([src]) => (
          <Browser key={src} url="Syllabus Analyzer">
            <img src={src} alt="" />
          </Browser>
        ))}
      </div>
    </div>
  );
}
