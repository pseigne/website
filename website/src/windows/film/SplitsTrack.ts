// A running track to the real measurements, and the camera that looks at it. Meters.
import { clamp, mix } from "./engine";

export const MILE = 1609.34;
export const GOAL = 240;
/** What a mile is over four laps of 400 m, or eight of 200 m. */
export const EXTRA = MILE - 1600;
export const LANE = 1.22;
/** Laps are measured 30 cm out from the inside edge. */
export const EDGE = -0.3;
/** What the clock says that far into the race. */
export const clockAt = (meters: number) => (meters / MILE) * GOAL;
/** The way the calculator writes a time. */
export const written = (seconds: number) => {
  const all = Math.round(seconds * 100);
  const left = all % 6000;
  return `${Math.floor(all / 6000)}:${left < 1000 ? 0 : ""}${(left / 100).toFixed(2)}`;
};

type Shape = { straight: number; radius: number };
const lengthOf = ({ straight, radius }: Shape) =>
  2 * (straight + Math.PI * radius);
export const OUTDOOR: Shape = { straight: 84.39, radius: 36.8 };
export const INDOOR: Shape = { straight: 45.02, radius: 17.5 };

/** The start line of a mile curves, so that every lane is as far from the first bend. */
export const startLine = (across: number) => {
  const r = OUTDOOR.radius;
  let [low, high] = [0, EXTRA + 1];
  for (let i = 0; i < 24; i++) {
    const back = (low + high) / 2;
    const far = Math.hypot(back, r + across);
    const turn = Math.acos(r / far) - Math.atan(back / (r + across));
    const path = Math.sqrt(far * far - r * r) - r * turn;
    if (path > EXTRA) high = back;
    else low = back;
  }
  return -low;
};

const N = 360;
/** One lap, from the finish line: a bend, the back straight, a bend, the home straight. */
export class Track {
  length = 0;
  private x = new Float64Array(N + 1);
  private y = new Float64Array(N + 1);
  private turn = new Float64Array(N + 1);
  private lean = new Float64Array(N + 1);
  private key = "";
  /** `curl` is 1 for the real track and 0 once it is pulled out straight. */
  set(shape: Shape, curl: number) {
    const key = `${shape.straight},${curl}`;
    if (key === this.key) return;
    this.key = key;
    this.length = lengthOf(shape);
    const bend = Math.PI * shape.radius;
    const step = this.length / N;
    const turned = (s: number) => {
      const half = s > bend + shape.straight ? 1 : 0;
      const into = clamp((s - half * (bend + shape.straight)) / bend);
      return (half + into) * Math.PI * curl;
    };
    for (let i = 0; i <= N; i++) {
      const s = i * step;
      this.turn[i] = turned(s);
      // A bend starts to lean a little before it, and is steepest in its middle.
      const middle = Math.abs((s % (bend + shape.straight)) - bend / 2);
      const next = Math.abs(
        (s % (bend + shape.straight)) - bend * 1.5 - shape.straight,
      );
      const t = clamp((bend / 2 + 4 - Math.min(middle, next)) / 20);
      this.lean[i] = t * t * (3 - 2 * t);
      if (!i) continue;
      const heading = turned(s - step / 2);
      this.x[i] = this.x[i - 1] + Math.cos(heading) * step;
      this.y[i] = this.y[i - 1] + Math.sin(heading) * step;
    }
  }
  /** A point `s` along the lap and `n` out from its line, written to `to` as x, y, lean. */
  at(s: number, n: number, to: Float64Array) {
    if (s < 0) {
      to[0] = s;
      to[1] = -n;
      to[2] = this.lean[0];
      return;
    }
    const along = Math.min(N, (s / this.length) * N);
    const i = Math.min(N - 1, Math.floor(along));
    const t = along - i;
    const turn = mix(this.turn[i], this.turn[i + 1], t);
    to[0] = mix(this.x[i], this.x[i + 1], t) + Math.sin(turn) * n;
    to[1] = mix(this.y[i], this.y[i + 1], t) - Math.cos(turn) * n;
    to[2] = mix(this.lean[i], this.lean[i + 1], t);
  }
  step = () => this.length / N;
}

