// Every Wisconsin class is a book, and the books are piled up into a W. Five of them come
// out to show their covers. Then all of them fly onto a shelf, and the V stands on it.
import { useEffect, useRef, type RefObject } from "react";
import { useNavigate } from "react-router-dom";
import { uva, wisconsin } from "../content";
import {
  mix,
  out,
  seg,
  setFloor,
  still,
  swiped,
  useDraw,
  type Draw,
} from "./engine";
import {
  BOOKS,
  COVERS,
  COVERS_SIZE,
  LETTER,
  MIDDLE,
  OLD,
  pose,
  PROJECT_BOOKS,
  PULLED,
  SHELF,
  SHORT_SHELF,
  spin,
  toward,
  V_SIZE,
  VIRGINIA,
  W_SIZE,
  type Pose,
} from "./schoolBooks";
import {
  openRoom,
  pick,
  rgb,
  type Look,
  type Rgb,
  type Room,
  type View,
} from "./schoolGl";
import "./education.css";

const RED = rgb("#c5050c");
const NAVY = rgb("#232d4b");
const PLAIN = { cloth: rgb("#fffaf2"), ink: rgb("#b8050b") };
const COLORS = BOOKS.map(({ cloth, ink, accent }) => ({
  cloth: rgb(cloth),
  ink: rgb(ink),
  accent: rgb(accent),
}));
/** Titles are pressed into the cloth until a book comes out. */
const PRESSED = rgb("#ecdccd");

const blend = (into: Rgb, a: Rgb, b: Rgb, t: number) => {
  for (let i = 0; i < 3; i++) into[i] = mix(a[i], b[i], t);
};
/** Moves the camera part of the way to another place. */
const fly = (view: View, to: View, t: number) => {
  for (const key of Object.keys(view) as (keyof View)[])
    view[key] = mix(view[key], to[key], t);
};

/** Where the camera stands at each rest, for one size of window. */
const viewsOf = (stage: HTMLElement, w: number, h: number) => {
  const wide = w > 820;
  const [first, second] =
    stage.querySelectorAll<HTMLElement>(".f-words section");
  const list = first.querySelector<HTMLElement>(".f-projects")!;
  const x0 = wide ? first.offsetLeft + first.offsetWidth + 48 : 16;
  const x1 = wide ? w - 62 : w - 16;
  const under = (section: HTMLElement, less = 0) =>
    wide ? 40 : section.offsetTop + section.offsetHeight - less + 14;
  const view = (
    top: number,
    size: { w: number; h: number },
    rest: Partial<View>,
  ): View => {
    const bottom = h - (wide ? 48 : 26);
    return {
      x: 0,
      y: size.h / 2,
      z: 0,
      yaw: 0,
      pitch: 0,
      cx: (x0 + x1) / 2,
      cy: (top + bottom) / 2,
      scale: Math.min((x1 - x0) / size.w, (bottom - top) / size.h),
      ...rest,
    };
  };
  const shelf = wide ? SHELF : SHORT_SHELF;
  const letter = under(first, list.offsetHeight + 10);
  return {
    letter: view(
      letter,
      { w: W_SIZE.w * 1.04, h: W_SIZE.h * 1.12 },
      { x: -0.12, y: MIDDLE, yaw: -0.13, pitch: 0.12 },
    ),
    pulled: view(
      under(first),
      { w: W_SIZE.w * 1.06, h: W_SIZE.h * 1.12 },
      { x: -0.1, y: MIDDLE, yaw: 0.2, pitch: 0.14, z: 0.4 },
    ),
    covers: view(
      under(first),
      { w: COVERS_SIZE.w * 1.06, h: COVERS_SIZE.h * 1.04 },
      { y: MIDDLE, z: 3.4, yaw: 0.06, pitch: 0.03 },
    ),
    virginia: view(
      under(second),
      {
        w: Math.max(shelf.w, V_SIZE.w) * 1.05,
        h: (V_SIZE.h + shelf.h) * 1.05,
      },
      { y: (V_SIZE.h + shelf.h) / 2, yaw: -0.12, pitch: 0.06 },
    ),
    shelf,
    /** How far the words sit below their place until the list comes in. */
    shift: wide ? (list.offsetHeight + 10) / 2 : 0,
  };
};

