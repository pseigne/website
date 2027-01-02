// How things move across the site: presses give a little, the choice in a row of buttons
// slides to the next one, and a window comes out of its tile and goes back into it.
import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { isSheet, slideDown, slideUp } from "./sheet";

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A spring as an easing: it goes a little too far, then settles. */
function spring(bounce: number) {
  if (!CSS.supports("transition-timing-function", "linear(0, 1)"))
    return "cubic-bezier(0.3, 1.3, 0.6, 1)";
  const damp = 1 - bounce;
  const speed = 7 / damp;
  const turn = speed * Math.sqrt(1 - damp * damp);
  const at = (t: number) =>
    1 -
    Math.exp(-damp * speed * t) *
      (Math.cos(turn * t) + ((damp * speed) / turn) * Math.sin(turn * t));
  const steps = Array.from({ length: 41 }, (_, i) => at(i / 40).toFixed(4));
  return `linear(${steps.slice(0, -1).join()}, 1)`;
}
const SOFT = spring(0.25);
const LIVELY = spring(0.45);
const OUT = "cubic-bezier(0.2, 0.8, 0.2, 1)";

/** The tile that was last pressed, which is the one a window came from. */
let opener: HTMLElement | null = null;

/** What gives when you press there: a button or link, or the whole tile. */
function pressable(target: Element): [el: HTMLElement, by: number] | null {
  const control = target.closest<HTMLElement>("button, a, summary");
  if (control && !control.matches(".d-whole, .tile, .tile-keys, .skip-link"))
    return [control, 5];
  const cell = target.closest<HTMLElement>(".cell");
  // Only tiles that open something.
  return cell?.querySelector("a.tile, .d-whole") &&
    !target.closest("input, [data-drag], .edge, .tile-keys")
    ? [cell.querySelector<HTMLElement>(".cell-body")!, 12]
    : null;
}

/** In a row of buttons where one is on, the row and that button. */
function choice(target: Element) {
  const group = target.closest<HTMLElement>("[role='group'], [role='toolbar']");
  const on = group?.querySelectorAll<HTMLElement>('[aria-pressed="true"]');
  return on?.length === 1 && on[0].offsetHeight < 64
    ? { group: group!, on: on[0] }
    : null;
}
/** Slides the background of the choice from the old button to the new one. */
function slide(group: HTMLElement, from: HTMLElement) {
  const to = choice(group)?.on;
  if (!to || to === from || !group.isConnected) return;
  const style = getComputedStyle(to);
  if (style.backgroundColor === getComputedStyle(from).backgroundColor) return;
  const box = group.getBoundingClientRect();
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  // The board can be drawn smaller than it is.
  const zoom = box.width / group.offsetWidth || 1;
  group.querySelector(".slide-thumb")?.remove();
  const thumb = document.createElement("i");
  thumb.className = "slide-thumb";
  thumb.setAttribute("aria-hidden", "true");
  Object.assign(thumb.style, {
    left: `${(b.left - box.left) / zoom - group.clientLeft + group.scrollLeft}px`,
    top: `${(b.top - box.top) / zoom - group.clientTop + group.scrollTop}px`,
    width: `${b.width / zoom}px`,
    height: `${b.height / zoom}px`,
    borderRadius: style.borderRadius,
    background: style.backgroundColor,
  });
  group.classList.add("sliding");
  if (getComputedStyle(group).position === "static")
    group.style.position = "relative";
  group.append(thumb);
  const time = { duration: 420, easing: SOFT };
  const clear = "#0000";
  to.animate({ background: [clear, clear] }, { duration: time.duration });
  from.animate({ background: [clear, clear] }, { duration: 160 });
  const done = () => {
    thumb.remove();
    if (!group.querySelector(".slide-thumb")) group.classList.remove("sliding");
  };
  thumb.animate(
    {
      transform: [
        `translate(${(a.left - b.left) / zoom}px, ${(a.top - b.top) / zoom}px)`,
        "none",
      ],
      width: [`${a.width / zoom}px`, `${b.width / zoom}px`],
    },
    time,
  ).onfinish = done;
}

/** Everything you can press gives a little under the pointer and springs back. */
export function usePresses() {
  useEffect(() => {
    const all = new AbortController();
    const options = { signal: all.signal, capture: true };
    let held: { el: HTMLElement; down: Animation; small: number } | null = null;
    let wait = 0;
    const press = (target: Element) => {
      const found = pressable(target);
      if (!found || still()) return;
      const [el, by] = found;
      const small = 1 - Math.min(0.08, by / Math.max(el.offsetWidth, 1));
      held = {
        el,
        small,
        down: el.animate(
          { scale: [1, small] },
          { duration: 110, easing: "ease-out", fill: "forwards" },
        ),
      };
    };
    const release = () => {
      clearTimeout(wait);
      if (!held) return;
      const { el, down } = held;
      held = null;
      const at = getComputedStyle(el).scale;
      down.cancel();
      el.animate(
        { scale: [at === "none" ? "1" : at, "1"] },
        { duration: 420, easing: LIVELY },
      );
    };
    addEventListener(
      "pointerdown",
      (event) => {
        if (event.button !== 0 || !(event.target instanceof Element)) return;
        release();
        const { target } = event;
        // A finger that starts here may only be scrolling.
        if (event.pointerType === "touch")
          wait = window.setTimeout(() => press(target), 70);
        else press(target);
      },
      options,
    );
    for (const name of ["pointerup", "pointercancel", "dragstart", "blur"])
      addEventListener(name, release, options);
    addEventListener(
      "pointermove",
      () => {
        // Once the tile is being moved, the board draws it.
        if (held && document.documentElement.matches(".moving, .resizing"))
          release();
      },
      options,
    );
    addEventListener(
      "click",
      (event) => {
        if (!(event.target instanceof Element)) return;
        opener = event.target.closest<HTMLElement>(".cell") ?? opener;
        const was = choice(event.target);
        if (!was || still()) return;
        requestAnimationFrame(() => slide(was.group, was.on));
      },
      options,
    );
    return () => all.abort();
  }, []);
}

