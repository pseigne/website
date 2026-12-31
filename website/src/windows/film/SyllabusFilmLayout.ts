// Where every word of the syllabus is at each step: on the paper, as markdown, in the
// list of fields, on the app's pages, in the week and on the grading scale.
import shots from "../../data/syllabusShots.json";
import {
  EARNED,
  FIELDS,
  SCALE,
  SO_FAR,
  WEIGHTS,
  read,
  type Para,
  type Word,
} from "./SyllabusFilmText";

export const PAPER_FONT = '"Times New Roman", Tinos, "Liberation Serif", serif';
export const TEXT_FONT = "Gabarito, sans-serif";
/** Words are always drawn at this size and scaled, so they can grow smoothly. */
export const EM = 32;
export const BAR = 30;
/** Text by its baseline, and the highlighter box behind it. */
export type Spot = {
  x: number;
  y: number;
  sx: number;
  sy: number;
  bx: number;
  by: number;
  bw: number;
  bh: number;
  r: number;
  /** Text and box, 0 or 1. */
  text: number;
  box: number;
};
/** The steps, in order. */
export const [ONPAPER, PLAIN, LISTED, OVERVIEW, CALENDAR, WEEK, GRADING, SCORE] = [0, 1, 2, 3, 4, 5, 6, 7]; // prettier-ignore
export type Item = Word & {
  /** One for each step the word is still around for. */
  spots: Spot[];
  /** 0 to 1, how far down the page it is. */
  down: number;
  order: number;
  bold: boolean;
  tint: number;
};
type Shot = { w: number; h: number; words: Record<string, number[][]> };
export type Layout = ReturnType<typeof layoutOf>;

const spot = (x: number, y: number, size: number, width: number): Spot => ({
  x,
  y,
  sx: size / EM,
  sy: size / EM,
  bx: x - size * 0.16,
  by: y - size * 0.93,
  bw: width + size * 0.22,
  bh: size * 1.26,
  r: size * 0.12,
  text: 1,
  box: 1,
});