export default function SchoolFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const next = useRef<HTMLDivElement>(null);
  const room = useRef<Room | null>(null);
  const navigate = useNavigate();
  /** The mouse, the book under it, and how far each book has come out for it. */
  const mouse = useRef({ over: -1, out: BOOKS.map(() => 0) });
  const scene = useRef({
    size: "",
    views: null as ReturnType<typeof viewsOf> | null,
    view: null as View | null,
    poses: BOOKS.map(pose),
    looks: COLORS.map(({ cloth, ink, accent }): Look => ({
      cloth: [...cloth],
      ink: [...ink],
      accent,
      title: [...ink],
      dim: 0,
    })),
    wall: [...RED] as Rgb,
  });

  useEffect(() => {
    const element = canvas.current!;
    room.current = openRoom(element);
    const wake = () =>
      element.dispatchEvent(new Event("film-wake", { bubbles: true }));
    wake();
    let gone = false;
    // Print again once the fonts are in.
    Promise.all([
      document.fonts.load("800 condensed 60px Archivo"),
      document.fonts.ready,
    ]).then(() => {
      if (gone) return;
      room.current?.print();
      wake();
    });
    return () => {
      gone = true;
    };
  }, []);

  useDraw(draws, ({ p, stop, w, h, open }) => {
    if (!room.current || !w) return;
    const now = scene.current;
    const stage = canvas.current!.closest<HTMLElement>(".f-stage")!;
    const size = `${w} ${h} ${document.fonts.status}`;
    if (now.size !== size) {
      now.size = size;
      now.views = viewsOf(stage, w, h);
      now.view = { ...now.views.letter };
      stage.style.setProperty("--shift", `${now.views.shift}px`);
    }
    const views = now.views!;
    const view = now.view!;
    const s = stop(0);
    stage.style.setProperty("--up", String(seg(s, 0.05, 0.6)));
    stage.style.setProperty("--made", String(seg(s, 0.55, 0.95)));

    Object.assign(view, views.letter);
    fly(view, views.pulled, seg(s, 0, 0.95));
    fly(view, views.covers, seg(s, 1, 1.95));
    fly(view, views.virginia, seg(p, 0.05, 0.85));

    // Virginia's blue spreads from where the V lands
    const wipe = seg(p, 0.3, 0.72);
    next.current!.style.clipPath = `circle(${wipe * Math.hypot(w, h)}px at ${view.cx}px ${view.cy + view.scale * 2}px)`;
    setFloor(next.current!, wipe > 0.5 ? "#232d4b" : "#c5050c");
    blend(now.wall, RED, NAVY, seg(p, 0.4, 0.66));

    const back = seg(s, 1, 1.8);
    const hand = mouse.current;
    let moving = false;
    for (let i = 0; i < OLD; i++) {
      const at: Pose = now.poses[i];
      const look = now.looks[i];
      at.set(LETTER[i]);
      // The W is piled up from the floor when the window opens
      const wait = (LETTER[i][1] / W_SIZE.h) * 0.5 + (i % 4) * 0.03;
      const land = out(open, wait, wait + 0.42);
      at[1] += (1 - land) * 7;
      spin(at, 0, 0, 1, (1 - land) * (i % 2 ? 0.7 : -0.7));

      // The book under the mouse comes out a little and shows its title
      const goal = hand.over === i && p < 0.05 ? 1 : 0;
      const hover = still()
        ? goal
        : Math.abs(goal - hand.out[i]) < 0.01
          ? goal
          : mix(hand.out[i], goal, 0.2);
      if (hover !== goal) moving = true;
      hand.out[i] = hover;

      const five = PROJECT_BOOKS.indexOf(i);
      if (five >= 0) {
        toward(at, PULLED[i], seg(s, 0.1 + five * 0.08, 0.6 + five * 0.08));
        toward(at, COVERS[five], seg(s, 1 + five * 0.07, 1.68 + five * 0.07));
        const dye = seg(s, 0.05 + five * 0.08, 0.45 + five * 0.08);
        blend(look.cloth, PLAIN.cloth, COLORS[i].cloth, dye);
        blend(look.ink, PLAIN.ink, COLORS[i].ink, dye);
        blend(
          look.title,
          w > 820 ? PRESSED : look.cloth,
          look.ink,
          Math.max(hover, dye),
        );
        blend(look.title, look.title, look.cloth, seg(p, 0.1, 0.4));
        at[2] += hover * 0.3;
      } else {
        blend(look.title, PRESSED, look.ink, hover);
        blend(
          look.title,
          look.title,
          look.cloth,
          w > 820 ? Math.max(seg(s, 0.1, 0.6), seg(p, 0.1, 0.4)) : 1,
        );
        at[2] += hover * 0.45 * (1 - back) - back * 3.5;
        look.dim = back * 0.985 * (1 - seg(p, 0.05, 0.3));
      }
      // Over to the shelf, first book first
      const from = 0.06 + (i / OLD) * 0.34;
      const fall = seg(p, from, from + 0.42);
      if (fall > 0) {
        toward(at, views.shelf.poses[i], fall);
        const air = Math.sin(fall * Math.PI);
        at[1] += air * (1.1 + ((i * 7) % 5) * 0.45);
        at[2] += air * (((i * 3) % 7) - 2) * 0.5;
        spin(at, 0.8, 0.6, 0, fall * Math.PI * 2);
      }
    }
    VIRGINIA.forEach((to, i) => {
      const at: Pose = now.poses[OLD + i];
      // The bottom two land first
      const from = 0.42 + (i % 2 ? 0 : 0.17) + (i > 1 ? 0.07 : 0);
      const fall = seg(p, from, from + 0.34);
      at.set(to);
      // The title on the spine goes once the cover can be read
      const look = now.looks[OLD + i];
      blend(look.title, look.ink, look.cloth, seg(fall, 0.6, 0.95));
      at[7] = fall > 0 ? 1 : 0;
      at[1] += views.shelf.h + (1 - fall) * 6.5;
      at[2] += Math.sin(fall * Math.PI) * 1.6;
      at[0] += (1 - fall) * (i > 1 ? 1.6 : -1.6);
      spin(at, 0.35, 0.94, 0, (1 - fall) * Math.PI * 1.5);
    });
    room.current.draw(view, w, h, now.poses, now.looks, now.wall);
    return moving;
  });

  const point = (x: number, y: number) => {
    const { view, poses } = scene.current;
    const element = canvas.current!;
    const over = view && x >= 0 ? pick(view, poses, x, y) : -1;
    if (over === mouse.current.over) return;
    mouse.current.over = over;
    element.style.cursor = BOOKS[over]?.slug ? "pointer" : "";
    element.dispatchEvent(new Event("film-wake", { bubbles: true }));
  };
  return (
    <>
      <div ref={next} className="e-next" />
      <canvas
        ref={canvas}
        className="f-canvas"
        role="img"
        aria-label="24 books, one for each class at Wisconsin, piled up into a W. The five that led to projects come out and show their covers. Then all of them line up on a shelf, and four new books stand on it as a V."
        onPointerMove={({ nativeEvent: event }) =>
          event.pointerType === "mouse" && point(event.offsetX, event.offsetY)
        }
        onPointerLeave={() => point(-1, -1)}
        onClick={({ nativeEvent: event }) => {
          // A tap on a phone goes on to the next slide, which has the links.
          if (swiped()) return;
          const { view, poses } = scene.current;
          const at = view
            ? pick(view, poses, event.offsetX, event.offsetY)
            : -1;
          const slug = BOOKS[at]?.slug;
          if (slug)
            navigate(`/projects/${slug}`, { state: { fromPortfolio: true } });
        }}
      />
      <div className="sr-only">
        {wisconsin.groups.map(({ title, courses }) => (
          <p key={title}>
            {title} classes: {courses.map((course) => course.title).join(", ")}
          </p>
        ))}
        <p>
          First semester at Virginia:{" "}
          {uva.groups[0].courses.map(({ title }) => title).join(", ")}
        </p>
      </div>
    </>
  );
}
