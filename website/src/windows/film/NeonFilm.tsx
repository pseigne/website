// The old site, the update that cuts across it and a wall of six directions. The one
// that was kept becomes the brand's rules, and the rules fold into the new homepage.
import { useRef, type RefObject } from "react";
import { DIRECTION_BOARDS } from "../content";
import { clamp, mix, place, seg, useDraw, type Draw } from "./engine";

const AT = "/projects/neon-ai/";
const KEPT = 5;
/** The brand's colors, and the one job each has. */
const JOBS = [
  ["#6b3fd6", "Purple", "something to press"],
  ["#19c2e6", "Cyan", "data"],
  ["#d92d48", "Red", "an error"],
];
const HOME = 1101 / 908;

export default function NeonFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const first = useRef<HTMLDivElement>(null);
  const update = useRef<HTMLImageElement>(null);
  const boards = useRef<HTMLDivElement>(null);
  const night = useRef<HTMLDivElement>(null);
  const home = useRef<HTMLImageElement>(null);
  const emblem = useRef<HTMLImageElement>(null);
  const type = useRef<HTMLDivElement>(null);
  const jobs = useRef<HTMLDivElement>(null);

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
    const drop = seg(p, 3.05, 3.7);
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
        `translate3d(${rx * off}px, ${ry * off + (1 - come) * h}px, ${kept ? -drop * 700 : -forward * 500}px) rotateZ(${-9 * lean}deg) rotateX(${(1 - come) * -50}deg)`,
        clamp(come * 2) * (kept ? 1 - seg(p, 3.3, 3.7) : 1 - seg(p, 2.2, 2.85)),
      );
      (child as HTMLElement).style.zIndex = kept ? "2" : "1";
    });

    // The rules: a sheet of blocks that runs to the window's edges
    const x0 = spot.wide ? Math.round(w * 0.47) : 0;
    const y0 = spot.wide ? 0 : Math.round(h * 0.42);
    const rw = w - x0;
    const rh = h - y0;
    const upper = rh * 0.56;
    const half = rw / 2;
    const fold = seg(p, 4.05, 4.9);
    const box = (
      element: HTMLElement,
      x: number,
      y: number,
      ww: number,
      hh: number,
      transform = "none",
    ) => {
      element.style.left = `${x}px`;
      element.style.top = `${y}px`;
      element.style.width = `${ww}px`;
      element.style.height = `${hh}px`;
      element.style.transform = transform;
      element.style.visibility = p > 3.05 ? "visible" : "hidden";
    };
    const slide = (i: number) => 1 - seg(p, 3.08 + i * 0.09, 3.6 + i * 0.09);
    // The dark block grows into the homepage, and its logo goes where logos go.
    const hw = spot.wide ? Math.min(w * 0.5, h * 0.86 * HOME) : spot.width;
    const hh = hw / HOME;
    const nx = mix(x0, spot.x - hw / 2, fold);
    const ny = mix(y0, spot.y - hh / 2, fold);
    const nw = mix(half, hw, fold);
    const nh = mix(upper, hh, fold);
    const lift = `translateY(${-slide(0) * h * 1.05}px)`;
    box(night.current!, nx, ny, nw, nh, lift);
    night.current!.style.borderRadius = `${fold * 18}px`;
    night.current!.style.boxShadow =
      fold > 0 ? `0 50px 120px rgb(0 0 0 / ${fold * 0.5})` : "none";
    home.current!.style.opacity = String(seg(p, 4.55, 4.95));
    const k = hw / 1101;
    const size = mix(Math.min(half, upper) * 0.56, 43 * k, fold);
    const cx = mix(x0 + half / 2, spot.x - hw / 2 + 100 * k, fold);
    const cy = mix(y0 + upper / 2, spot.y - hh / 2 + 29.5 * k, fold);
    const spin = slide(0) * -120;
    box(
      emblem.current!,
      cx - size / 2,
      cy - size / 2,
      size,
      size,
      `${lift} rotate(${spin}deg)`,
    );
    box(
      type.current!,
      x0 + half,
      y0,
      half,
      upper,
      `translateX(${(slide(1) + fold) * half * 1.05}px)`,
    );
    type.current!.style.fontSize = `${Math.min(half, upper * 1.2) / 10}px`;
    [...jobs.current!.children].forEach((child, i) => {
      const away = seg(p, 4.05 + i * 0.05, 4.6 + i * 0.05);
      box(
        child as HTMLElement,
        x0 + Math.round((rw / 3) * i),
        y0 + upper,
        Math.ceil(rw / 3) + 1,
        rh - upper + 1,
        `translateY(${(slide(2 + i) + away) * (rh - upper) * 1.05}px)`,
      );
    });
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
      <div ref={jobs}>
        {JOBS.map(([color, name, job]) => (
          <div
            key={name}
            className="f-block f-job"
            style={{ background: color }}
          >
            <b>{name}</b>
            <span>means {job}</span>
          </div>
        ))}
      </div>
      <div ref={type} className="f-block f-type">
        <b>Aa</b>
        <span>Unbounded</span>
      </div>
      <div ref={night} className="f-block f-night">
        <img ref={home} src={`${AT}v2-home-dec-2026.webp`} alt="" />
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
