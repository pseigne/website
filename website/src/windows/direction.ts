import { useSyncExternalStore } from "react";
export const DIRECTIONS = [
  "Today",
  "First version",
  "Big picture",
  "Scroll",
  "Filmstrip",
];
const KEY = "portfolio-walkthrough";
const listeners = new Set<() => void>();
let current = 2;
try {
  const saved = Number(localStorage.getItem(KEY) ?? 2);
  if (DIRECTIONS[saved]) current = saved;
} catch {
  /* Starts on the first new version. */
}
export function setDirection(next: number) {
  current = next;
  try {
    localStorage.setItem(KEY, String(next));
  } catch {
    /* Lasts until the page closes. */
  }
  listeners.forEach((tell) => tell());
}
export const useDirection = () =>
  useSyncExternalStore(
    (tell) => {
      listeners.add(tell);
      return () => void listeners.delete(tell);
    },
    () => current,
  );
