import { useSyncExternalStore } from "react";
export const DIRECTIONS = ["Today", "Opened tile", "Small board", "Walkthrough"];
const KEY = "portfolio-window-direction";
const listeners = new Set<() => void>();
let current = 1;
try {
  const saved = Number(localStorage.getItem(KEY) ?? 1);
  if (DIRECTIONS[saved]) current = saved;
} catch {
  /* Starts on the first direction. */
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