/** The tile that opened this window. For one reached from another window, its own tile. */
const tileOf = (id?: string, moved = false) =>
  !moved && opener?.isConnected
    ? opener
    : document.querySelector<HTMLElement>(`.board > .cell[data-tile="${id}"]`);
const onScreen = ({ top, bottom, left, right, height }: DOMRect) =>
  height > 0 &&
  bottom > 40 &&
  top < innerHeight - 40 &&
  right > 40 &&
  left < innerWidth - 40;

/** The window drawn as small as the tile, and cut to its shape. */
function asTile(sheet: HTMLElement, from: DOMRect) {
  const to = sheet.getBoundingClientRect();
  const k = Math.max(from.width / to.width, from.height / to.height);
  const x = from.x + from.width / 2 - (to.x + to.width / 2);
  const y = from.y + from.height / 2 - (to.y + to.height / 2);
  const sides = (to.width - from.width / k) / 2;
  const ends = (to.height - from.height / k) / 2;
  return {
    transform: `translate(${x}px, ${y}px) scale(${k})`,
    clipPath: `inset(${ends}px ${sides}px round ${28 / k}px)`,
  };
}
const whole = (sheet: HTMLElement) => ({
  transform: "none",
  clipPath: `inset(0px 0px round ${getComputedStyle(sheet).borderTopLeftRadius})`,
});
/** A copy of the tile on top of the window, for the moment they are the same size. */
function copyOf(cell: HTMLElement, from: DOMRect, into: HTMLElement) {
  const board = document.createElement("div");
  board.className = `${cell.parentElement!.className} tile-copy`;
  board.setAttribute("aria-hidden", "true");
  const copy = cell.cloneNode(true) as HTMLElement;
  copy.querySelectorAll("[id]").forEach((el) => {
    if (!el.closest("svg")) el.removeAttribute("id");
  });
  const width = cell.offsetWidth;
  const height = cell.offsetHeight;
  Object.assign(copy.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    transform: "none",
    opacity: "1",
  });
  Object.assign(board.style, {
    left: `${from.left + (from.width - width) / 2}px`,
    top: `${from.top + (from.height - height) / 2}px`,
    width: `${width}px`,
    height: `${height}px`,
    scale: from.width / width,
  });
  board.inert = true;
  board.append(copy);
  into.append(board);
  return board;
}

/** A window pops out of the tile that was pressed. */
export function popOut(dialog: HTMLElement, sheet: HTMLElement, id?: string) {
  if (still()) return;
  if (isSheet()) return slideUp(dialog);
  // React runs this twice while developing: start again from nothing.
  sheet.getAnimations().forEach((old) => old.cancel());
  const cell = tileOf(id);
  const from = cell?.getBoundingClientRect();
  if (!cell || !from || !onScreen(from)) {
    sheet.animate(
      { opacity: [0, 1], transform: ["translateY(18px) scale(.97)", "none"] },
      { duration: 420, easing: SOFT },
    );
    return;
  }
  const to = sheet.getBoundingClientRect();
  sheet.animate([asTile(sheet, from), whole(sheet)], {
    duration: 560,
    easing: SOFT,
  });
  if (dialog === sheet) {
    // No room for a copy: the sheet is the whole dialog.
    sheet.animate({ opacity: [0, 1] }, { duration: 160 });
    return;
  }
  const copy = copyOf(cell, from, dialog);
  cell.toggleAttribute("data-away", true);
  const k = copy.getBoundingClientRect().width / copy.offsetWidth;
  const grow = Math.min(to.width / from.width, to.height / from.height);
  const x = to.x + to.width / 2 - (from.x + from.width / 2);
  const y = to.y + to.height / 2 - (from.y + from.height / 2);
  copy.animate(
    {
      translate: ["0px 0px", `${x}px ${y}px`],
      scale: [`${k}`, `${k * grow}`],
    },
    { duration: 560, easing: SOFT, fill: "forwards" },
  );
  copy.animate(
    { opacity: [1, 0] },
    { duration: 150, easing: "ease", fill: "forwards" },
  ).onfinish = () => copy.remove();
}

