import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, RotateCcw } from "lucide-react";
import { VISITOR_IDS, type VisitorId } from "../board/visitors";
import { SECONDS } from "../data/songs";
import { ANSWERS, show, useWho, WHO, WHO_IDS } from "./versions";
import "./who.css";

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
type Props = { onPick: (id: VisitorId) => void; onClose: () => void };

/** The mockup's own switch. It is not part of any version. */
export function WhoSwitch() {
  const { id: on } = useWho();
  return (
    <nav className="who-switch" aria-label="Mockup versions">
      <div>
        {WHO_IDS.map((id) => (
          <button key={id} aria-pressed={id === on} onClick={() => show(id)}>
            {id === "now" ? WHO[id] : WHO[id][0]}
            {id !== "now" && <span>{WHO[id].slice(3)}</span>}
          </button>
        ))}
      </div>
      <button className="who-again" onClick={() => show(on)}>
        <RotateCcw size={17} aria-hidden="true" /> <span>Ask again</span>
      </button>
    </nav>
  );
}

/** One real thing from the site for each answer. */
function Picture({ id, doug }: { id: VisitorId; doug?: boolean }) {
  if (id === "all" && !doug)
    return (
      <img
        className="who-home"
        src="/images/home-everything.webp"
        alt=""
        draggable={false}
      />
    );
  if (id === "data")
    return (
      <div className="who-bars">
        {SECONDS.map((s, i) => (
          <i
            key={i}
            data-after={i > 14 || undefined}
            style={{ "--h": s / 252, "--i": i } as CSSProperties}
          />
        ))}
      </div>
    );
  const src = {
    design: "/images/coder-cards/01.webp",
    runner: "/images/running-race.webp",
    all: "/images/doug-wave-1.png",
  }[id];
  return <img className={`who-${id}`} src={src} alt="" draggable={false} />;
}

/** Leaves time for the picked one to fill the window before the homepage shows. */
function useLeave(done: (id: VisitorId) => void, wait: number) {
  const [picked, setPicked] = useState<VisitorId | null>(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  return [
    picked,
    (id: VisitorId) => {
      if (picked) return;
      setPicked(id);
      timer.current = window.setTimeout(() => done(id), still() ? 0 : wait);
    },
  ] as const;
}

function useAsk(onClose: () => void) {
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    box.current?.focus({ preventScroll: true });
    const key = (event: KeyboardEvent) =>
      event.key === "Escape" && close.current();
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  return box;
}

/** A: four posters fill the window, and the one you press becomes the page. */
export function Posters({ onPick, onClose }: Props) {
  const box = useAsk(onClose);
  const [picked, pick] = useLeave(onPick, 620);
  return (
    <div
      ref={box}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="who-title"
      className="who who-posters"
      data-picked={picked ?? undefined}
    >
      <header>
        <img src="/images/doug-wave-3.png" alt="" />
        <h2 id="who-title">Hi! What did you come to see?</h2>
      </header>
      <div>
        {VISITOR_IDS.map((id) => (
          <button
            key={id}
            data-who={id}
            data-on={picked === id || undefined}
            onClick={() => pick(id)}
          >
            <Picture id={id} />
            <strong>{ANSWERS[id][0]}</strong>
            <span>{ANSWERS[id][1]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** B: four very large words. The page takes the color and picture of each one. */
export function Words({ onPick, onClose }: Props) {
  const box = useAsk(onClose);
  const [at, setAt] = useState<VisitorId>("design");
  const [picked, pick] = useLeave(onPick, 420);
  // It shows each one once by itself, until someone points at one.
  const tour = useRef(0);
  const stop = () => clearInterval(tour.current);
  useEffect(() => {
    if (still()) return;
    let step = 0;
    tour.current = window.setInterval(() => {
      step += 1;
      setAt(VISITOR_IDS[step % VISITOR_IDS.length]);
      if (step === VISITOR_IDS.length) stop();
    }, 1900);
    return stop;
  }, []);
  const point = (id: VisitorId) => {
    stop();
    if (!picked) setAt(id);
  };
  return (
    <div
      ref={box}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="who-title"
      className="who who-words"
      data-who={at}
      data-picked={picked ?? undefined}
    >
      <div className="who-stage" aria-hidden="true">
        {VISITOR_IDS.map((id) => (
          <div key={id} data-on={id === at || undefined}>
            <Picture id={id} doug />
          </div>
        ))}
      </div>
      <div className="who-list">
        <h2 id="who-title">Show me Pierce’s</h2>
        {VISITOR_IDS.map((id) => (
          <button
            key={id}
            data-on={id === at || undefined}
            onPointerEnter={(event) =>
              event.pointerType === "mouse" && point(id)
            }
            onFocus={(event) =>
              event.currentTarget.matches(":focus-visible") && point(id)
            }
            onClick={() => {
              point(id);
              pick(id);
            }}
          >
            {
              {
                design: "design work",
                data: "data work",
                runner: "running",
                all: "everything",
              }[id]
            }
          </button>
        ))}
        <p>{ANSWERS[at][1]}</p>
      </div>
    </div>
  );
}

/** C: no popup. Doug asks from his own tile, and the tiles around him answer as you point. */
export function AskTile({
  onPick,
  onPeek,
}: {
  onPick: (id: VisitorId) => void;
  onPeek: (id: VisitorId | null) => void;
}) {
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const peek = (id: VisitorId | null, wait: number) => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => onPeek(id), wait);
  };
  return (
    <section
      className="tile d-tile who-tile"
      data-hue="blue"
      data-tone="full"
      aria-label="Introduction"
    >
      <header>
        <img src="/images/doug-wave-3.png" alt="" draggable={false} />
        <h1>Hi! This is Pierce’s site. What did you come to see?</h1>
      </header>
      <div onPointerLeave={() => peek(null, 250)}>
        {VISITOR_IDS.map((id) => (
          <button
            key={id}
            data-who={id}
            onPointerEnter={(event) =>
              event.pointerType === "mouse" && peek(id, 160)
            }
            onClick={() => {
              clearTimeout(timer.current);
              onPick(id);
            }}
          >
            <span>{ANSWERS[id][0]}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

/** D: no popup. The choice stays at the bottom of the window. It asks once, then gets smaller. */
export function WhoBar({
  visitor,
  asking,
  onPick,
}: {
  visitor: VisitorId;
  asking: boolean;
  onPick: (id: VisitorId) => void;
}) {
  return (
    <div className="who-bar" data-asking={asking || undefined}>
      {asking && <h2>What did you come to see?</h2>}
      <div role="group" aria-label="Show me">
        {VISITOR_IDS.map((id) => (
          <button
            key={id}
            data-who={id}
            aria-pressed={!asking && visitor === id}
            onClick={() => onPick(id)}
          >
            {!asking && visitor === id && (
              <Check size={17} strokeWidth={3} aria-hidden="true" />
            )}
            {ANSWERS[id][0]}
          </button>
        ))}
      </div>
    </div>
  );
}
