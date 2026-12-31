// A model of the Senate, seen from above the front. The seats carry the whole memo: they
// vote twice, spell the two agencies, and lead back to the desk the memo was written for.
import { useEffect, useRef, type RefObject } from "react";
import { clamp, mix, out, restsOf, seg, useDraw, type Draw } from "./engine";
import { SCENES } from "./scenes";
import { Chamber, EACH, type Colors, type View } from "./MemoChamber";
import {
  APART,
  counted,
  DEEP,
  deskOf,
  HOUSE,
  LETTER,
  LINE,
  lookAt,
  LUMMIS,
  MEMBERS,
  memberChanges,
  MEMBER_SIZE,
  REST,
  PAGES,
  ROWS,
  SENATE,
  SENATE_ROWS,
  SENATORS,
  senatorChanges,
  TOKEN_TO,
  WARREN,
  WELCH,
  type Paint,
} from "./MemoSeats";
import { DESK_TOP } from "./MemoShapes";
import { viewAt } from "./MemoViews";
import "./memo.css";

const PRINTS = ["/projects/memo/page-1.webp", "/projects/memo/page-2.webp"];
/** Where the story is when each scene comes to rest, counting the stops before it. */
const BASE = SCENES.memo.map((_, scene) =>
  restsOf(SCENES.memo).findIndex((rest) => rest.scene === scene),
);
const FRONT = { [LUMMIS]: -1.75, [WARREN]: 1.75 } as Record<number, number>;
/** The first seat in the last row that is not one of the 18. */
const BEHIND = SENATORS.findIndex(({ row }, i) => i > 69 && row === 4);
const TOKEN = LETTER.findIndex(({ token }) => token);
const hash = (i: number) => {
  const x = Math.sin(i * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
/** 1 between b and c, going up from a and down to d. */
const during = (t: number, a: number, b: number, c: number, d: number) =>
  seg(t, a, b) * (1 - seg(t, c, d));

type Room = {
  chamber: Chamber;
  first: Paint & { desk: number[] };
  senate: ReturnType<typeof senatorChanges>;
  house: ReturnType<typeof memberChanges>;
};
const readColors = (element: Element): Colors & Room["first"] => {
  const probe = document.createElement("canvas").getContext("2d", {
    willReadFrequently: true,
  })!;
  const style = getComputedStyle(element);
  const read = (name: string) => {
    probe.fillStyle = style.getPropertyValue(name).trim();
    probe.fillRect(0, 0, 1, 1);
    const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
    return [r / 255, g / 255, b / 255];
  };
  return {
    bg: read("--hero"),
    ink: read("--hero-ink"),
    white: read("--m-seat"),
    desk: read("--m-desk"),
    yes: read("--m-yes"),
    no: read("--m-no"),
    blue: read("--m-blue"),
    sec: read("--m-sec"),
    cftc: read("--m-cftc"),
  };
};

export default function MemoFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const room = useRef<Room | null>(null);
  const data = useRef({
    chairs: new Float32Array(SENATE * EACH),
    benches: new Float32Array(HOUSE * EACH),
    desks: new Float32Array(SENATE * EACH),
    rows: new Float32Array(ROWS.length),
    look: [0, 0, 0, 0, 0, 0],
    pages: PAGES.map(({ x, z }) => [x, 0, z, 0, 0.19, 0, 0]),
    line: [...LINE, 0, 0],
    view: {} as View,
    said: "",
  });

  useEffect(() => {
    const element = canvas.current!;
    const wake = () =>
      element.dispatchEvent(new Event("film-wake", { bubbles: true }));
    const images = PRINTS.map((src) => {
      const image = new Image();
      image.src = src;
      return image;
    });
    const print = (n: number) => {
      if (images[n].complete && images[n].naturalWidth)
        room.current?.chamber.setPage(n, images[n]);
    };
    const build = () => {
      const chamber = Chamber.make(element);
      if (!chamber) return;
      const colors = readColors(element);
      chamber.setColors(colors);
      room.current = {
        chamber,
        first: colors,
        senate: senatorChanges(colors),
        house: memberChanges(colors),
      };
      images.forEach((_, n) => print(n));
      wake();
    };
    const lost = (event: Event) => {
      event.preventDefault();
      room.current = null;
    };
    build();
    images.forEach((image, n) => {
      image.onload = () => {
        print(n);
        wake();
      };
    });
    element.addEventListener("webglcontextlost", lost);
    element.addEventListener("webglcontextrestored", build);
    return () => {
      images.forEach((image) => (image.onload = null));
      element.removeEventListener("webglcontextlost", lost);
      element.removeEventListener("webglcontextrestored", build);
      room.current = null;
    };
  }, []);

  useDraw(draws, ({ p, stop, w, h, open }) => {
    if (!room.current || !w) return;
    const { chamber, first, senate, house } = room.current;
    const { chairs, benches, desks, rows, look, pages, line, view } =
      data.current;
    const scene = Math.floor(p);
    const t = BASE[scene] + stop(scene) + (p - scene);
    const wide = w > 820;
    const low = h < 660;

    // The steps come out of the floor, and go back when the seats leave them.
    const built = (from: number, long: number) => out(open, from, from + long);
    const senateUp =
      1 -
      seg(t, REST.short + 0.15, REST.short + 0.6) +
      during(t, REST.senators + 0.15, REST.senators + 0.55, 10.35, 10.8);
    ROWS.forEach((_, row) => {
      if (row < SENATE_ROWS) rows[row] = senateUp * built(row * 0.09, 0.5);
      else {
        const late = (row - SENATE_ROWS) * 0.05;
        rows[row] = during(
          t,
          REST.democrats + 0.08 + late,
          REST.democrats + 0.42 + late,
          REST.house2 + 0.05 + (0.25 - late) * 0.6,
          REST.house2 + 0.4 + (0.25 - late) * 0.6,
        );
      }
    });

    const put = (
      to: Float32Array,
      i: number,
      x: number,
      y: number,
      z: number,
      turn: number,
      size: number,
    ) => {
      const at = i * EACH;
      to[at] = x;
      to[at + 1] = y;
      to[at + 2] = z;
      to[at + 3] = turn;
      to[at + 4] = size;
      to[at + 5] = look[0];
      to[at + 6] = look[1];
      to[at + 7] = look[2];
      to[at + 8] = look[3];
    };
    for (let i = 0; i < SENATE; i++) {
      const seat = SENATORS[i];
      const letter = LETTER[i];
      const front = FRONT[i] * (wide ? 1 : 0.57);
      const late = hash(i) * 0.12;
      const up = rows[seat.row];
      const rise = built(seat.row * 0.09 + 0.12 + hash(i) * 0.12, 0.5);
      lookAt(i === WELCH ? first.blue : first.white, senate[i], t, look);
      let y = seat.y * up + look[5] * 0.75 - (1 - rise) * 2;
      let { x, z, turn } = seat;
      let size = 1;
      // The 18 Democrats stay raised for a while.
      if (i >= 50 && i < 68)
        y +=
          0.55 *
          during(t, 1.2, 1.8, REST.democrats + 0.05, REST.democrats + 0.3);
      if (i >= 49 && i < 60) y += 0.55 * during(t, 9.6, 9.95, 10.1, 10.4);
      const go = seg(t, REST.short + 0.18 + late, REST.short + 0.82 + late);
      const back = seg(
        t,
        REST.senators + 0.2 + late,
        REST.senators + 0.6 + late,
      );
      if (go > 0 && back < 1) {
        let toX = letter.x;
        let toZ = letter.z;
        let toY = letter.used ? 0 : -3;
        if (letter.token) {
          const moved = seg(t, REST.letters + 0.15, REST.letters + 0.9);
          toX = mix(toX, TOKEN_TO.x, moved);
          toZ = mix(toZ, TOKEN_TO.z, moved);
          toY = Math.sin(moved * Math.PI) * 2.6;
          size = 1 + Math.sin(moved * Math.PI) * 0.25;
        }
        const leave = seg(t, REST.token + 0.2 + late, REST.token + 0.8 + late);
        if (front) {
          const come = seg(t, REST.token + 0.02, REST.token + 0.72);
          toX = mix(toX, front, come);
          toZ = mix(toZ, 2, come);
          toY += Math.sin(come * Math.PI) * 1.4;
        } else toY -= leave * 2.4;
        if (back > 0) {
          // Up through the floor again, back on the steps
          if (front) {
            x = mix(toX, x, back);
            z = mix(toZ, z, back);
            y = mix(toY, y, back) + Math.sin(back * Math.PI) * 1.4;
            turn = mix(front > 0 ? -0.42 : 0.42, turn, back);
          } else y -= (1 - back) * 2.6;
        } else {
          x = mix(x, toX, go);
          z = mix(z, toZ, go);
          y =
            mix(y, toY, go) + Math.sin(go * Math.PI) * (1.5 + hash(i + 7) * 3);
          turn = mix(turn, 0, go);
          if (front)
            turn =
              (front > 0 ? -0.42 : 0.42) *
              seg(t, REST.token + 0.1, REST.token + 0.8);
        }
      }
      if (i === WELCH) {
        // Pulled back from the desk, out of the way of the camera
        const pulled = seg(t, 10.2, 10.6) * 3;
        x -= Math.sin(turn) * pulled;
        z -= Math.cos(turn) * pulled;
      } else y -= seg(t, 10.3 + late, 10.65 + late) * 4;
      put(chairs, i, x, y, z, turn + look[4] * Math.PI * 2, size);

      // The desks stay on the steps when the seats leave.
      const desk = deskOf(seat);
      const kept = i === WELCH ? 0 : seg(t, 10.3 + late, 10.65 + late);
      const sunk =
        1 -
        rise *
          (1 -
            seg(t, REST.short + 0.1 + late, REST.short + 0.45 + late) *
              (1 -
                seg(
                  t,
                  REST.senators + 0.2 + late,
                  REST.senators + 0.6 + late,
                )));
      // The desk the memo is on turns dark, so the page stands out.
      const dark = i === WELCH ? seg(t, 10.3, 10.8) : 0;
      for (let c = 0; c < 3; c++)
        look[c] = mix(first.desk[c], first.sec[c], dark);
      look[3] = 0;
      put(desks, i, desk.x, seat.y * up - (sunk + kept) * 4, desk.z, turn, 1);
      if (go > 0 && back < 1) desks[i * EACH + 3] = seat.turn;
    }
    const showBenches = t > REST.democrats && t < REST.clarity;
    if (showBenches)
      for (let i = 0; i < HOUSE; i++) {
        const { x, y, z, turn, row } = MEMBERS[i];
        const up = rows[row];
        lookAt(first.white, house[i], t, look);
        put(
          benches,
          i,
          x,
          y * up + look[5] * 0.6 - (1 - up) * 2,
          z,
          turn + look[4] * Math.PI * 2,
          MEMBER_SIZE,
        );
      }

    viewAt(view, t, w, h, open);
    chamber.look(view, w, h);

    // The memo comes down onto the desk it is addressed to.
    const seat = SENATORS[WELCH];
    pages.forEach((page, n) => {
      const land = seg(t, 10.4 + n * 0.12, 10.86 + n * 0.12);
      page[1] =
        seat.y * rows[seat.row] +
        DESK_TOP +
        0.008 +
        n * 0.022 +
        (1 - land) * 2.4;
      // They face whoever sits there, not the front of the room.
      page[3] = seat.turn + Math.PI + PAGES[n].turn + (1 - land) * 0.6;
      page[5] = n * 0.07 + (1 - land) * 0.5;
      page[6] = t > 10.4 ? 1 : 0;
    });
    line[4] = mix(3.8, 2.6, during(t, 5.2, 5.8, 6, 6.2));
    line[5] =
      during(t, 0.2, 0.5, REST.democrats + 0.02, REST.democrats + 0.2) +
      during(t, 4.4, 4.6, REST.short + 0.05, REST.short + 0.2) +
      during(t, 9.6, 9.85, 10.05, 10.25);
    line[4] *= seg(line[5], 0, 1);

    chamber.draw({
      w,
      h,
      dpr: Math.min(2, devicePixelRatio),
      view,
      rows,
      chairs,
      benches,
      desks,
      showBenches,
      glass: t > REST.clarity && t < REST.letters,
      pages,
      line,
      reach: clamp((Math.max(w, h) / view.zoom) * 0.75, 0.6, 30),
    });

    // Labels
    const tag = (
      n: number,
      [x, y]: number[],
      shown: number,
      [ax, ay]: [number, number] = [0.5, 1],
    ) => {
      const { style } = labels.current!.children[n] as HTMLElement;
      style.visibility = shown < 0.01 ? "hidden" : "visible";
      if (shown < 0.01) return;
      style.opacity = String(shown);
      style.transform = `translate(${x}px, ${y}px) translate(${-ax * 100}%, ${-ay * 100}%)`;
    };
    const spot = (x: number, y: number, z: number) =>
      chamber.spot(x, y, z, w, h);
    const above = (i: number, up: number) => {
      const s = SENATORS[i];
      return spot(s.x, s.y * rows[s.row] + up, s.z);
    };
    tag(0, above(WELCH, 1.75), clamp(open * 4 - 3) * (1 - seg(t, 0.05, 0.2)));

    // The count, in the open floor at the front
    const votes = [
      [REST.genius, REST.democrats, "GENIUS Act, Senate", 68, 30],
      [REST.house, REST.house, "GENIUS Act, House", 308, 122],
      [REST.house2, REST.house2, "CLARITY Act, House", 294, 134],
      [REST.clarity, REST.clarity, "CLARITY Act, Senate", 49, 50],
    ] as const;
    let shown = 0;
    for (const [from, to, name, yes, no] of votes) {
      const now = during(t, from - 0.7, from - 0.6, to + 0.05, to + 0.18);
      if (!now) continue;
      shown = now;
      const part = counted(t, from);
      const words = `${name}|${Math.round(yes * part)}|${Math.round(no * part)}`;
      if (words !== data.current.said) {
        data.current.said = words;
        const [title, one, two] = labels.current!.children[1].children;
        const said = words.split("|");
        title.textContent = said[0];
        one.firstChild!.textContent = said[1];
        two.firstChild!.textContent = said[2];
      }
    }
    // The House takes more room, so its count goes in front of the seats.
    const ahead = during(t, 2.1, 2.3, REST.house2 + 0.2, REST.house2 + 0.4);
    const count = spot(
      0,
      0,
      wide ? mix(low ? 1 : -1.2, 1.6, ahead) : mix(3, 4.6, ahead),
    );
    count[1] = Math.min(count[1], h - (!wide ? 58 : low ? 52 : 80));
    tag(1, count, shown, [0.5, 0.5]);
    tag(2, spot(line[2], line[4], line[3]), t < 9 ? line[5] : 0, [
      // Beside the line, once the camera is close, to leave room for the other label
      0.5 - 0.5 * during(t, 5.3, 5.7, 7, 8),
      1,
    ]);
    const group = above(BEHIND, 1.9);
    if (!wide) group[0] = w - 10;
    tag(
      3,
      group,
      during(t, 1.7, 1.95, REST.democrats + 0.02, REST.democrats + 0.15),
      [wide ? 0 : 1, 1],
    );
    tag(
      4,
      above(54, 1.9),
      during(t, 5.75, 5.97, REST.short + 0.03, REST.short + 0.15) +
        during(t, 9.8, 9.97, 10.03, 10.15),
      [0.5, t < 9 ? 1 : 1.35],
    );
    tag(
      9,
      spot(
        chairs[TOKEN * EACH],
        chairs[TOKEN * EACH + 1] + 1.7,
        chairs[TOKEN * EACH + 2],
      ),
      during(t, 6.85, 6.98, REST.token + 0.03, REST.token + 0.12),
    );
    const agencies = during(t, 6.8, 6.98, REST.token + 0.03, REST.token + 0.15);
    const name = (z: number) => {
      const at = spot(-12.6 * 1.12, 0, z + 6.7 * DEEP);
      at[0] = Math.max(at[0], 14);
      return at;
    };
    tag(5, name(-APART), agencies, [0, 0]);
    tag(6, name(0), agencies, [0, 0]);
    const sides = during(
      t,
      8.8,
      8.98,
      REST.senators + 0.03,
      REST.senators + 0.15,
    );
    const [side, foot] = spot(0, 0, 3);
    const half = spot(FRONT[WARREN] * (wide ? 1 : 0.57), 0, 2.3)[0] - side;
    tag(7, [side - half, foot], sides, [0.5, 0]);
    tag(8, [side + half, foot], sides, [0.5, 0]);
  });

  return (
    <>
      <canvas
        ref={canvas}
        className="f-canvas"
        role="img"
        aria-label="A model of the Senate with 100 seats. In the first vote 68 seats turn yellow and pass the line at 60. In the second, 49 do, and the 11 seats up to the line stay empty. The seats then spell SEC and CFTC, and the last picture is the memo on Senator Welch’s desk."
      />
      <div className="m-labels" ref={labels} aria-hidden="true">
        <b className="m-pin">Senator Welch</b>
        <div className="m-count">
          <p>GENIUS Act, Senate</p>
          <b data-yes="">
            <span>0</span>
            <small>yes</small>
          </b>
          <b data-no="">
            <span>0</span>
            <small>no</small>
          </b>
        </div>
        <b className="m-pin">60 needed</b>
        <b className="m-pin" data-blue="">
          18 Democrats
        </b>
        <b className="m-pin" data-big="">
          11 short
        </b>
        <p className="m-side">Investment contracts and fundraising rounds</p>
        <p className="m-side">Spot trading in digital commodities</p>
        <div className="m-who">
          <b>Cynthia Lummis</b>
          <span>Republican, Wyoming</span>
          <p>Open to consumer disclosures and rules on illicit finance</p>
          <p>Won’t support a ban on digital assets</p>
        </div>
        <div className="m-who">
          <b>Elizabeth Warren</b>
          <span>Democrat, Massachusetts</span>
          <p>Wants strict money laundering rules for everyone in the market</p>
          <p>Wants a ban on self-dealing by the executive</p>
        </div>
        <b className="m-pin" data-blue="">
          One token
        </b>
      </div>
    </>
  );
}