/** And goes back into it. Calls `done` once it is there. */
export function popBack(
  dialog: HTMLElement,
  sheet: HTMLElement,
  done: () => void,
  id?: string,
  moved?: boolean,
  /** How fast a finger was pulling a phone's sheet down. */
  speed = 0,
) {
  bringBack();
  if (still()) return done();
  if (isSheet()) return slideDown(dialog, speed, done);
  dialog.toggleAttribute("data-closing", true);
  const cell = tileOf(id, moved);
  const at = cell?.getBoundingClientRect();
  const end = () => {
    done();
    bringBack();
  };
  if (!cell || !at || !onScreen(at)) {
    sheet.animate(
      { opacity: [1, 0], transform: ["none", "translateY(14px) scale(.96)"] },
      { duration: 200, easing: "ease-out", fill: "forwards" },
    ).onfinish = end;
    return;
  }
  const time = {
    duration: 300,
    easing: "cubic-bezier(0.4, 0, 0.1, 1)",
    fill: "forwards",
  } as const;
  if (dialog !== sheet) {
    const copy = copyOf(cell, at, dialog);
    const to = sheet.getBoundingClientRect();
    const k = at.width / cell.offsetWidth;
    const grow = Math.min(to.width / at.width, to.height / at.height);
    copy.animate(
      {
        translate: [
          `${to.x + to.width / 2 - at.x - at.width / 2}px ${to.y + to.height / 2 - at.y - at.height / 2}px`,
          "0px 0px",
        ],
        scale: [`${k * grow}`, `${k}`],
      },
      time,
    );
    copy.animate(
      { opacity: [0, 1] },
      { duration: 150, delay: 110, easing: "ease", fill: "both" },
    );
    cell.toggleAttribute("data-away", true);
  } else sheet.animate({ opacity: [1, 0] }, { ...time, easing: "ease-in" });
  sheet.animate([whole(sheet), asTile(sheet, at)], time).onfinish = () => {
    end();
    // It lands.
    cell
      .querySelector(".cell-body")
      ?.animate({ scale: [0.975, 1] }, { duration: 420, easing: LIVELY });
  };
}
/** Shows the tile that a window came out of again. */
export const bringBack = () => {
  document.querySelectorAll(".tile-copy").forEach((copy) => copy.remove());
  document
    .querySelectorAll("[data-away]")
    .forEach((cell) => cell.removeAttribute("data-away"));
};

/** Another window takes the place of this one, from the side it is on. */
export function passBy(el: Element | null, by: 1 | -1) {
  if (still()) return;
  el?.animate(
    { opacity: [0, 1], translate: [`${by * 44}px 0`, "0 0"] },
    { duration: 380, easing: OUT },
  );
}

/** On the phone's page, tiles slide to their new places. The ones that go shrink away, and
 * the new ones bubble in. */
export function useFlow(
  page: RefObject<HTMLElement | null>,
  order: string,
  on: boolean,
) {
  const last = useRef<Map<string, { el: HTMLElement; box: DOMRect }>>(
    new Map(),
  );
  const was = useRef(order);
  useLayoutEffect(() => {
    if (!on) {
      last.current.clear();
      return;
    }
    const main = page.current!;
    const home = main.getBoundingClientRect();
    const now = new Map(
      [...main.querySelectorAll<HTMLElement>(":scope > .cell")].map((el) => {
        const box = el.getBoundingClientRect();
        box.x -= home.x;
        box.y -= home.y;
        return [el.dataset.tile!, { el, box }] as const;
      }),
    );
    const before = last.current;
    last.current = now;
    if (was.current === order) return;
    was.current = order;
    if (!before.size || still()) return;
    const near = ({ y, height }: DOMRect) =>
      y + home.y < innerHeight * 1.2 && y + home.y + height > -200;
    let step = 0;
    for (const [id, { el, box }] of now) {
      const old = before.get(id)?.box;
      if (!near(box) && !(old && near(old))) continue;
      if (!old) {
        el.animate(
          { opacity: [0, 1], scale: [0.6, 1] },
          {
            duration: 560,
            delay: 140 + step++ * 45,
            easing: LIVELY,
            fill: "backwards",
          },
        );
      } else if (old.x !== box.x || old.y !== box.y)
        el.animate(
          {
            translate: [`${old.x - box.x}px ${old.y - box.y}px`, "0px 0px"],
          },
          { duration: 560, easing: SOFT },
        );
    }
    for (const [id, { el, box }] of before) {
      if (now.has(id) || !near(box)) continue;
      const gone = el.cloneNode(true) as HTMLElement;
      gone.inert = true;
      gone.removeAttribute("data-tile");
      Object.assign(gone.style, {
        position: "absolute",
        zIndex: "-1",
        left: `${box.x}px`,
        top: `${box.y}px`,
        width: `${box.width}px`,
        height: `${box.height}px`,
        margin: "0",
      });
      main.append(gone);
      gone.animate(
        { opacity: [1, 0], scale: [1, 0.5] },
        { duration: 220, easing: "ease-in", fill: "forwards" },
      ).onfinish = () => gone.remove();
    }
  });
}
