import { useSyncExternalStore } from "react";

const beside = matchMedia("(min-width: 900px)");
/** Whether there is room for the list next to a window. */
export const hasRoom = () => beside.matches;
export const useRoom = () =>
  useSyncExternalStore((tell) => {
    beside.addEventListener("change", tell);
    return () => beside.removeEventListener("change", tell);
  }, hasRoom);
