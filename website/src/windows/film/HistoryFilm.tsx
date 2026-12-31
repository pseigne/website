// One crowd, all the way through. A group stands apart, joins, is traced by its ancestry,
// spreads over Spain, is lined up by the court, and at the end stands together again.
import { useEffect, useRef, type RefObject } from "react";
import { clamp, mix, out, seg, useDraw, type Draw } from "./engine";
import {
  blend,
  css,
  drawPeople,
  hash,
  PAPER,
  RED,
  SHADES,
  stamp,
  WINE,
} from "./historyPeople";
import {
  ALL,
  BARCELONA,
  converted,
  placesOf,
  THOUSAND,
  VALENCIA,
  type Places,
} from "./historyPlaces";
import "./history.css";

type Pen = CanvasRenderingContext2D;
type Point = [number, number];
const YEARS = [
  ["1478", "The Pope lets them", "choose the judges"],
  ["1482", "He tries to take", "some control back"],
  ["1483", "He gives in, and they", "run it across Spain"],
];
const GENERATIONS = ["Parents", "Grandparents", "Great-grandparents"];
/** When each person starts to move, so a crowd never moves all at once. */
const LATE = Float32Array.from({ length: ALL }, (_, i) => hash(i, 30));

const type = (g: Pen, size: number, weight = 650, family = "Gabarito") =>
  (g.font = `${weight} ${size}px ${family}, sans-serif`);

/** Wax, pressed with rings and nothing else. */
const drawSeal = (g: Pen, x: number, y: number, r: number, turn: number) => {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  const blob = (size: number) => {
    g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const wave = 1 + 0.035 * Math.sin(a * 3 + 1) + 0.03 * Math.sin(a * 7);
      g.lineTo(Math.cos(a) * size * wave, Math.sin(a) * size * wave);
    }
    g.closePath();
  };
  g.shadowColor = "#0008";
  g.shadowBlur = r * 0.5;
  g.shadowOffsetY = r * 0.25;
  g.fillStyle = css(blend(RED, [120, 10, 10], 0.25));
  blob(r);
  g.fill();
  g.shadowColor = "transparent";
  const ring = (size: number, width: number, color: string) => {
    g.beginPath();
    g.arc(0, 0, size, 0, 7);
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke();
  };
  const deep = css(blend(RED, [70, 0, 10], 0.6));
  const light = css(blend(RED, [255, 220, 200], 0.35));
  ring(r * 0.77, r * 0.05, deep);
  ring(r * 0.72, r * 0.03, light);
  ring(r * 0.34, r * 0.05, deep);
  ring(r * 0.3, r * 0.03, light);
  g.lineWidth = r * 0.035;
  g.strokeStyle = deep;
  g.beginPath();
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    g.moveTo(Math.cos(a) * r * 0.44, Math.sin(a) * r * 0.44);
    g.lineTo(Math.cos(a) * r * 0.64, Math.sin(a) * r * 0.64);
  }
  g.stroke();
  g.restore();
};

/** Words on a patch of the window's color, for where they sit on something. */
const plate = (g: Pen, words: string, x: number, y: number, size: number) => {
  type(g, size, 700);
  const wide = g.measureText(words).width;
  g.fillStyle = css(WINE, 0.92);
  g.beginPath();
  g.roundRect(x - 8, y - size, wide + 16, size * 1.42, 6);
  g.fill();
  g.fillStyle = css(PAPER);
  g.fillText(words, x, y);
};

