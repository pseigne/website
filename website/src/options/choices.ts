// Where the themes can live, compared at /#/options. Delete this folder once one is picked.
export const PLACES = [
  ["doug", "A. Ask Doug", "No button. Press Doug and he offers colors."],
  ["button", "B. Round button", "What the site has now."],
  ["side", "C. Colors on the tile", "Three colors to press, and all of them."],
  ["once", "D. Doug offers once", "He asks once, then it's the round button."],
  ["float", "E. Themes button", "Always in the corner, with its name on it."],
] as const;
export type Place = (typeof PLACES)[number][0];
/** The height of the strip with the choices, in pixels. */
export const STRIP = 56;
