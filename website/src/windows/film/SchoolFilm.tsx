// Every class drifts past. Five stay and open into projects. Then Virginia takes over.
import { useRef, type RefObject } from "react";
import { ProjectLink } from "../parts";
import { CLASS_PROJECTS, uva, wisconsin } from "../content";
import { clamp, mix, seg, useDraw, type Draw } from "./engine";

const CLASSES = wisconsin.groups.flatMap((group) => group.courses);
const MADE = CLASS_PROJECTS.map(({ course }) => course);

export default function SchoolFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const list = useRef<HTMLUListElement>(null);
  const next = useRef<HTMLDivElement>(null);
  useDraw(draws, ({ p, w, h, open }) => {
    const wide = w > 820;
    const row = wide ? Math.max(30, h / 23) : 22;
    const top = wide ? h * 0.05 : h * 0.44;
    const room = h * (wide ? 0.95 : 0.93) - top;
    const width = w * (wide ? 0.53 : 1) - (wide ? 56 : 40);
    const pick = seg(p, 0.1, 0.9);
    [...list.current!.children].forEach((child, i) => {
      const element = child as HTMLElement;
      const slot = MADE.indexOf(CLASSES[i]);
      const kept = slot >= 0;
      const arrive = seg(
        open,
        (i / CLASSES.length) * 0.5,
        (i / CLASSES.length) * 0.5 + 0.5,
      );
      const from = top + (i + 0.5) * (room / CLASSES.length) - row / 2;
      const spread = wide ? Math.min(118, room / 6) : room / 5.4;
      const to = top + room / 2 + (slot - 2) * spread - (wide ? 38 : 24);
      const y = kept ? mix(from, to, pick) : from + (i - 10) * pick * 26;
      const fit = width / element.offsetWidth;
      const x = (1 - arrive) * 160 + (kept ? 0 : pick * 90);
      element.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${mix(Math.min(1, fit), Math.min(wide ? 1.22 : 1.06, fit), kept ? pick : 0)})`;
      element.style.opacity = String(
        arrive * (kept ? 1 : mix(1, 0, clamp(pick * 2.4))),
      );
      const link = element.lastElementChild as HTMLElement;
      if (kept) {
        link.style.opacity = String(seg(p, 0.6, 1));
        link.style.visibility = p > 0.6 && p < 1.5 ? "visible" : "hidden";
      }
    });
    // Virginia opens from the bottom corner
    const wipe = seg(p, 1.05, 1.9);
    next.current!.style.clipPath = `circle(${wipe * Math.hypot(w, h) * 1.02}px at 100% 100%)`;
    [...next.current!.firstElementChild!.children].forEach((child, i) => {
      const t = seg(p, 1.45 + i * 0.07, 1.75 + i * 0.08);
      (child as HTMLElement).style.transform =
        `translate3d(0, ${(1 - t) * 90}px, 0)`;
      (child as HTMLElement).style.opacity = String(t);
    });
  });
  return (
    <div className="f-set f-school">
      <ul ref={list}>
        {CLASSES.map((course) => {
          const made = CLASS_PROJECTS.find((item) => item.course === course);
          return (
            <li key={course.code + course.title}>
              <span>{course.title}</span>
              {made && <ProjectLink slug={made.project.slug} />}
            </li>
          );
        })}
      </ul>
      <div ref={next} className="f-next">
        <ul>
          {uva.groups[0].courses.map((course) => (
            <li key={course.code}>{course.title}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