const drawMap = (g: Pen, { map }: Places, w: number, shown: number) => {
  g.globalAlpha = shown;
  g.fillStyle = css(blend(WINE, PAPER, 0.09));
  g.fill(map.land);
  g.lineWidth = 1.2;
  g.strokeStyle = css(blend(WINE, PAPER, 0.42));
  g.stroke(map.land);
  g.fillStyle = css(blend(WINE, [0, 0, 0], 0.28));
  g.fill(map.spain);
  // The words keep a plain background.
  const fade = g.createLinearGradient(0, map.top * 0.9, 0, map.top + 24);
  fade.addColorStop(0, css(WINE));
  fade.addColorStop(1, css(WINE, 0));
  g.fillStyle = fade;
  g.fillRect(0, 0, w, map.top + 24);
  g.globalAlpha = 1;
};
/** The line between Rome and the Crown, with the seal hanging on it. */
const drawAuthority = (
  g: Pen,
  { map }: Places,
  w: number,
  h: number,
  p: number,
  stop: number,
  shown: number,
) => {
  const wide = w > 820;
  const { crown, rome, note, cities, k } = map;
  const text = clamp(shown * 2 - 1);
  g.globalAlpha = shown;
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  // 0 at Rome, 1 with the Crown
  const held =
    seg(p, 2.62, 2.98) -
    0.62 * seg(stop, 0.1, 0.95) +
    0.62 * seg(stop, 1.05, 1.6);
  const spread = seg(stop, 1.5, 2);
  // The cord keeps its length, so the seal hangs on an ellipse between its two ends.
  const c = (rome[0] - crown[0]) / 2;
  const a = c * 1.022;
  const b = Math.sqrt(a * a - c * c);
  const along = mix(c * 0.985, -c * 0.985, held);
  const seal: Point = [
    (rome[0] + crown[0]) / 2 + along,
    mix(rome[1], crown[1], held) +
      b * Math.sqrt(Math.max(0, 1 - (along / a) ** 2)),
  ];
  // Out to the cities of both kingdoms
  if (spread > 0) {
    g.lineCap = "round";
    for (const [width, color] of [
      [wide ? 7 : 4, css(blend(WINE, [0, 0, 0], 0.3))],
      [wide ? 3 : 2, css(RED)],
    ] as const) {
      g.lineWidth = width;
      g.strokeStyle = color;
      for (const { x, y } of cities) {
        const far = Math.hypot(x - seal[0], y - seal[1]) * 1.3;
        g.setLineDash([far * spread, far * 2]);
        g.beginPath();
        g.moveTo(...seal);
        g.quadraticCurveTo(mix(seal[0], x, 0.3), mix(seal[1], y, 0.75), x, y);
        g.stroke();
      }
    }
    g.setLineDash([]);
  }
  g.lineWidth = wide ? 3 : 2;
  g.strokeStyle = css(PAPER, 1 - spread * 0.65);
  g.beginPath();
  g.moveTo(...rome);
  g.lineTo(...seal);
  g.stroke();
  g.strokeStyle = css(PAPER);
  g.beginPath();
  g.moveTo(...seal);
  g.lineTo(...crown);
  g.stroke();
  for (const [x, y] of [crown, rome]) {
    g.fillStyle = css(WINE);
    g.strokeStyle = css(PAPER);
    g.lineWidth = wide ? 3 : 2;
    g.beginPath();
    g.arc(x, y, wide ? 8 : 5, 0, 7);
    g.fill();
    g.stroke();
  }
  const r = wide ? Math.min(36, k * 0.62) : 14;
  drawSeal(g, seal[0], seal[1] + r * 0.5, r, (along / c) * 0.5);

  for (const { name, x, y, side, drop } of cities) {
    g.fillStyle = css(blend(PAPER, RED, spread));
    g.beginPath();
    g.arc(x, y, wide ? 5 : 3, 0, 7);
    g.fill();
    type(g, wide ? 16 : 12, 700);
    g.fillStyle = css(PAPER);
    g.textAlign = side > 0 ? "left" : "right";
    g.fillText(name, x + side * (wide ? 10 : 7), y + drop + (wide ? 6 : 4));
  }

  g.globalAlpha = text;
  g.textAlign = "center";
  type(g, wide ? 20 : 14, 750);
  g.fillStyle = css(PAPER);
  g.fillText("Rome", rome[0], rome[1] - (wide ? 20 : 13));
  g.textAlign = "left";
  const name = wide ? "Ferdinand and Isabella" : "King and queen";
  const long = g.measureText(name).width;
  plate(
    g,
    name,
    crown[0] - long / 2,
    crown[1] - (wide ? 24 : 14),
    wide ? 18 : 13,
  );
  const big = wide ? Math.min(76, k * 1.35) : 44;
  YEARS.forEach(([year, one, two], i) => {
    const on = clamp(1 - Math.abs(stop - i) * 3) * text;
    if (!on) return;
    g.globalAlpha = on;
    // With no room under Spain, the year goes in the sea beside it.
    const tight = !wide && h - note[1] < 100 && note[1] - rome[1] < 130;
    const [x, y] = tight ? [w * 0.56, note[1] + 14] : note;
    if (wide) {
      // Softens the coast behind the words.
      g.fillStyle = g.shadowColor = css(WINE);
      g.shadowBlur = 40 * Math.min(2, devicePixelRatio);
      g.fillRect(x + 4, y - big * 0.5, 190, big * 0.5 + 54);
      g.shadowBlur = 0;
    }
    g.fillStyle = css(PAPER);
    type(g, tight ? 30 : big, 800, "Archivo");
    g.fillText(year, x, y);
    type(g, wide ? 21 : tight ? 14 : 16, 600);
    const split = wide || tight;
    g.fillText(split ? one : `${one} ${two}`, x + 2, y + (wide ? 30 : 22));
    if (split) g.fillText(two, x + 2, y + (wide ? 56 : 40));
  });
  g.globalAlpha = text * 0.85;
  type(g, wide ? 15 : 12, 550);
  g.fillStyle = css(PAPER);
  g.fillText("With today’s borders", wide ? 64 : 20, h - (wide ? 24 : 18));
  g.globalAlpha = 1;
};

