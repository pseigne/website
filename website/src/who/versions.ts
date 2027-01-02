// Mockups of the "who's visiting?" question. The switch at the top of the page picks one.
// Once one is chosen, this folder shrinks to that one and the switch goes away.
import { useSyncExternalStore } from "react";
import type { VisitorId } from "../board/visitors";

export const WHO = {
  now: "Today",
  posters: "A. Four posters",
  words: "B. Big words",
  tile: "C. Doug’s tile",
  bar: "D. Always there",
} as const;
export type WhoId = keyof typeof WHO;
export const WHO_IDS = Object.keys(WHO) as WhoId[];
/** How much of the window the mockup's switch takes, in pixels. */
export const TOP = 52;
/** How much of the window the bar in version D takes. */
export const BAR = 68;

/** What each answer is called, and who it is for. */
export const ANSWERS: Record<VisitorId, [name: string, who: string]> = {
  design: ["Design", "I’m hiring for design or frontend"],
  data: ["Data", "I’m hiring for data or research"],
  runner: ["Running", "I’m a runner"],
  all: ["Everything", "I’m just looking around"],
};

const KEY = "portfolio-who-mock";
const fromHash = () => WHO_IDS.find((id) => `#${id}` === location.hash);
const saved = () => {
  try {
    return WHO_IDS.find((id) => id === localStorage.getItem(KEY));
  } catch {
    return undefined;
  }
};
/** `turn` goes up each time the question should be asked again. */
let state = { id: fromHash() ?? saved() ?? ("posters" as WhoId), turn: 0 };
// The router reads the address next, and "#posters" is not one of its pages.
if (fromHash()) history.replaceState(null, "", "#/");
const listeners = new Set<() => void>();
export function show(id: WhoId) {
  state = { id, turn: state.turn + 1 };
  try {
    localStorage.setItem(KEY, id);
  } catch {
    /* It still works until the page closes. */
  }
  listeners.forEach((tell) => tell());
}
export const useWho = () =>
  useSyncExternalStore(
    (tell) => {
      listeners.add(tell);
      return () => listeners.delete(tell);
    },
    () => state,
  );
