// Where the camera stands in each scene of the tracker's film.
import { clamp, mix } from "./engine";
import { BEHIND, LINE, METER, SHOT, SPREAD, TRACK } from "./trackerData";

export type Rect = [x: number, y: number, w: number, h: number];
type Camera = {
  /** Where the middle of the line is in the window. */
  cx: number;
  cy: number;
  /** Zoom across the track and along it. */
  sx: number;
  sy: number;
  /** 0 runs up the window, a quarter turn runs to the right. */
  turn: number;
  /** Size of a dot. */
  r: number;
  /** Both ends of the track. */
  top: number;
  end: number;
};
const zoom = (a: number, b: number, t: number) => a * (b / a) ** t;
/** Between two cameras, keeping the point `around` of the track on a straight path. It stands
 *  `back` a little on the way. */
export const mixCamera = (
  a: Camera,
  b: Camera,
  t: number,
  around = LINE,
  back = 0,
): Camera => {
  const away = 1 - back * Math.sin(Math.PI * t);
  const camera = {
    cx: 0,
    cy: 0,
    sx: zoom(a.sx, b.sx, t) * away,
    sy: zoom(a.sy, b.sy, t) * away,
    turn: mix(a.turn, b.turn, t),
    r: zoom(a.r, b.r, t),
    top: mix(a.top, b.top, t),
    end: mix(a.end, b.end, t),
  };
  const from = look(a).at(TRACK.middle, around);
  const to = look(b).at(TRACK.middle, around);
  const off = look(camera).at(TRACK.middle, around);
  camera.cx = mix(from[0], to[0], t) - off[0];
  camera.cy = mix(from[1], to[1], t) - off[1];
  return camera;
};
/** From the track to the window. */
export const look = ({ cx, cy, sx, sy, turn }: Camera) => {
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  return {
    cos,
    sin,
    at: (x: number, y: number): [number, number] => {
      const u = (x - TRACK.middle) * sx;
      const v = (y - LINE) * sy;
      return [cx + u * cos - v * sin, cy + u * sin + v * cos];
    },
  };
};

/** `low` moves the track down, to leave the summary its room. */
export const cameras = (w: number, h: number, low = 0) => {
  const wide = w > 820;
  const short = h < 680;
  const top = mix(
    wide ? h * (short ? 0.4 : 0.31) : Math.max(252, h * 0.36),
    h * (wide ? (short ? 0.5 : 0.42) : 0.48),
    low,
  );
  const foot = h - (wide ? 58 : 0);
  const quarter = Math.PI / 2;
  const open = { top: LINE - 700, end: LINE + 900 };

  // Across the window, or up it on a phone
  const along = wide ? (w - 150) / 37.5 : (h - top - 60) / 36.6;
  const band = wide ? foot - top : w * 0.8;
  const upTo = (camera: Camera): Camera =>
    wide ? camera : { ...camera, top: LINE - (camera.cy - top) / camera.sy };
  const base = {
    turn: wide ? quarter : 0,
    sx: band / TRACK.w,
    r: Math.min((band / TRACK.w) * 5, wide ? 15 : 9),
    ...open,
  };
  const race = upTo({
    ...base,
    cx: wide ? w - 76 - 15.1 * along : w / 2,
    cy: wide ? (top + foot) / 2 : top + 20 + 15.1 * along,
    sy: along / METER,
  });
  // From 3rd place to a little past 17th
  const near = wide
    ? Math.max((w * 0.58 - 78) / 13.03, (w * 0.58 + 20) / 15.07)
    : along * 1.6;
  const close = upTo({
    ...race,
    cx: wide ? w * 0.42 : w / 2,
    cy: wide ? race.cy : top + 22 + 15.1 * near,
    sy: near / METER,
    r: race.r * 1.18,
  });

  // The page, beside the words. A phone sees the part with the times and the race.
  const bar = 26;
  const crop = wide ? 0 : 520;
  const pw = wide
    ? Math.min(
        w - 178 - Math.min(w * 0.32, 460),
        (h * 0.8 - bar) * (SHOT.w / SHOT.h),
      )
    : w - 40;
  const scale = pw / (SHOT.w - crop);
  const ph = SHOT.h * scale + bar;
  const px = wide ? w - 84 - pw : (w - pw) / 2;
  const py = wide ? (h - ph) / 2 : top + 8;
  const onPage: Camera = {
    cx: px + (TRACK.middle - crop) * scale,
    cy: py + bar + LINE * scale,
    sx: scale,
    sy: scale,
    turn: 0,
    r: 5.2 * scale,
    top: 108,
    end: 664,
  };

  // Every season, one lane each
  const run = wide
    ? (w - 198) / (SPREAD + BEHIND)
    : (h - top - 100) / (SPREAD + BEHIND);
  const chartFoot = h - (wide ? 58 : 44);
  const history: Camera = wide
    ? { ...base, cx: w - 92, cy: (top + foot) / 2, sy: run / METER, r: 12 }
    : {
        ...base,
        cx: w / 2,
        cy: top + 46,
        sx: (w - 32) / TRACK.w,
        sy: run / METER,
        r: 6,
        top: LINE - (46 * METER) / run,
        end: LINE + (SPREAD + BEHIND) * METER,
      };
  const tall = (chartFoot - top - 48) / (SPREAD + BEHIND);
  const chart: Camera = {
    cx: wide ? w / 2 - 4 : w / 2,
    cy: top + 48,
    sx: (w - (wide ? 136 : 32)) / TRACK.w,
    sy: tall / METER,
    turn: 0,
    r: 12,
    top: LINE - (48 * METER) / tall,
    end: LINE + (SPREAD + BEHIND) * METER,
  };

  // The archive: the page in front, a sheet for every season behind it
  const fw = wide ? Math.min(w * 0.5, 720) : w - 40;
  const step = wide ? clamp(h * 0.034, 21, 30) : clamp(h * 0.024, 14, 19);
  const backs = 16;
  const slope = wide ? 0.983 : 0.99;
  const stack = (step * slope * (1 - slope ** backs)) / (1 - slope);
  const front: Rect = [
    wide ? w - 66 - fw : 20,
    wide ? Math.max(h * 0.09, 30) + stack : 290 + stack,
    fw,
    h,
  ];
  return {
    wide,
    race,
    close,
    onPage,
    history,
    chart,
    front,
    view: {
      page: [px, py, pw, ph] as Rect,
      scale,
      crop,
      bar,
      step,
      slope,
      font: wide ? clamp(step * 0.66, 14, 19) : 13,
      clock: (w * 0.44 - 190) / 3.75,
      clockY: Math.min(top - 34, h * 0.25),
    },
  };
};
/** Where a season's sheet is filed. The older it is, the farther back. */
export const sheetAt = (
  season: number,
  [x, y, w, h]: Rect,
  { step, slope }: { step: number; slope: number },
): Rect => {
  const depth = 13 - season;
  const s = slope ** depth;
  const up = (step * slope * (1 - s)) / (1 - slope);
  return [x + (w * (1 - s)) / 2, y - up, w * s, h];
};