export default function HistoryFilm({
  draws,
}: {
  draws: RefObject<Set<Draw>>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stamps = useRef<Awaited<ReturnType<typeof drawPeople>>>([]);
  const places = useRef<Places | null>(null);
  const now = useRef({
    x: new Float32Array(ALL),
    y: new Float32Array(ALL),
    order: Array.from({ length: ALL }, (_, i) => i),
  });
  const still = useRef<HTMLElement>(null);
  useEffect(() => {
    const again = () => {
      places.current = null;
      canvas.current?.dispatchEvent(new Event("film-wake", { bubbles: true }));
    };
    let gone = false;
    void drawPeople().then((made) => {
      if (gone) return;
      stamps.current = made;
      again();
    });
    // The words get their real height once their font is in.
    void document.fonts.ready.then(again);
    return () => {
      gone = true;
      for (const { cut } of stamps.current) for (const one of cut) one.close();
      stamps.current = [];
    };
  }, []);

  useDraw(draws, ({ p, stop, w, h, open, hero }) => {
    const element = canvas.current!;
    // The summary has the sketch to itself, and the crowd comes in once it's gone.
    const sketch = still.current!;
    const seen = seg(hero, 0.35, 0.9) * out(open, 0, 0.8);
    sketch.style.opacity = String(seen);
    sketch.style.visibility = seen ? "visible" : "hidden";
    sketch.style.transform = `scale(${1 + (1 - hero) * 0.05})`;
    const come = 1 - hero;
    if (!w || !stamps.current.length) return;
    const dpr = Math.min(2, devicePixelRatio);
    const [cw, ch] = [Math.round(w * dpr), Math.round(h * dpr)];
    if (element.width !== cw || element.height !== ch || !places.current) {
      element.width = cw;
      element.height = ch;
      const stage = element.closest(".f-stage")!;
      const words = stage.querySelectorAll<HTMLElement>(".f-words section");
      places.current = placesOf(
        w,
        h,
        [...words].map((section) => section.offsetTop + section.offsetHeight),
      );
    }
    const at = places.current;
    const g = element.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const wide = w > 820;
    const marked = stop(2);
    const sorted = stop(4);
    const left = stop(5);

    // Which two places everyone is between
    const q = p + sorted + left;
    const from = Math.min(at.poses.length - 1, Math.floor(q));
    const part = q - from;
    const A = at.poses[from];
    const B = at.poses[Math.min(at.poses.length - 1, from + 1)];
    const leaving = from === 6;

    const map = seg(p, 2.2, 2.65) * (1 - seg(p, 3.08, 3.45));
    if (map > 0) drawMap(g, at, w, map);

    // Lines of ancestry, down through the generations
    const { roots } = at;
    const deep = seg(p, 1.5, 1.98) * (1 - seg(p, 2.04, 2.4));
    const reach = mix(roots.end - 60, h + 40, deep);
    const climb = mix(
      mix(h + 40, roots.levels[1] - roots.tall * 1.6, seg(p, 1.8, 2)),
      roots.levels[0] - (roots.levels[0] - roots.end) - 80,
      seg(marked, 0.05, 0.85),
    );
    if (deep > 0) {
      const lines = (
        path: Path2D,
        y0: number,
        y1: number,
        color: string,
        width: number,
      ) => {
        if (y1 <= y0) return;
        g.save();
        g.beginPath();
        g.rect(0, y0, w, y1 - y0);
        g.clip();
        g.strokeStyle = color;
        g.lineWidth = width;
        g.stroke(path);
        g.restore();
      };
      lines(roots.plain, 0, reach, css(PAPER, 0.3), 1);
      lines(roots.red, 0, Math.min(reach, climb), css(PAPER, 0.3), 1);
      lines(roots.red, climb, reach, css(RED, 0.8), wide ? 1.4 : 1);
      for (const { x, y, tall, shade, red, look } of roots.ancestors) {
        // Nobody stands where a name goes.
        const level = roots.levels.findIndex(
          (l) => Math.abs(l - y) < roots.tall,
        );
        const start = wide ? 64 : 20;
        if (
          x > start - 14 &&
          x < start + GENERATIONS[level].length * (wide ? 9 : 7) + 14
        )
          continue;
        const a = clamp((reach - y + 20) / 40);
        if (!a) continue;
        g.globalAlpha = a;
        const lit = red && climb < y;
        stamp(
          g,
          stamps.current,
          dpr,
          look,
          Math.round(lit ? 0 : red ? 3 : shade),
          lit,
          x,
          y,
          tall,
        );
      }
      g.globalAlpha = 1;
    }

    // Everyone, from the back to the front
    const { x: xs, y: ys, order } = now.current;
    const spread = leaving ? 0.55 : 0.34;
    const share = (i: number) => {
      const late = leaving ? clamp((w - A.x[i]) / (w * 0.12)) : LATE[i];
      return seg(part, late * spread, late * spread + 1 - spread);
    };
    for (let i = 0; i < ALL; i++) {
      const t = share(i);
      xs[i] = mix(A.x[i], B.x[i], t);
      ys[i] = mix(A.y[i], B.y[i], t);
    }
    // Almost in order already, so this takes hardly any steps.
    for (let k = 1; k < ALL; k++) {
      const who = order[k];
      let j = k - 1;
      while (j >= 0 && ys[order[j]] > ys[who]) order[j + 1] = order[j--];
      order[j + 1] = who;
    }
    const { slot } = at.ranks;
    const washed = 1 - seg(p, 5.05, 5.7);
    // Red goes over the ranks from left to right.
    const sweep = seg(p, 3.45, 3.98) * 1.1;
    const undo = seg(p, 4.05, 4.5);
    for (const i of order) {
      const t = share(i);
      let red = 0;
      if (converted(i)) {
        const y = roots.people.y[i];
        red = p < 2 ? 0 : p > 2 ? 1 : clamp((y - climb) / 30 + 0.5);
        red *= clamp(washed * 1.5 - LATE[i] * 0.5);
      } else if (i < THOUSAND && p > 3) {
        const k = slot[i];
        const reached = clamp((sweep - (k / THOUSAND) * 1) * 12);
        const inValencia = k < VALENCIA ? 1 : 1 - seg(sorted, 0.1, 0.6);
        red = k < BARCELONA ? reached * inValencia * (1 - undo) : 0;
      }
      const tall = mix(A.tall[i], B.tall[i], t);
      const shade = Math.round(mix(A.shade[i], B.shade[i], t));
      let alpha = seg(come, 0.45 + LATE[i] * 0.3, 0.7 + LATE[i] * 0.3);
      if (i >= THOUSAND)
        alpha *=
          p > 3 && p <= 4
            ? 1 - seg(p, 3.05, 3.4)
            : p > 4 && p < 5
              ? seg(p, 4.6, 4.95)
              : 1;
      if (i >= THOUSAND && p === 4) alpha = 0;
      if (alpha <= 0.01) continue;
      // Once some are marked, the rest step back.
      const dim = converted(i)
        ? 0
        : 2.2 * marked * (p < 3 ? 1 : 1 - seg(p, 3, 3.4));
      if (red < 1) {
        g.globalAlpha = alpha;
        stamp(
          g,
          stamps.current,
          dpr,
          i,
          Math.min(SHADES - 1, Math.round(shade + dim)),
          false,
          xs[i],
          ys[i],
          tall,
        );
      }
      if (red > 0) {
        g.globalAlpha = alpha * red;
        stamp(g, stamps.current, dpr, i, shade, true, xs[i], ys[i], tall);
      }
    }
    g.globalAlpha = 1;

    if (map > 0) drawAuthority(g, at, w, h, p, stop(3), map);

    // Names of the generations
    const names = clamp(deep * 3 - 2);
    if (names > 0) {
      g.textAlign = "left";
      g.textBaseline = "alphabetic";
      g.globalAlpha = names;
      GENERATIONS.forEach((name, i) => {
        if (roots.levels[i] > h - 40) return;
        plate(
          g,
          name,
          wide ? 64 : 20,
          roots.levels[i] - roots.tall * 0.3,
          wide ? 18 : 14,
        );
      });
      g.globalAlpha = 1;
    }

    // The two records
    const counted = seg(p, 3.8, 4) * (1 - seg(p, 4.02, 4.15));
    if (counted > 0) {
      const { left: x0, right: x1, head } = at.ranks;
      const records: [string, string, number][] = [
        ["99.3%", "Barcelona, 1488 to 1505", BARCELONA],
        ["91.6%", "Valencia, 1484 to 1530", VALENCIA],
      ];
      records.forEach(([percent, where, reds], i) => {
        const on = counted * clamp(1 - Math.abs(sorted - i) * 2.5);
        if (!on) return;
        g.globalAlpha = on;
        g.textBaseline = "alphabetic";
        g.textAlign = "left";
        const base = head + (wide ? 50 : 34);
        g.fillStyle = css(RED);
        type(g, wide ? 62 : 36, 800, "Archivo");
        g.fillText(percent, x0, base);
        const after = x0 + g.measureText(percent).width + (wide ? 18 : 12);
        g.fillStyle = css(PAPER);
        type(g, wide ? 20 : 14, 750);
        g.fillText(where, after, base - (wide ? 25 : 17));
        type(g, wide ? 20 : 14, 550);
        g.fillText(`${reds} of every 1,000 accused`, after, base);
        g.textAlign = "right";
        type(g, wide ? 20 : 14, 750);
        g.fillText(
          wide ? `${THOUSAND - reds} others` : String(THOUSAND - reds),
          x1,
          base,
        );
      });
      g.globalAlpha = 1;
    }
  });
  return (
    <>
      <canvas
        ref={canvas}
        className="f-canvas"
        role="img"
        aria-label="A crowd of a thousand people. A group standing apart mixes in with the rest, and lines of ancestry then mark those same people in red. The crowd spreads over a map of Spain while a seal on a line moves from Rome to the king and queen in 1478, is pulled back in 1482 and returns in 1483. Then a thousand accused stand in ranks: 993 are conversos in Barcelona and 916 in Valencia. In 1492 the group that didn’t convert leaves. At the end everyone stands together in one color."
      />
      <figure ref={still} className="h-still">
        <img
          src="/projects/history/monty-python.webp"
          alt="The three cardinals in red from Monty Python’s Spanish Inquisition sketch."
        />
        <figcaption>Monty Python’s Flying Circus, BBC, 1970</figcaption>
      </figure>
    </>
  );
}
