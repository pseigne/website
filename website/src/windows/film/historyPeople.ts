// The people, drawn once like small woodcuts and then stamped by the thousand.
import { mix } from "./engine";

export type Rgb = [number, number, number];
export const WINE: Rgb = [59, 20, 32];
export const PAPER: Rgb = [240, 225, 200];
export const RED: Rgb = [240, 84, 58];
export const css = (c: Rgb, alpha = 1) =>
  `rgba(${c.map(Math.round).join(",")},${alpha})`;
export const blend = (a: Rgb, b: Rgb, t: number): Rgb => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
];
/** The same scattered numbers every time. */
export const hash = (i: number, salt = 0) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const LOOKS = 24;
/** From near and bright to far and dim. */
export const SHADES = 7;
/** Figure heights the stamps are drawn at. */
const SIZES = [200, 100, 50, 25];
const WIDE = 0.54;
const ROOM = 1.06;

type Pen = CanvasRenderingContext2D;
type Point = [number, number];
/** A smooth closed shape through its corners. */
const shape = (g: Pen, points: Point[]) => {
  g.beginPath();
  points.forEach(([x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    if (i) g.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
    else g.moveTo((x + nx) / 2, (y + ny) / 2);
  });
  const [x, y] = points[0];
  const [nx, ny] = points[1];
  g.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
  g.closePath();
};
/** One person, one unit tall, standing on y = 1. */
const person = (g: Pen, look: number, fill: string, dark: string) => {
  const r = (salt: number) => hash(look + 1, salt);
  const side = r(1) < 0.5 ? -1 : 1;
  const kind = look % 6;
  const broad = mix(0.88, 1.16, r(2));
  const lean = (r(3) - 0.5) * 0.035;
  const lines: Point[][] = [];
  const both = (thin: number, edge = 0.045) => {
    // A dark edge first, so that people in front stand out from those behind.
    g.lineWidth = edge;
    g.strokeStyle = dark;
    g.stroke();
    g.fillStyle = fill;
    g.fill();
    g.lineWidth = thin;
  };
  const x = (v: number) => v * broad * side;
  g.lineJoin = g.lineCap = "round";
  // Their shadow on the ground
  g.fillStyle = "#0004";
  g.beginPath();
  g.ellipse(0.03, 0.985, 0.2, 0.02, 0, 0, 7);
  g.fill();

  if (kind === 3 || kind === 5) {
    // A short coat over hose
    for (const [top, foot] of [
      [-0.045, -0.06],
      [0.045, 0.075],
    ]) {
      g.beginPath();
      g.moveTo(x(top - 0.036), 0.55);
      g.lineTo(x(top + 0.036), 0.55);
      g.lineTo(x(foot + 0.022), 0.95);
      g.lineTo(x(foot + 0.06), 0.985);
      g.lineTo(x(foot - 0.024), 0.985);
      g.closePath();
      both(0.012);
    }
    shape(g, [
      [x(-0.03), 0.135],
      [x(0.04), 0.135],
      [x(0.12), 0.17],
      [x(0.145), 0.36],
      [x(0.1), 0.42],
      [x(0.135), 0.64],
      [x(0), 0.665],
      [x(-0.14), 0.64],
      [x(-0.09), 0.42],
      [x(-0.15), 0.34],
      [x(-0.115), 0.17],
    ]);
    both(0.012);
    lines.push(
      [
        [-0.09, 0.4],
        [0, 0.425],
        [0.1, 0.4],
      ],
      [
        [-0.04, 0.44],
        [-0.055, 0.63],
      ],
      [
        [0.035, 0.44],
        [0.05, 0.63],
      ],
      [
        [0.075, 0.22],
        [0.09, 0.32],
        [0.03, 0.37],
      ],
    );
  } else if (kind === 1 || kind === 4) {
    // A long dress
    shape(g, [
      [x(-0.03), 0.13],
      [x(0.03), 0.13],
      [x(0.105), 0.19],
      [x(0.105), 0.36],
      [x(0.12), 0.55],
      [x(0.2), 0.99],
      [x(0.02), 0.985],
      [x(-0.19), 0.99],
      [x(-0.115), 0.55],
      [x(-0.1), 0.36],
      [x(-0.11), 0.19],
    ]);
    both(0.012);
    lines.push(
      [
        [-0.03, 0.43],
        [-0.06, 0.7],
        [-0.1, 0.94],
      ],
      [
        [0.01, 0.44],
        [0.02, 0.7],
        [0, 0.95],
      ],
      [
        [0.05, 0.43],
        [0.08, 0.7],
        [0.11, 0.94],
      ],
      [
        [-0.085, 0.3],
        [-0.02, 0.385],
        [0.06, 0.36],
        [0.085, 0.27],
      ],
    );
  } else if (kind === 2) {
    // A cloak, held closed
    shape(g, [
      [x(-0.02), 0.11],
      [x(0.05), 0.13],
      [x(0.14), 0.21],
      [x(0.155), 0.5],
      [x(0.17), 0.94],
      [x(0.02), 0.985],
      [x(-0.15), 0.95],
      [x(-0.15), 0.5],
      [x(-0.13), 0.2],
    ]);
    both(0.012);
    lines.push(
      [
        [0.02, 0.17],
        [0.045, 0.45],
        [0.02, 0.95],
      ],
      [
        [-0.05, 0.3],
        [-0.07, 0.6],
        [-0.06, 0.92],
      ],
      [
        [-0.1, 0.4],
        [-0.11, 0.9],
      ],
      [
        [0.09, 0.32],
        [0.105, 0.62],
        [0.1, 0.92],
      ],
    );
  } else {
    // A long gown with wide sleeves
    shape(g, [
      [x(-0.03), 0.13],
      [x(0.04), 0.13],
      [x(0.12), 0.18],
      [x(0.165), 0.47],
      [x(0.115), 0.52],
      [x(0.14), 0.975],
      [x(0), 0.985],
      [x(-0.14), 0.975],
      [x(-0.11), 0.52],
      [x(-0.16), 0.46],
      [x(-0.12), 0.18],
    ]);
    both(0.012);
    lines.push(
      [
        [-0.075, 0.25],
        [-0.08, 0.46],
        [-0.12, 0.5],
      ],
      [
        [0.075, 0.25],
        [0.08, 0.46],
        [0.12, 0.5],
      ],
      [
        [-0.01, 0.18],
        [0, 0.6],
        [-0.01, 0.95],
      ],
      [
        [0.055, 0.55],
        [0.075, 0.93],
      ],
      [
        [-0.055, 0.55],
        [-0.075, 0.93],
      ],
    );
  }

  // Head, then what is worn on it
  const hx = lean + 0.008 * side;
  g.beginPath();
  g.ellipse(hx, 0.081, 0.051, 0.06, 0, 0, 7);
  both(0.012);
  const worn = Math.floor(r(5) * 3);
  if (kind === 1 || kind === 2 || (kind === 4 && worn)) {
    // A veil or a hood, open around the face
    shape(g, [
      [hx, 0.004],
      [hx + 0.074, 0.018],
      [hx + 0.074, 0.12],
      [hx + 0.1, 0.23 + r(6) * 0.05],
      [hx + 0.04, 0.235],
      [hx, 0.2],
      [hx - 0.04, 0.235],
      [hx - 0.1, 0.23 + r(7) * 0.05],
      [hx - 0.074, 0.12],
      [hx - 0.074, 0.018],
    ]);
    both(0.012, 0.024);
    g.beginPath();
    g.ellipse(hx + 0.004 * side, 0.09, 0.037, 0.045, 0, 0, 7);
    g.strokeStyle = dark;
    g.lineWidth = 0.011;
    g.stroke();
  } else if (worn < 2) {
    // A cap, or a brim
    g.beginPath();
    g.ellipse(hx, 0.05, worn ? 0.066 : 0.05, 0.042, 0, Math.PI, 0);
    g.quadraticCurveTo(
      hx,
      worn ? 0.066 : 0.058,
      hx - (worn ? 0.066 : 0.05),
      0.05,
    );
    g.closePath();
    both(0.012, 0.012);
  }
  g.strokeStyle = dark;
  g.lineWidth = 0.013;
  for (const line of lines) {
    g.beginPath();
    line.forEach(([lx, ly], i) =>
      i ? g.lineTo(x(lx), ly) : g.moveTo(x(lx), ly),
    );
    g.stroke();
  }
};

type Stamps = { size: number; cut: ImageBitmap[] }[];
/** Every look in every shade: paper colored in the first rows, red below. */
export const drawPeople = (): Promise<Stamps> =>
  Promise.all(
    SIZES.map(async (size) => {
      const sheet = document.createElement("canvas");
      const cw = Math.ceil(size * WIDE);
      const ch = Math.ceil(size * ROOM);
      sheet.width = cw * LOOKS;
      sheet.height = ch * SHADES * 2;
      const g = sheet.getContext("2d")!;
      const cut: Promise<ImageBitmap>[] = [];
      for (let row = 0; row < SHADES * 2; row++)
        for (let look = 0; look < LOOKS; look++) {
          const far = (row % SHADES) / (SHADES - 1);
          const tone = blend(
            row < SHADES ? PAPER : RED,
            WINE,
            far * 0.62 + hash(look, 9) * 0.1,
          );
          g.setTransform(size, 0, 0, size, (look + 0.5) * cw, row * ch + 1);
          person(g, look, css(tone), css(blend(WINE, [0, 0, 0], 0.25)));
        }
      // Cut apart, because browsers slow down when a big image is used very often.
      for (let row = 0; row < SHADES * 2; row++)
        for (let look = 0; look < LOOKS; look++)
          cut.push(createImageBitmap(sheet, look * cw, row * ch, cw, ch));
      return { size, cut: await Promise.all(cut) };
    }),
  );
/** Stamps someone with their feet at x, y. `tall` and `dpr` pick the sharpest drawing. */
export const stamp = (
  g: Pen,
  stamps: Stamps,
  dpr: number,
  look: number,
  shade: number,
  red: boolean,
  x: number,
  y: number,
  tall: number,
) => {
  let at = stamps.length - 1;
  while (at && stamps[at].size < tall * dpr * 0.95) at--;
  const { size, cut } = stamps[at];
  const image = cut[(shade + (red ? SHADES : 0)) * LOOKS + (look % LOOKS)];
  const k = tall / size;
  const wide = image.width * k;
  g.drawImage(image, x - wide / 2, y - tall, wide, image.height * k);
};