export type Camera = {
  /** What it looks at, and where on the canvas that is. */
  x: number;
  y: number;
  cx: number;
  cy: number;
  /** Pixels to a meter there. */
  scale: number;
  /** How far away it is. Close makes the perspective strong. */
  far: number;
  /** Degrees. A pitch of 90 looks straight down. */
  pitch: number;
  yaw: number;
};
export const between = (a: Camera, b: Camera, t: number): Camera => {
  const scale = a.scale * (b.scale / a.scale) ** t;
  // The way over is spread to match the zoom, so it never outruns the picture.
  const zoomed = Math.abs(a.scale / b.scale - 1) > 0.01;
  const over = zoomed
    ? (1 / scale - 1 / a.scale) / (1 / b.scale - 1 / a.scale)
    : t;
  return {
    x: mix(a.x, b.x, over),
    y: mix(a.y, b.y, over),
    cx: mix(a.cx, b.cx, t),
    cy: mix(a.cy, b.cy, t),
    scale,
    far: a.far * (b.far / a.far) ** t,
    pitch: mix(a.pitch, b.pitch, t),
    yaw: mix(a.yaw, b.yaw, t),
  };
};

type Rect = { x: number; y: number; w: number; h: number };
export const rectBetween = (a: Rect, b: Rect, t: number): Rect => ({
  x: mix(a.x, b.x, t),
  y: mix(a.y, b.y, t),
  w: mix(a.w, b.w, t),
  h: mix(a.h, b.h, t),
});

