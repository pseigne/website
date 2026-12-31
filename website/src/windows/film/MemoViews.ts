// The camera, at each place the film rests.
import { mix, out, seg } from "./engine";
import type { View } from "./MemoChamber";
import { APART, DEEP, onDesk, REST, SENATORS, WELCH } from "./MemoSeats";

/** What to look at, from where, how much of it fits, and in which part of the window. */
type Shot = {
  at: [number, number, number];
  turn: number;
  tilt: number;
  /** Width and height in the room that must fit in the box. */
  fit: [number, number];
  /** Left, top, right and bottom, from 0 to 1. A top over 1 is in pixels. */
  box: [number, number, number, number];
};
const welch = SENATORS[WELCH];
const memo = onDesk(-0.26, -0.03);
type Spot = Shot["at"];
type Box = Shot["box"];
const ROOM: Spot = [0, 0.6, -7];
/** The front of the seats that are missing, in the middle of the room. */
const MIDDLE: Spot = [1.35, 1.3, -10];
const NAMES: Spot = [0, 0, (-APART + 6 * DEEP) / 2 + 0.4];
const PAGE: Pick<Shot, "at" | "turn"> = {
  at: [memo.x, 0.86, memo.z],
  // The memo faces the senator, so the camera goes around to that side.
  turn: welch.turn + Math.PI,
};

/** Words on top, and beside them. */
const UNDER: Box = [0.02, 262, 0.97, 1];
const BESIDE: Box = [0.42, 0.06, 0.95, 0.94];
const senate: Shot = {
  at: ROOM,
  turn: 0,
  tilt: 0.7,
  fit: [29.5, 14],
  box: UNDER,
};
const both: Shot = {
  at: [0, 1, -10],
  turn: 0,
  tilt: 0.66,
  fit: [54, 21],
  box: [0.02, 236, 0.97, 0.94],
};
const names: Shot = {
  at: NAMES,
  turn: 0,
  tilt: 1.08,
  fit: [28, 19],
  box: BESIDE,
};
const WIDE: Shot[] = [
  {
    at: [welch.x, 1, welch.z],
    turn: -0.75,
    tilt: 0.22,
    fit: [6.2, 2.9],
    box: [0.36, 340, 0.96, 0.95],
  },
  senate,
  { ...senate, turn: -0.12, tilt: 0.64, fit: [29, 13.6] },
  both,
  both,
  senate,
  {
    at: MIDDLE,
    turn: -0.2,
    tilt: 0.5,
    fit: [14, 6.9],
    box: [0.02, 320, 0.97, 1.02],
  },
  names,
  names,
  {
    at: [0, 0.7, 2],
    turn: 0,
    tilt: 0.28,
    fit: [6.4, 1.62],
    box: [0.04, 244, 0.96, 0.72],
  },
  { at: ROOM, turn: 0, tilt: 1.3, fit: [29, 16.4], box: [0.02, 316, 0.97, 1] },
  { ...PAGE, tilt: 1.42, fit: [0.5, 0.585], box: [0.44, 0.03, 0.95, 1] },
];

/** A short window sees the room from lower down, so it still fills the width. */
const senateLow: Shot = {
  ...senate,
  tilt: 0.52,
  fit: [29.5, 10.8],
  box: [0.02, 264, 0.97, 1],
};
const bothLow: Shot = {
  ...both,
  tilt: 0.5,
  fit: [54, 15.2],
  box: [0.02, 226, 0.97, 0.93],
};
const LOW: Shot[] = [
  { ...WIDE[0], box: [0.36, 310, 0.96, 0.96] },
  senateLow,
  { ...senateLow, turn: -0.12 },
  bothLow,
  bothLow,
  senateLow,
  { ...WIDE[6], tilt: 0.42, fit: [14, 5.4], box: [0.02, 300, 0.97, 1.02] },
  names,
  names,
  { ...WIDE[9], box: [0.04, 206, 0.96, 0.7] },
  { ...WIDE[10], tilt: 1, fit: [29, 14.6], box: [0.02, 292, 0.97, 1] },
  WIDE[11],
];

const BELOW: Box = [0.01, 0.46, 0.99, 0.86];
const senateTall: Shot = { ...senate, tilt: 1.12, fit: [30, 16], box: BELOW };
const bothTall: Shot = { ...both, tilt: 1.1, fit: [52, 27], box: BELOW };
const namesTall: Shot = {
  ...names,
  fit: [31, 19],
  box: [0.02, 0.45, 0.98, 0.94],
};
const TALL: Shot[] = [
  { ...WIDE[0], tilt: 0.42, fit: [5, 5], box: [0, 305, 1, 0.98] },
  senateTall,
  senateTall,
  bothTall,
  bothTall,
  senateTall,
  { ...WIDE[6], tilt: 0.7, fit: [9, 9], box: [0, 0.46, 1, 1] },
  namesTall,
  namesTall,
  { ...WIDE[9], tilt: 0.34, fit: [4, 1.6], box: [0.02, 0.36, 0.98, 0.7] },
  { ...senateTall, tilt: 1.35, box: [0.01, 0.52, 0.99, 0.92] },
  { ...PAGE, tilt: 1.35, fit: [0.48, 0.56], box: [0.02, 296, 0.98, 1] },
];

const read = ({ at, turn, tilt, fit, box }: Shot, w: number, h: number) => {
  const top = box[1] > 1 ? box[1] : box[1] * h;
  return {
    x: at[0],
    y: at[1],
    z: at[2],
    turn,
    tilt,
    cx: ((box[0] + box[2]) / 2) * w,
    cy: (top + box[3] * h) / 2,
    zoom: Math.min(
      ((box[2] - box[0]) * w) / fit[0],
      (box[3] * h - top) / fit[1],
    ),
  };
};
/** Written into `view`, so that nothing new is made on each frame of the film. */
export const viewAt = (
  view: View,
  t: number,
  w: number,
  h: number,
  open: number,
) => {
  const shots = w <= 820 ? TALL : h < 660 ? LOW : WIDE;
  const i = Math.min(shots.length - 2, Math.floor(t));
  const a = read(shots[i], w, h);
  const b = read(shots[i + 1], w, h);
  // It turns to the senator's desk first, and then goes down to it.
  const last = i === REST.middle;
  const by = last ? seg(t - i, 0, 0.72) : seg(t - i, 0, 0.92);
  const near = last ? seg(t - i, 0.12, 1) : by;
  for (const key of ["x", "y", "z", "turn", "tilt", "cx", "cy"] as const)
    view[key] = mix(a[key], b[key], by);
  view.zoom = Math.exp(mix(Math.log(a.zoom), Math.log(b.zoom), near));
  // The window opens on the whole room and comes down to one seat.
  const far = 1 - out(open, 0, 1);
  view.tilt += far * 0.5;
  view.zoom *= 1 - far * 0.45;
};
