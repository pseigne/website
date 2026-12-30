// The county map all the way through. It comes apart into the four sets of data it is
// made of, steps back for the two bars, turns blue and red, and splits into four groups.
import { useRef, type RefObject } from "react";
import { GraduationCap, HandCoins, House, Users, Vote } from "lucide-react";
import { clamp, mix, seg, still, useDraw, type Draw } from "./engine";
import { areaOf, drift, out, setAt } from "./float";

const SHEETS = [
  [HandCoins, "Small donations"],
  [Users, "Census"],
  [House, "Housing"],
  [Vote, "2024 turnout"],
] as const;
/** The paper gives how the two compare, "nearly double", and not a number for each. */
const DRIVERS = [
  [GraduationCap, "Education", 1],
  [HandCoins, "Household income", 0.53],
] as const;
const PARTIES = [
  ["democrats", "Democrats"],
  ["republicans", "Republicans"],
] as const;
const GROUPS = [
  ["vote", "They vote but don’t give.", "Ask them for money."],
  ["give", "They give but don’t vote.", "Get them to the polls."],
  ["both", "They vote and give.", "Give them a voice."],
  ["neither", "They do neither.", "Win their trust first."],
] as const;
const RATIO = 610 / 975;
const Map = ({ group }: { group: string }) => (
  <i
    data-group={group}
    style={{ maskImage: `url("/images/counties/${group}.svg")` }}
  />
);