export const layoutOf = (g: CanvasRenderingContext2D, w: number, h: number) => {
  const wide = w > 820;
  const shot: Shot = wide ? shots.wide : shots.phone;
  const paras: Para[] = read(wide);
  const items: Item[] = [];
  const byPara = paras.map(({ kind, words }) =>
    words.map((word) => {
      const item: Item = {
        ...word,
        spots: [],
        down: 0,
        order: 0,
        bold: kind === "title" || kind === "h",
        tint: 0,
      };
      items.push(item);
      return item;
    }),
  );
  const phrases = new Map<string, Item[]>();
  for (const item of items)
    if (item.key)
      phrases.set(item.key, [...(phrases.get(item.key) ?? []), item]);
  const widths = new Map<string, number>();
  const widthOf = (text: string, font: string) => {
    const id = font + text;
    let width = widths.get(id);
    if (width === undefined) {
      g.font = font;
      width = g.measureText(text).width / EM;
      widths.set(id, width);
    }
    return width;
  };
  const paperFont = (bold: boolean) =>
    `${bold ? 700 : 400} ${EM}px ${PAPER_FONT}`;
  const textFont = `600 ${EM}px ${TEXT_FONT}`;

  /** Sets words in lines. Returns the baseline of the last one. */
  const flow = (
    words: Item[],
    step: number,
    [x0, y0, width]: [number, number, number],
    size: number,
    leading: number,
    font: string,
    center = false,
  ) => {
    let x = x0;
    let y = y0;
    const gap = size * 0.26;
    let line: Item[] = [];
    const end = () => {
      const last = line.at(-1);
      if (center && last) {
        const used = last.spots[step].x + widthOf(last.text, font) * size - x0;
        for (const { spots } of line) {
          spots[step].x += (width - used) / 2;
          spots[step].bx += (width - used) / 2;
        }
      }
      line = [];
    };
    for (const word of words) {
      const wide = widthOf(word.text, font) * size;
      if (step === ONPAPER && word.mark) {
        word.spots[step] = { ...spot(x, y, size, wide), text: 0 };
        continue;
      }
      if (x > x0 && !word.glue) x += gap;
      if (x + wide > x0 + width && !word.glue && x > x0) {
        end();
        x = x0;
        y += leading;
      }
      const put = (word.spots[step] = spot(x, y, size, wide));
      const before = line.at(-1);
      // One long mark over the words of a phrase, not one for each.
      if (before?.key && before.key === word.key) {
        const box = before.spots[step];
        box.bw = put.bx + 2 - box.bx;
      }
      line.push(word);
      x += wide;
    }
    end();
    return y;
  };

  // The paper, in its own units
  const paperW = wide ? 760 : 380;
  const margin = wide ? 60 : 24;
  const inner = paperW - margin * 2;
  let y = wide ? 76 : 44;
  paras.forEach(({ kind }, i) => {
    const words = byPara[i];
    const font = paperFont(kind === "title" || kind === "h");
    if (kind === "title") {
      y = flow(words, ONPAPER, [margin, y, inner], wide ? 31 : 23, 28, font, true); // prettier-ignore
      y += wide ? 28 : 23;
    } else if (kind === "sub") {
      y = flow(words, ONPAPER, [margin, y, inner], wide ? 17 : 14.5, 20, font, true); // prettier-ignore
    } else if (kind === "h") {
      y += wide ? 36 : 31;
      if (paras[i - 1].kind === "li") y -= 24;
      y = flow(words, ONPAPER, [margin, y, inner], wide ? 20 : 17, 22, font);
      y += wide ? 24 : 21;
    } else if (kind === "row") {
      const columns = [0, 92, 440];
      for (const c of [0, 1, 2])
        flow(words.filter((word) => word.cell === c), ONPAPER, [margin + columns[c], y, 400], 16, 22, font); // prettier-ignore
      y += 25;
    } else {
      const indent = kind === "li" ? 18 : 0;
      y = flow(words, ONPAPER, [margin + indent, y, inner - indent], wide ? 16.5 : 14.5, wide ? 23 : 20, font); // prettier-ignore
      if (kind === "li") y += 24;
    }
  });
  const paper = { w: paperW, h: y + (wide ? 34 : 36) };
  for (const item of items) item.down = item.spots[ONPAPER].y / paper.h;

  // Beside the words, or under them on a phone
  const words = wide ? 64 + Math.min(w * 0.37, 520) + 36 : 16;
  const right = wide ? w - 62 : w - 16;
  const top = wide ? 0 : h < 620 ? 238 : 286;
  const area = { x: words, y: top, w: right - words, h: h - top };

  // Markdown: one size, one column. The size is the biggest that keeps every phrase in
  // the window. What comes after them runs out of it.
  for (let size = wide ? 17 : 13; ; size -= 0.5) {
    let at = area.y + (wide ? 46 : 22);
    let used = 0;
    byPara.forEach((line, i) => {
      const next = paras[i + 1]?.kind;
      const close = paras[i].kind === next && (next === "row" || next === "li");
      at = flow(line, PLAIN, [area.x, at, area.w], size, size * 1.42, textFont);
      if (line.some(({ key }) => key)) used = at;
      at += size * (close || paras[i].kind === "h" ? 1.42 : 1.95);
    });
    if (used < h - (wide ? 110 : 40) || size <= (wide ? 13 : 11.5)) break;
  }

  // The list of fields
  const label = wide ? 128 : 78;
  const rows: { name: string; y: number }[] = [];
  const lines: number[] = [];
  const lengthOf = (key: string, size: number) =>
    phrases
      .get(key)!
      .reduce((sum, { text }) => sum + (widthOf(text, textFont) + 0.26) * size, 0); // prettier-ignore
  const longest = (keys: string[], size: number) =>
    Math.max(...keys.map((key) => lengthOf(key, size))) + size * 0.4;
  const list = (size: number, lead: number) => {
    rows.length = lines.length = 0;
    let at = 0;
    for (const [name, keys, columns] of FIELDS) {
      at += lead * 0.3;
      lines.push(at - lead * 0.82);
      rows.push({ name, y: at });
      const room = area.w - label;
      let x = 0;
      keys.forEach((key, i) => {
        const phrase = phrases.get(key)!;
        const long = lengthOf(key, size);
        const step = columns && longest(keys, size) < room / columns ? room / columns : 0; // prettier-ignore
        if (x > 0 && (step ? i % columns === 0 : x + long > room)) {
          x = 0;
          at += lead;
        }
        at = flow(phrase, LISTED, [area.x + label + x, at, room - x], size, lead, textFont); // prettier-ignore
        x = step ? x + step : x + long + size * 0.6;
      });
      at += lead;
    }
    return at - lead;
  };
  {
    let size = wide ? 20 : 14;
    const space = wide ? h - 90 : area.h - 30;
    const loose = wide ? 1.95 : 1.72;
    let tall = list(size, size * loose);
    while (tall > space && size > 9) tall = list((size -= 0.5), size * loose);
    const shift = area.y + (area.h - tall) / 2 + (wide ? size * 0.4 : 0);
    for (const row of rows) row.y += shift;
    lines.forEach((_, i) => (lines[i] += shift));
    for (const phrase of phrases.values())
      for (const { spots } of phrase) {
        spots[LISTED].y += shift;
        spots[LISTED].by += shift;
      }
    area.h = h - top;
  }
  const listSize = phrases.get("credits")![0].spots[LISTED].sy * EM;

  // The app's pages, measured from the real ones
  const onPage = (key: string, step: number, from = key) => {
    const rects = shot.words[from];
    phrases.get(key)!.forEach((item, i) => {
      const tab = from.endsWith("Tab");
      const [rx, ry, rw, rh] = rects[tab ? 0 : i];
      const next = tab ? undefined : rects[i + 1];
      const joined = next && Math.abs(next[1] - ry) < 2 && next[0] - rx - rw < 12; // prettier-ignore
      const width = widthOf(item.text, textFont) * EM;
      item.spots[step] = {
        x: rx,
        y: ry + rh * 0.78 + BAR,
        sx: tab ? rw / width / 3 : rw / width,
        sy: (rh * 0.86) / EM / (tab ? 3 : 1),
        bx: rx - 3,
        by: ry - 1 + BAR,
        bw: (joined ? next[0] - rx : rw + 3) + 3,
        bh: rh + 2,
        r: 3,
        text: 0,
        box: 0,
      };
    });
  };
  for (const key of [
    "code",
    "title",
    "term",
    "school",
    "credits",
    "hours",
    "scheme",
  ])
    // prettier-ignore
    onPage(key, OVERVIEW);
  for (let i = 0; i < 4; i++) {
    onPage(`s${i}`, OVERVIEW, "calTab");
    onPage(`s${i}`, CALENDAR);
  }
  for (const key of ["due", "mid", "fin"]) onPage(key, OVERVIEW, "calTab");
  onPage("mid", CALENDAR, "calTab");
  for (const key of [
    ...SCALE.map((_, i) => `g${i}`),
    ...WEIGHTS.map(([k]) => k),
  ])
    // prettier-ignore
    for (const step of [OVERVIEW, CALENDAR, WEEK, GRADING])
      onPage(key, step, step === GRADING && key[0] === "g" ? key : "gradeTab");

  // Where the browser goes: next to narrower words than before
  const slim = wide ? 64 + Math.min(w * 0.27, 380) + 40 : 12;
  const appW = Math.min(
    right - slim - (wide ? 24 : 0),
    wide ? ((h - 74) / (shot.h + BAR)) * shot.w : w,
  );
  const app = {
    x: wide ? slim + (right - slim - 12) / 2 : w / 2,
    y: wide ? h / 2 : top + (((shot.h + BAR) / shot.w) * appW) / 2,
    scale: appW / shot.w,
    w: shot.w,
    h: shot.h + BAR,
  };

  // The week of the midterm
  const hours = wide ? 66 : 42;
  const week = {
    x: slim + hours,
    y: wide ? 84 : top + 4,
    col: (right - slim - hours) / 5,
    head: wide ? 78 : 50,
    allDay: wide ? 74 : 44,
    row: 0,
    /** Too narrow for a time on one line */
    stack: (right - slim - hours) / 5 < 130,
    hours,
    slim,
    right,
  };
  const grid = week.y + week.head + week.allDay;
  week.row = (h - (wide ? 40 : 14) - grid) / 3.25;
  const set = (
    item: Item,
    x: number,
    y: number,
    size: number,
    box: [number, number, number, number, number],
    text = 1,
  ) => {
    const width = widthOf(item.text, textFont) * size;
    const [bx, by, bw, bh, r] = box;
    item.spots.push({
      ...spot(x, y, size, width),
      bx,
      by,
      bw,
      bh,
      r,
      text,
    });
  };
  const wideOf = (item: Item, size: number) =>
    widthOf(item.text, textFont) * size;
  for (let i = 0; i < 4; i++) {
    const [day, ...time] = phrases.get(`s${i}`)!;
    const x = week.x + (i % 2 ? 3 : 1) * week.col;
    const size = wide ? (week.stack ? 15 : Math.min(20, week.col / 6.4)) : 12; // prettier-ignore
    const dayW = wideOf(day, size);
    set(day, x + (week.col - dayW) / 2, week.y + (wide ? 26 : 16), size, [
      x + (week.col - dayW) / 2 - 7,
      week.y + (wide ? 26 : 16) - size * 0.98,
      dayW + 14,
      size * 1.34,
      5,
    ]);
    const from = grid + (i > 1 ? 1.5 : 0) * week.row;
    const pad = wide ? 5 : 2;
    const block: [number, number, number, number, number] = [
      x + pad,
      from + 2,
      week.col - pad * 2,
      week.row * 1.25 - 4,
      wide ? 12 : 7,
    ];
    let along = x + pad + (wide ? 12 : 6);
    time.forEach((item, k) => {
      if (!week.stack) set(item, along, from + 32, size * 0.94, block);
      else set(item, along, from + (wide ? 26 : 18) + k * (wide ? 18 : 15), wide ? 15 : 13, block); // prettier-ignore
      along += !week.stack ? wideOf(item, size * 0.94) + 5 : 0;
    });
  }
  {
    const [a, b, month, date] = phrases.get("mid")!;
    const x = week.x + 3 * week.col;
    const pad = wide ? 5 : 2;
    const y = week.y + week.head;
    const block: [number, number, number, number, number] = [
      x + pad,
      y + 4,
      week.col - pad * 2,
      week.allDay - 10,
      wide ? 12 : 7,
    ];
    const size = wide ? Math.min(20, week.col / 6.4) * 0.94 : 12;
    set(a, x + pad + (wide ? 12 : 5), y + (wide ? 29 : 18), size, block);
    set(b, x + pad + (wide ? 12 : 5), y + (wide ? 50 : 32), size, block);
    const big = wide ? 30 : 19;
    const line = week.y + (wide ? 62 : 40);
    set(month, slim, line, wide ? 19 : 13, [slim - 4, line, 0, 0, 0]);
    const dateW = wideOf(date, big);
    set(date, x + (week.col - dateW) / 2, line, big, [
      x + (week.col - dateW) / 2 - 8,
      line - big * 0.88,
      dateW + 16,
      big * 1.1,
      7,
    ]);
  }

  // The scale: 100 points across the whole window
  const x0 = wide ? 64 : 16;
  const across = (wide ? w - 128 : w - 32) / 100;
  const head = wide ? Math.min(236, h * 0.32) : 288;
  const room = h - head - (wide ? 34 : 14);
  const score = {
    x: (points: number) => x0 + points * across,
    across,
    number: head + room * 0.27,
    big: Math.min(room * 0.32, wide ? 190 : 100),
    cells: head + room * 0.36,
    cell: room * 0.2,
    bar: head + room * 0.36 + room * 0.2 + 6,
    barH: room * 0.34,
    ticks: h - (wide ? 28 : 14),
  };
  SCALE.forEach(([, from], i) => {
    const to = i ? SCALE[i - 1][1] : 100;
    const [letter, least, ...rest] = phrases.get(`g${i}`)!;
    const cell: [number, number, number, number, number] = [
      score.x(from) + 1.5,
      score.cells,
      (to - from) * across - 3,
      score.cell,
      wide ? 9 : 4,
    ];
    const size = wide ? Math.min(38, across * 3.6) : 13;
    set(
      letter,
      score.x((from + to) / 2) - wideOf(letter, size) / 2,
      score.cells + score.cell / 2 + size * 0.34,
      size,
      cell,
    );
    const small = wide ? 16 : 12;
    set(
      least,
      score.x(from) - (from ? wideOf(least, small) / 2 : 0),
      score.ticks,
      small,
      cell,
      wide ? 1 : 0,
    );
    for (const item of rest)
      set(item, score.x(from), score.ticks, small, cell, 0);
    for (const item of [letter, least, ...rest]) item.tint = from;
  });
  let earned = 0;
  WEIGHTS.forEach(([key, points], i) => {
    const phrase = phrases.get(key)!;
    const long = i === WEIGHTS.length - 1 ? 100 - EARNED : points * SO_FAR;
    const left = score.x(earned);
    const size = wide ? Math.min(18, across * 1.7) : 13;
    phrase.forEach((item, k) => {
      const fits = wideOf(item, size) < long * across - (wide ? 16 : 8);
      set(
        item,
        left + (wide ? 12 : 6),
        score.bar + size * 1.5 + k * size * 1.2,
        size,
        [left + 1.5, score.bar, long * across - 3, score.barH, wide ? 9 : 4],
        fits && k < phrase.length - 1 ? 1 : 0,
      );
    });
    earned += long;
  });

  [...phrases.values()].forEach((phrase, i) => {
    for (const item of phrase) item.order = i / phrases.size;
  });
  return { wide, w, h, items, phrases, paper, area, rows, lines, listSize, app, week, grid, score }; // prettier-ignore
};
