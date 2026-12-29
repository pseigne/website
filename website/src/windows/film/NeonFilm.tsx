// The old site, the update that cuts across it, a wall of six directions, and the one
// that comes forward and becomes the real thing.
import { useRef, type RefObject } from "react";
import { DIRECTION_BOARDS } from "../content";
import { clamp, mix, place, seg, useDraw, type Draw } from "./engine";

const AT = "/projects/neon-ai/";
const KEPT = 5;

export default function NeonFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const first = useRef<HTMLDivElement>(null);
  const update = useRef<HTMLImageElement>(null);
  const boards = useRef<HTMLDivElement>(null);
  const final = useRef<HTMLImageElement>(null);

  useDraw(draws, ({ p, w, h, open }) => {
    const spot = place(w, h, 1200 / 860);
    const width = spot.wide ? Math.min(w * 0.5, h * 0.95) : spot.width;
    const put = (
      element: HTMLElement,
      ww: number,
      hh: number,
      transform: string,
      opacity: number,
    ) => {
      element.style.width = `${ww}px`;
      element.style.height = `${hh}px`;
      element.style.left = `${spot.x - ww / 2}px`;
      element.style.top = `${spot.y - hh / 2}px`;
      element.style.transform = transform;
      element.style.opacity = String(opacity);
      element.style.visibility = opacity < 0.005 ? "hidden" : "visible";
    };
    const enter = seg(open, 0, 1);
    const flat = seg(p, 0, 0.9);
    const leave = seg(p, 1.05, 1.75);
    put(
      first.current!,
      width,
      width / (1200 / 860),
      `translate3d(${leave * w * 0.1}px, ${-leave * h * 0.2}px, ${-leave * 1500}px) rotateY(${mix(mix(-50, -20, enter), 0, flat) + leave * 35}deg) rotateX(${mix(8, 0, flat)}deg)`,
      1 - leave,
    );
    // A diagonal edge, like the before and after tile
    const cut = mix(-30, 130, seg(p, 0.15, 0.95));
    update.current!.style.clipPath = `polygon(0 0, ${cut + 15}% 0, ${cut - 15}% 100%, 0 100%)`;

    const bw = spot.wide ? Math.min(w * 0.16, h * 0.33) : w * 0.29;
    const bh = bw * 1.3;
    const step = bw * 1.09;
    const lean = seg(p, 1.2, 2) * (1 - seg(p, 2.1, 2.9));
    const forward = seg(p, 2.15, 3);
    [...boards.current!.children].forEach((child, i) => {
      const col = (i % 3) - 1;
      const row = Math.floor(i / 3) - 0.5;
      const lag = i * 0.06;
      const come = seg(p, 1.2 + lag, 1.7 + lag);
      const kept = i === KEPT;
      const x = col * step;
      const y = row * bh * 1.07;
      // Each board leans with the wall, as one plane
      const a = (-9 * lean * Math.PI) / 180;
      const rx = x * Math.cos(a) - y * Math.sin(a);
      const ry = x * Math.sin(a) + y * Math.cos(a);
      const big = kept ? mix(1, (width * 0.92) / bw, forward) : 1;
      const off = kept ? 1 - forward : 1 + forward * 1.1;
      put(
        child as HTMLElement,
        bw * big,
        mix(bh, (width * 0.92) / 1.12, kept ? forward : 0),
        `translate3d(${rx * off}px, ${ry * off + (1 - come) * h}px, ${kept ? -seg(p, 3.05, 3.9) * 900 : -forward * 500}px) rotateZ(${-9 * lean}deg) rotateX(${(1 - come) * -50}deg)`,
        clamp(come * 2) * (kept ? 1 - seg(p, 3.4, 3.8) : 1 - seg(p, 2.2, 2.85)),
      );
      (child as HTMLElement).style.zIndex = kept ? "2" : "1";
    });

    const land = seg(p, 3.02, 3.85);
    const fw = spot.wide ? w * 0.54 : w * 0.92;
    put(
      final.current!,
      fw,
      fw / 1.6,
      `translate3d(0, ${(1 - land) * h * 0.9}px, ${mix(300, 0, land)}px) rotateX(${mix(-40, 0, land)}deg)`,
      seg(p, 3.02, 3.1),
    );
  });
  return (
    <div className="f-set" aria-hidden="true">
      <div ref={first} className="f-prop f-site">
        <img src={`${AT}june-2026-hero.webp`} alt="" />
        <img ref={update} src={`${AT}summer-2026-hero.webp`} alt="" />
      </div>
      <div ref={boards}>
        {DIRECTION_BOARDS.map(({ src }) => (
          <img key={src} className="f-prop f-top" src={src} alt="" />
        ))}
      </div>
      <img
        ref={final}
        className="f-prop f-final"
        src={`${AT}redesign-oct-2026.webp`}
        alt=""
      />
    </div>
  );
}
