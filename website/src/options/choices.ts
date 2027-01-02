// The choices being compared at /#/options: where the themes live, and where the tiles
// that are not on the page go. Delete this folder once they are picked.
export const PLACES = [
  ["doug", "A. Ask Doug", "No button. Press Doug and he offers colors."],
  ["button", "B. Round button", "What the site has now."],
  ["side", "C. Colors on the tile", "Three colors to press, and all of them."],
  ["once", "D. Doug offers once", "He asks once, then it's the round button."],
  ["float", "E. Themes button", "Always in the corner, with its name on it."],
] as const;
export const MORES = [
  ["panel", "Now", "A list at the end of the theme panel."],
  ["scroll", "1. Just scroll", "The other tiles are below the page."],
  ["drawer", "2. Drawer", "Their tops stick out at the bottom."],
  ["gallery", "3. More work", "The More work tile opens them all."],
] as const;
export type Place = (typeof PLACES)[number][0];
export type More = (typeof MORES)[number][0];
export type Choices = { place: Place; more: More };
/** The strip with the choices, and what sticks out under the board, in pixels. */
export const STRIP = 56;
export const PEEK = 62;