export default function BallotFilm({ draws }: { draws: RefObject<Set<Draw>> }) {
  const sheets = useRef<HTMLDivElement>(null);
  const names = useRef<HTMLDivElement>(null);
  const drivers = useRef<HTMLDivElement>(null);
  const parties = useRef<HTMLDivElement>(null);
  const groups = useRef<HTMLDivElement>(null);
  const plans = useRef<HTMLDivElement>(null);
  useDraw(draws, ({ p, w, h, open, stop, time }) => {
    const { wide, x, y, aw, ah } = areaOf({ w, h });
    const mw = Math.min(aw * 1.04, (ah / RATIO) * 0.95);
    const mh = mw * RATIO;
    const font = `${clamp(aw / 34, 14, 20)}px`;

    // One map, then four sheets with space between them
    const enter = out(open);
    const apart = seg(p, 0.3, 0.92);
    const away = seg(p, 1.12, 1.6);
    [...sheets.current!.children].forEach((child, i) => {
      const lean = mix(38, 62, apart);
      const lift = (i - 1.5) * Math.min(ah * 0.235, mh * 0.62) * apart;
      const small = mix(1, 0.74, apart);
      setAt(
        child,
        [x, y, mw, mh],
        `translate3d(0, ${lift + (1 - enter) * h * 0.4 - away * h * (0.7 + i * 0.08) + drift(time, i, 5) * apart}px, 0) rotateX(${lean * mix(1.4, 1, enter)}deg) rotateZ(${mix(-14, -22, apart)}deg) scale(${small})`,
        enter * (i ? clamp(apart * 5) : 1) * (1 - clamp(away * 1.4)),
      );
      // The name lies flat, whichever way its sheet leans.
      const label = names.current!.children[i];
      setAt(
        label,
        [x, y + lift, mw * 0.7, 30],
        `translate3d(0, ${drift(time, i, 5) * apart}px, 160px) scale(0.89)`,
        clamp(apart * 3 - 2) * (1 - clamp(away * 4)),
      );
      (label as HTMLElement).style.fontSize = font;
    });

    // Two bars
    const grow = seg(p, 1.4, 1.95);
    const down = seg(p, 2.1, 2.5);
    const dh = Math.min(ah * 0.94, 600);
    setAt(
      drivers.current!,
      [x, y, Math.min(aw * 0.86, 520), dh],
      `translate3d(0, ${down * h * 0.7}px, 0)`,
      clamp(grow * 3) * (1 - down),
    );
    drivers.current!.style.fontSize = font;
    [...drivers.current!.children].forEach((child, i) => {
      const t = out(seg(p, 1.45 + i * 0.1, 1.85 + i * 0.1));
      (child.lastElementChild as HTMLElement).style.height =
        `${DRIVERS[i][2] * t * (dh - 130)}px`;
    });

    // Where each party gets more of the small donations
    const split = seg(p, 2.35, 2.92);
    const join = seg(p, 3.1, 3.55);
    [...parties.current!.children].forEach((child, i) => {
      const side = i ? 1 : -1;
      const pw = Math.min(
        mw * (wide ? 0.78 : 0.72),
        (ah * (wide ? 0.4 : 0.46)) / RATIO,
      );
      setAt(
        child,
        [
          x + side * (wide ? aw * 0.1 : aw * 0.12),
          y + side * ah * (wide ? 0.215 : 0.235),
          pw,
          pw * RATIO,
        ],
        `translate3d(${side * (1 - split) * w * 0.4}px, ${drift(time, i, 6) - side * join * ah * 0.23}px, 0) rotateX(${mix(40, 14, split)}deg) rotateZ(${side * mix(12, 3, split)}deg)`,
        clamp(split * 1.6) * (1 - clamp(join * 1.5)),
      );
      (child as HTMLElement).style.fontSize = font;
    });

    // Four groups. The one being read comes forward.
    const show = seg(p, 3.35, 3.95);
    const at = stop(4);
    const gy = wide ? y - ah * 0.08 : y - ah * 0.04;
    const gw = wide ? mw : Math.min(mw, (ah * 0.6) / RATIO);
    [...groups.current!.children].forEach((child, i) => {
      const near = clamp(1 - Math.abs(at - i)) * seg(p, 3.7, 4);
      setAt(
        child,
        [x, gy, gw, gw * RATIO],
        `rotateX(${mix(60, 26, show)}deg) rotateZ(-6deg) translate3d(0, 0, ${near * 90 + (1 - show) * i * 160}px)`,
        show * mix(1, mix(0.22, 1, near), seg(p, 3.7, 4)),
      );
    });
    [...plans.current!.children].forEach((child, i) => {
      const d = at - i;
      const near = clamp(1 - Math.abs(d) * 2.2) * seg(p, 3.75, 4);
      setAt(
        child,
        [x, gy + (gw * RATIO) / 2 + (wide ? 62 : 38), aw, 80],
        `translate3d(0, ${-d * 46}px, 0)`,
        near,
      );
      (child as HTMLElement).style.fontSize = font;
    });
    return !still() && ((p > 0.3 && p < 1.6) || (p > 2.3 && p < 3.6));
  });
  return (
    <div className="f-set" aria-hidden="true">
      <div ref={sheets}>
        {SHEETS.map(([, name]) => (
          <div key={name} className="f-prop f-map">
            <Map group="all" />
          </div>
        ))}
      </div>
      <div ref={names}>
        {SHEETS.map(([Icon, name]) => (
          <b key={name} className="f-prop f-sheet">
            <Icon size={22} /> {name}
          </b>
        ))}
      </div>
      <div ref={drivers} className="f-prop f-drivers">
        {DRIVERS.map(([Icon, name]) => (
          <div key={name}>
            <Icon size={34} strokeWidth={1.7} />
            <b>{name}</b>
            <i />
          </div>
        ))}
      </div>
      <div ref={parties}>
        {PARTIES.map(([group, name]) => (
          <div key={group} className="f-prop f-map">
            <Map group={group} />
            <b data-group={group}>{name}</b>
          </div>
        ))}
      </div>
      <div ref={groups}>
        {GROUPS.map(([group]) => (
          <div key={group} className="f-prop f-map">
            <Map group={group} />
          </div>
        ))}
      </div>
      <div ref={plans}>
        {GROUPS.map(([group, who, plan]) => (
          <div key={group} className="f-prop f-plan">
            <b data-group={group}>{who}</b>
            {plan}
          </div>
        ))}
      </div>
    </div>
  );
}
