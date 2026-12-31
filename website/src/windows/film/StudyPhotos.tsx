// The photos the runner study opens on, the same ones as in the presentation, and the
// results of the race in the first one.
import { useRef, type RefObject } from "react";
import { clamp, mix, out, seg, useDraw, type Draw } from "./engine";
import { areaOf, finishPrint, GAPS, resultsAt, restAt } from "./study";

/** The first 11 of that race, from the NCAA's results. */
const RESULTS = [
  ["Nathan Green", "Washington"],
  ["Ethan Strand", "North Carolina"],
  ["Ferenc Kovacs", "Harvard"],
  ["Adam Spencer", "Wisconsin"],
  ["Gary Martin", "Virginia"],
  ["Jack Crull", "Bradley"],
  ["Simeon Birnbaum", "Oregon"],
  ["Damian Hackett", "Cornell"],
  ["Brendan Herger", "Michigan"],
  ["Harrison Witt", "Princeton"],
  ["Trent McFarland", "Michigan"],
];
const WON = 47.26;
const FOLDER = "/projects/study/";
/** Each photo's shape, how much of the window it may take, and the part from the first
 *  runner to the last, which always has to be in view. */
const RACE = { ratio: 1200 / 630, tall: 0.8, from: 0.24, to: 0.82 };
const TAPE = { ratio: 2000 / 1333, tall: 0.8, from: 0.08, to: 0.87 };

export default function StudyPhotos({
  draws,
}: {
  draws: RefObject<Set<Draw>>;
}) {
  const root = useRef<HTMLDivElement>(null);
  useDraw(draws, ({ p, stop, w, h, open, hero }) => {
    const u = restAt(p, stop);
    const [race, sheet, tape, print, edge] = [
      ...root.current!.children,
    ] as HTMLElement[];
    const show = (element: HTMLElement, alpha: number) => {
      element.style.opacity = String(alpha);
      element.style.visibility = alpha > 0.004 ? "visible" : "hidden";
    };
    const area = areaOf(w, h);
    const { wide } = area;
    const place = (
      element: HTMLElement,
      photo: typeof RACE,
      along: number,
      size = 1,
    ) => {
      const { ratio, from, to } = photo;
      const across = Math.min(h * photo.tall * ratio, w / (to - from)) * size;
      const image = element.firstElementChild as HTMLElement;
      const centered = w / 2 - (across * (from + to)) / 2;
      const x = clamp(centered, w - across, Math.max(0, w - across));
      image.style.width = `${across}px`;
      image.style.height = `${across / ratio}px`;
      image.style.transform = `translate3d(${x + along}px, 0, 0)`;
    };

    // The finish line sweeps across, and the photo is gone behind it.
    const leave = seg(u, 1.12, 1.72);
    const enter = seg(u, 2.12, 2.85);
    const listed = seg(u, 0.1, 0.9);
    // Smaller on the summary, so everyone in it is beside the words.
    place(
      race,
      RACE,
      wide ? listed * w * 0.2 : 0,
      mix(1, wide ? (w < 1100 && w > h ? 0.66 : 0.84) : 0.9, hero),
    );
    show(race, u < 1.75 ? clamp(open * 2.5) : 0);
    race.style.clipPath = `inset(0 0 0 ${leave * 100}%)`;
    race.style.setProperty("--dim", String(listed * (wide ? 0.1 : 0.55)));

    const list = resultsAt(area);
    sheet.style.width = `${list.width}px`;
    sheet.style.setProperty("--row", `${list.row}px`);
    sheet.style.transform = `translate3d(${list.x}px, ${list.y + (1 - out(u, 0.15, 0.85)) * (h - list.y)}px, 0)`;
    show(sheet, u > 0.12 ? 1 - seg(u, 1.1, 1.45) : 0);
    sheet.style.setProperty("--said", String(seg(u, 0.72, 0.96)));

    place(tape, TAPE, mix(w * 0.06, 0, seg(u, 2.1, 3)));
    show(tape, u > 2.1 ? 1 - seg(u, 3.1, 3.6) : 0);
    tape.style.clipPath = `inset(0 0 0 ${(1 - enter) * 100}%)`;

    const { x, y, width, height, turn } = finishPrint(area);
    const landed = seg(u, 3.2, 3.9);
    const image = print.firstElementChild as HTMLElement;
    image.style.width = `${width}px`;
    image.style.height = `${height}px`;
    image.style.transform = `translate3d(${x}px, ${y + (1 - landed) * h * 0.7}px, 0) rotate(${turn * landed}deg)`;
    show(print, u > 3.15 ? 1 - seg(u, 4.15, 4.55) : 0);

    const sweeping = u < 2 ? leave : 1 - enter;
    edge.style.transform = `translate3d(${sweeping * w - 4}px, ${area.top}px, 0)`;
    show(edge, (u > 1.1 && u < 1.74) || (u > 2.1 && u < 2.87) ? 1 : 0);
  });
  return (
    <div className="s-photos" ref={root}>
      <figure>
        <img
          src={`${FOLDER}ncaa-1500.webp`}
          alt="The 2025 NCAA 1500m final in the last meters, with Ethan Strand, Nathan Green and Adam Spencer sprinting in front of the pack."
        />
        <Credit url="https://citiusmag.com/articles/ncaa-outdoor-track-and-field-championships-day-three-recap-results">
          Photo from Citius Mag
        </Credit>
      </figure>
      <div className="s-results">
        <ol>
          {RESULTS.map(([name, school], i) => (
            <li key={name}>
              <i>{i + 1}</i>
              <b>{name}</b>
              <span>{school}</span>
              <time>3:{(WON + GAPS[i]).toFixed(2)}</time>
            </li>
          ))}
        </ol>
        <p style={{ "--rows": 3 } as object}>
          <b>{GAPS[2].toFixed(2)} s</b>
          top 3
        </p>
        <p style={{ "--rows": 11 } as object}>
          <b>{GAPS[10].toFixed(2)} s</b>
          top 11
        </p>
      </div>
      <figure>
        <img
          src={`${FOLDER}marathon-tape.webp`}
          alt="Alphonce Felix Simbu of Tanzania and Amanal Petros of Germany hit the finish tape together in Tokyo."
        />
        <Credit url="https://www.independent.co.uk/sport/general/athletics/marathon-photo-finish-world-athletics-championships-results-b2826669.html">
          Photo from The Independent
        </Credit>
      </figure>
      <figure className="s-print">
        <img
          src={`${FOLDER}marathon-finish.webp`}
          alt="The photo finish of the marathon. Both runners lean over the line, almost level."
        />
        <Credit url="https://www.nbcsports.com/olympics/news/world-track-and-field-championships-mens-marathon-2025">
          Photo finish from NBC Sports
        </Credit>
      </figure>
      <div className="s-edge" />
    </div>
  );
}
const Credit = ({ url, children }: { url: string; children: string }) => (
  <a className="s-credit" href={url} target="_blank" rel="noreferrer">
    {children}
  </a>
);