/** Draws strips of a track on a canvas as a camera sees them. */
export class Painter {
  track = new Track();
  /** How steep the bends are, as height over width, and where they start to rise. */
  bank = 0;
  rise = 0;
  private g!: CanvasRenderingContext2D;
  private cam!: Camera;
  private sinP = 0;
  private cosP = 0;
  private sinY = 0;
  private cosY = 0;
  private spot = new Float64Array(3);
  /** Where the last point landed. */
  px = 0;
  py = 0;
  zoom = 0;
  pitch = 90;
  private near = new Float64Array(2 * (N + 4));
  look(g: CanvasRenderingContext2D, cam: Camera) {
    this.g = g;
    this.cam = cam;
    this.pitch = cam.pitch;
    const rad = Math.PI / 180;
    this.sinP = Math.sin(cam.pitch * rad);
    this.cosP = Math.cos(cam.pitch * rad);
    this.sinY = Math.sin(cam.yaw * rad);
    this.cosY = Math.cos(cam.yaw * rad);
  }
  /** False when the point is behind the camera. */
  project(x: number, y: number, z: number) {
    const { cam } = this;
    const dx = x - cam.x;
    const dy = y - cam.y;
    const across = dx * this.cosY + dy * this.sinY;
    const away = dy * this.cosY - dx * this.sinY;
    const depth = cam.far + away * this.cosP - z * this.sinP;
    if (depth < cam.far * 0.04) return false;
    this.zoom = (cam.scale * cam.far) / depth;
    this.px = cam.cx + across * this.zoom;
    this.py = cam.cy - (away * this.sinP + z * this.cosP) * this.zoom;
    return true;
  }
  /** The same, for a point on the track. */
  on(s: number, n: number, up = 0) {
    const { spot } = this;
    this.track.at(s, n, spot);
    const z = Math.max(0, n - this.rise) * this.bank * spot[2];
    return this.project(spot[0], spot[1], z + up);
  }
  /** Fits the whole lap in a box, seen from straight above. */
  fit(from: number, to: number, yaw: number, box: Rect): Camera {
    const rad = (yaw * Math.PI) / 180;
    const [sin, cos] = [Math.sin(rad), Math.cos(rad)];
    let [l, r, b, t] = [Infinity, -Infinity, Infinity, -Infinity];
    const { spot, track } = this;
    for (let i = 0; i <= N; i += 2)
      for (const n of [from, to]) {
        track.at((i / N) * track.length, n, spot);
        const x = spot[0] * cos + spot[1] * sin;
        const y = spot[1] * cos - spot[0] * sin;
        l = Math.min(l, x);
        r = Math.max(r, x);
        b = Math.min(b, y);
        t = Math.max(t, y);
      }
    const x = (l + r) / 2;
    const y = (b + t) / 2;
    return {
      x: x * cos - y * sin,
      y: x * sin + y * cos,
      cx: box.x + box.w / 2,
      cy: box.y + box.h / 2,
      scale: Math.min(box.w / (r - l), box.h / (t - b)),
      far: 260,
      pitch: 90,
      yaw,
    };
  }
  /** Paints between two distances out, from one point of the lap to another. */
  strip(from: number, to: number, s0: number, s1: number, color: string) {
    if (s1 - s0 < 0.01) return;
    this.edges(s0, s1, color, (s, side) => this.on(s, side ? to : from));
  }
  /** The side of the banked bends, from their outer edge down to the floor. */
  wall(n: number, color: string) {
    this.edges(0, this.track.length, color, (s, side) => {
      if (side) return this.on(s, n);
      this.track.at(s, n, this.spot);
      return this.project(this.spot[0], this.spot[1], 0);
    });
  }
  private edges(
    s0: number,
    s1: number,
    color: string,
    put: (s: number, side: 0 | 1) => boolean,
  ) {
    const { g, near } = this;
    const step = this.track.step();
    g.fillStyle = color;
    let count = 0;
    const flush = () => {
      if (count > 1) {
        for (let i = count - 1; i >= 0; i--)
          g.lineTo(near[2 * i], near[2 * i + 1]);
        g.closePath();
        g.fill();
      }
      count = 0;
    };
    for (
      let s = s0;
      ;
      s = Math.min(s1, (Math.floor(s / step + 1e-6) + 1) * step)
    ) {
      const seen = put(s, 0);
      const [x, y] = [this.px, this.py];
      if (seen && put(s, 1)) {
        if (!count) {
          g.beginPath();
          g.moveTo(this.px, this.py);
        } else g.lineTo(this.px, this.py);
        near[2 * count] = x;
        near[2 * count + 1] = y;
        count++;
      } else flush();
      if (s >= s1 - 1e-6) break;
    }
    flush();
  }
  /** Letters painted flat on the ground, each in its own perspective. */
  letters(
    words: string,
    x: number,
    y: number,
    turn: number,
    size: number,
    color: string,
  ) {
    const { g } = this;
    const [ux, uy] = [Math.cos(turn), Math.sin(turn)];
    g.font = "800 100px Gabarito, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = color;
    const unit = size / 100;
    let at = (-g.measureText(words).width * unit) / 2;
    for (const letter of words) {
      const wide = g.measureText(letter).width * unit;
      const [lx, ly] = [x + ux * (at + wide / 2), y + uy * (at + wide / 2)];
      at += wide;
      if (!this.project(lx, ly, 0)) continue;
      const [x0, y0] = [this.px, this.py];
      const e = size * 0.3;
      if (!this.project(lx + ux * e, ly + uy * e, 0)) continue;
      const [x1, y1] = [this.px, this.py];
      if (!this.project(lx + uy * e, ly - ux * e, 0)) continue;
      const k = unit / e;
      g.save();
      g.transform(
        (x1 - x0) * k,
        (y1 - y0) * k,
        (this.px - x0) * k,
        (this.py - y0) * k,
        x0,
        y0,
      );
      g.fillText(letter, 0, 0);
      g.restore();
    }
  }
}
