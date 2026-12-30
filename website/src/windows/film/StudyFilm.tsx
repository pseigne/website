// Three questions float in, 7,105 dots take their place, six of the numbers line up on
// zero, and a stopwatch runs the 7.6 seconds that runners do gain in a year.
import { useRef, type RefObject } from "react";
import {
  Dumbbell,
  GraduationCap,
  MountainSnow,
  Thermometer,
} from "lucide-react";
import { clamp, mix, seg, still, useDraw, type Draw } from "./engine";
import { areaOf, drift, out, setAt } from "./float";

const ASKED = [
  [Thermometer, "Temperature", 0.25, 0.3, 0.32],
  [MountainSnow, "Altitude", 0.72, 0.38, 0.4],
  [GraduationCap, "Acceptance rate", 0.36, 0.76, 0.34],
] as const;
/** Each factor's correlation with how much runners improved, from the project. */
const LINKS: [string, number][] = [
  ["Winter temperature", 0.0239],
  ["Fall temperature", 0.0214],
  ["Spring temperature", 0.0144],
  ["Acceptance rate", 0.0074],
  ["Altitude", 0.0058],
  ["Top 10% students", -0.0126],
];
/** One dot for every record. Where they sit is only for looks. */
const RECORDS = 7105;
const DOTS = Array.from({ length: RECORDS }, (_, i) => {
  const far = Math.sqrt((i + 0.5) / RECORDS);
  const turn = i * 2.399963;
  const loose = Math.sin(i * 127.1) * 43758.5453;
  return [
    Math.cos(turn) * far,
    Math.sin(turn) * far,
    loose - Math.floor(loose),
  ] as const;
});
const GAIN = 7.6;

