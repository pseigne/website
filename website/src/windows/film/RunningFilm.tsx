// Photos that float past each other: the one being talked about comes to the front, the
// last one hangs back above it and the next one waits below.
import { useRef, useState, type RefObject } from "react";
import { Pause, Play } from "lucide-react";
import { clamp, mix, seg, still, useDraw, type Draw } from "./engine";
import { areaOf, drift, out, setAt } from "./float";

const PHOTOS = [
  "/images/running-pack.webp",
  "/images/running-race.webp",
  "/images/running-stride.webp",
];
/** What came out of it: each picture, its shape, and where it floats. */
const MADE = [
  ["/images/running.webp", 1600 / 925, 0.4, 0.27, 0.8, -4],
  ["/projects/running-splits.webp", 1000 / 1406, 0.8, 0.6, 0.4, 5],
] as const;

export default function RunningFilm({
  draws,
}: {
  draws: RefObject<Set<Draw>>;
}) {
  const photos = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const made = useRef<HTMLDivElement>(null);
  const [stopped, setStopped] = useState(still);
  useDraw(draws, ({ p, w, h, open, time }) => {
    const { wide, x, y, aw, ah } = areaOf({ w, h });
    const pw = Math.min(aw * (wide ? 0.98 : 1), ah * 1.2);
    const ph = (pw * 9) / 16;
    const gap = Math.min(ph * 0.86, h - y - ph * 0.25 - 14);
    [...photos.current!.children].forEach((child, i) => {
      const d = p - i;
      const near = 1 - clamp(Math.abs(d));
      const e = near * near * (3 - 2 * near);
      const side = Math.sign(d);
      // How far past the one next in line it is, where it fades.
      const beyond = clamp(Math.abs(d) - 1);
      const enter = out(open * 1.5 - i * 0.2);
      // Nothing hangs around once the screens of what I made come in.
      const end = i < 3 ? 1 - seg(p, 3.05, 3.5) : 1 - seg(p, 3.2, 3.7);
      setAt(
        child,
        [
          x + side * (1 - e) * aw * (wide ? 0.19 : 0.17) * -1,
          y - side * (1 - e) * gap - side * beyond * h * 0.5,
          pw,
          ph,
        ],
        `translate3d(0, ${(1 - enter) * h * 0.7 + drift(time, i, 6)}px, ${e * 90 - 60}px) rotateZ(${mix(side * -5, -1.5 + (i % 2) * 3, e)}deg) scale(${mix(0.4, 1, e)})`,
        enter * (1 - clamp(beyond * 1.6)) * mix(0.75, 1, e) * end,
      );
      (child as HTMLElement).style.zIndex = e > 0.5 ? "1" : "0";
    });
    const movie = video.current!;
    const play = p < 0.7 && !stopped;
    if (play && movie.paused) void movie.play().catch(() => {});
    if (!play && !movie.paused) movie.pause();

    [...made.current!.children].forEach((child, i) => {
      const [, ratio, fx, fy, part, turn] = MADE[i];
      const t = out(seg(p, 3.35 + i * 0.12, 3.85 + i * 0.12));
      const mw = Math.min(aw * part, ah * part * 1.1) * (wide ? 1 : 0.84);
      const area = Math.min(aw, ah * 1.1);
      setAt(
        child,
        [
          x + (fx - 0.5) * area,
          y +
            (wide ? 0 : ah * 0.12) +
            (fy - 0.5) * Math.min(ah, area * 0.9) * (wide ? 1 : 0.84),
          mw,
          mw / ratio,
        ],
        `translate3d(0, ${(1 - t) * h * 0.8 + drift(time, i + 2, 7)}px, ${i * 60}px) rotateZ(${turn + (1 - t) * 12}deg)`,
        clamp(t * 2),
      );
    });
    return !still();
  });
  return (
    <div className="f-set">
      <div ref={photos}>
        <div className="f-prop f-photo">
          <video
            ref={video}
            poster="/images/athletics-poster.webp"
            muted
            loop
            playsInline
            preload="none"
            aria-label="Video of me running for Wisconsin"
          >
            <source src="/images/athletics.mp4" type="video/mp4" />
          </video>
          <button
            aria-label={stopped ? "Play the video" : "Pause the video"}
            onClick={(event) => {
              setStopped(!stopped);
              event.currentTarget.dispatchEvent(
                new Event("film-wake", { bubbles: true }),
              );
            }}
          >
            {stopped ? <Play size={18} /> : <Pause size={18} />}
          </button>
        </div>
        {PHOTOS.map((src) => (
          <div key={src} className="f-prop f-photo" aria-hidden="true">
            <img src={src} alt="" />
          </div>
        ))}
      </div>
      <div ref={made} aria-hidden="true">
        {MADE.map(([src]) => (
          <div key={src} className="f-prop f-photo">
            <img src={src} alt="" />
          </div>
        ))}
      </div>
    </div>
  );
}
