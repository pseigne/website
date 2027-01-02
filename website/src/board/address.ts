// The address decides which tiles the homepage opens with: /design, /data and /running
// each open their own, and everything else opens all of them. vite.config.ts writes a page
// for each, so that the links work on GitHub Pages.
import type { VisitorId } from "./visitors";

export const PAGES: Partial<Record<VisitorId, string>> = {
  design: "/design",
  data: "/data",
  runner: "/running",
};

export function visitorAt(pathname = location.pathname): VisitorId {
  const path = pathname.toLowerCase().replace(/(\.html|\/)$/, "");
  const found = Object.entries(PAGES).find(([, page]) => page === path);
  return (found?.[0] as VisitorId | undefined) ?? "all";
}

/** Keeps the address in step with the tiles, so it can be copied and shared. */
export function showAddress(visitor: VisitorId) {
  // Copies of the site that live in a folder have no pages of their own.
  if (import.meta.env.BASE_URL !== "/" || visitorAt() === visitor) return;
  history.replaceState(
    history.state,
    "",
    `${PAGES[visitor] ?? "/"}${location.search}${location.hash}`,
  );
}