export default function StudyFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const asked = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scale = useRef<HTMLDivElement>(null);
  const watch = useRef<HTMLDivElement>(null);
  const hand = useRef<SVGGElement>(null);
  const swept = useRef<SVGCircleElement>(null);
  const reading = useRef<HTMLElement>(null);
  const missing = useRef<HTMLDivElement>(null);
  useDraw(draws, ({ p, w, h, open, time }) => {
    const { wide, x, y, aw, ah } = areaOf({ w, h });
    const size = Math.min(aw, ah);
    // What I asked about. They come back smaller at the end, around what is missing.
    const back = seg(p, 3.35, 3.9);
    [...asked.current!.children].forEach((child, i) => {
      const [, , fx, fy, part] = ASKED[i];
      const enter = out(clamp(open * 1.6 - i * 0.2));
      const leave = seg(p, 0.12 + i * 0.05, 0.6 + i * 0.05);
      const shown = Math.max(enter * (1 - leave), back);
      const s = size * part * mix(1, 0.62, back);
      const tx = mix(fx, [0.16, 0.86, 0.2][i], back);
      const ty = mix(fy, [0.2, 0.32, 0.84][i], back);
      setAt(
        child,
        [x + (tx - 0.5) * aw, y + (ty - 0.5) * ah, s, s],
        `translate3d(0, ${(1 - shown) * (p > 2 ? 1 : p > 0.05 ? -1 : 1) * h * 0.35 + drift(time, i, 9)}px, 0) rotateZ(${drift(time, i + 1, 2.5)}deg)`,
        shown * mix(1, 0.6, back),
      );
      (child as HTMLElement).style.fontSize = `${clamp(size / 28, 13, 19)}px`;
    });

    // The records gather, then fall to the line that marks zero.
    const element = canvas.current!;
    const dpr = Math.min(2, devicePixelRatio);
    if (
      element.width !== Math.round(w * dpr) ||
      element.height !== Math.round(h * dpr)
    ) {
      element.width = Math.round(w * dpr);
      element.height = Math.round(h * dpr);
    }
    const pen = element.getContext("2d")!;
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    pen.clearRect(0, 0, w, h);
    const come = seg(p, 0.3, 0.92);
    const fall = seg(p, 1.12, 1.75);
    if (come > 0 && fall < 1) {
      pen.fillStyle = getComputedStyle(element).color;
      const spread = size * 0.5;
      const dot = clamp(size / 260, 1.1, 2.2);
      const turning = still() ? 0 : time * 0.03;
      const [cos, sin] = [Math.cos(turning), Math.sin(turning)];
      for (const [dx, dy, r] of DOTS) {
        const t = clamp(come * 1.7 - r * 0.7);
        const f = clamp(fall * 1.6 - r * 0.6);
        const e = t * t * (3 - 2 * t);
        const far = mix(2.6, 1, e);
        const px = (dx * cos - dy * sin) * far * spread;
        const py = (dx * sin + dy * cos) * far * spread;
        pen.globalAlpha = e * (0.35 + r * 0.65) * (1 - f * f);
        pen.fillRect(
          x + mix(px, 0, f * f * (3 - 2 * f)) - dot / 2,
          y + py - dot / 2,
          dot,
          dot,
        );
      }
    }

    // Six factors on a line from -1 to 1.
    const lined = seg(p, 1.4, 1.95);
    const gone = seg(p, 2.1, 2.55);
    const tall = wide ? Math.min(ah, 560) : Math.min(ah * 0.9, 420);
    setAt(
      scale.current!,
      [x, wide ? y : y + ah * 0.04, aw, tall],
      `translate3d(0, ${-gone * h * 0.5}px, 0)`,
      clamp(lined * 2) * (1 - gone),
    );
    [...scale.current!.querySelectorAll("li")].forEach((row, i) => {
      const t = out(seg(p, 1.5 + i * 0.05, 1.8 + i * 0.05));
      const dot = row.lastElementChild as HTMLElement;
      // They start out at the ends, where a strong link would be.
      dot.style.left = `${50 + mix(i % 2 ? 46 : -46, LINKS[i][1] * 50, t)}%`;
      row.style.opacity = String(clamp(t * 3));
    });

    // The stopwatch
    const start = seg(p, 2.35, 2.8);
    const run = seg(p, 2.6, 2.98);
    const end = seg(p, 3.08, 3.5);
    const face = size * (wide ? 0.8 : 0.86);
    setAt(
      watch.current!,
      [x, y, face, face],
      `translate3d(0, ${(1 - start) * h * 0.6 - end * h * 0.7 + drift(time, 2, 5)}px, 0) rotateZ(${(1 - start) * 16 - end * 10}deg)`,
      clamp(start * 2) * (1 - end),
    );
    hand.current!.style.transform = `rotate(${run * GAIN * 6}deg)`;
    swept.current!.style.strokeDashoffset = String(
      100 - (run * GAIN * 100) / 60,
    );
    reading.current!.textContent = (run * GAIN).toFixed(1);

    const gap = size * 0.46;
    setAt(
      missing.current!,
      [x, y, gap, gap],
      `scale(${mix(0.7, 1, back)}) translate3d(0, ${drift(time, 5, 6)}px, 0)`,
      back,
    );
    missing.current!.style.fontSize = `${clamp(size / 24, 15, 22)}px`;
    return !still() && (p < 1.8 || p > 2.2);
  });
  return (
    <div className="f-set" aria-hidden="true">
      <canvas ref={canvas} className="f-canvas" />
      <div ref={asked}>
        {ASKED.map(([Icon, name]) => (
          <div key={name} className="f-prop f-asked">
            <Icon strokeWidth={1.3} />
            <b>{name}</b>
          </div>
        ))}
      </div>
      <div ref={scale} className="f-prop f-scale">
        <ul>
          {LINKS.map(([name]) => (
            <li key={name}>
              <span>{name}</span>
              <i />
            </li>
          ))}
        </ul>
        <div>
          <span>−1</span>
          <span>0, no link</span>
          <span>1</span>
        </div>
      </div>
      <div ref={watch} className="f-prop f-watch">
        <svg viewBox="0 0 200 200">
          <rect x="90" y="2" width="20" height="14" rx="4" />
          <circle cx="100" cy="106" r="90" />
          {Array.from({ length: 60 }, (_, i) => (
            <path
              key={i}
              d={`M100 ${22}v${i % 5 ? 5 : 11}`}
              transform={`rotate(${i * 6} 100 106)`}
              strokeWidth={i % 5 ? 1.2 : 2.6}
            />
          ))}
          <circle
            ref={swept}
            className="f-swept"
            cx="100"
            cy="106"
            r="66"
            pathLength="100"
            transform="rotate(-90 100 106)"
          />
          <g ref={hand}>
            <path d="M100 118V34" strokeWidth="3.4" />
          </g>
          <circle className="f-pin" cx="100" cy="106" r="5" />
        </svg>
        <p>
          <b ref={reading}>7.6</b>
          seconds a year
        </p>
      </div>
      <div ref={missing} className="f-prop f-missing">
        <Dumbbell strokeWidth={1.3} />
        <b>Training</b>
      </div>
    </div>
  );
}
