// Where the themes can live. Each takes the place of the round button on the introduction.
import { useState } from "react";
import { X } from "lucide-react";
import { ThemeButton, ThemeCircle } from "../board/ThemePanel";
import { themeName, type ThemeId } from "../theme/cardTheme";
import { themeDots } from "../theme/look";
import type { LookState } from "../theme/useLook";

const SOME: ThemeId[] = ["classic", "track", "vermont", "uva", "tokyoNight"];

type Props = { look: LookState; open: boolean; onOpen: () => void };

function Circles({ look, ids }: { look: LookState; ids: ThemeId[] }) {
  return ids.map((id) => (
    <button
      key={id}
      type="button"
      className="o-circle"
      aria-label={themeName(id)}
      title={themeName(id)}
      aria-pressed={look.look.theme === id}
      onClick={() => {
        // Pressing the one that is on goes back to the site's own colors.
        const next = look.look.theme === id ? "classic" : id;
        look.change({ theme: next, before: null }, `${themeName(next)} theme`);
      }}
    >
      <ThemeCircle
        colors={themeDots(id, look.page)}
        checked={look.look.theme === id}
      />
    </button>
  ));
}
const All = ({ open, onOpen }: Omit<Props, "look">) => (
  <button
    type="button"
    className="theme-button o-all"
    aria-haspopup="dialog"
    aria-expanded={open}
    onClick={onOpen}
  >
    All themes
  </button>
);

/** Doug's other question, over the first one. */
export const DougAsks = ({ look, ...all }: Props) => (
  <div className="o-ask">
    <b>Want different colors?</b>
    <div>
      <Circles look={look} ids={SOME.slice(1)} />
    </div>
    <All {...all} />
  </div>
);

/** Colors down the side of the introduction, ready to press. */
export const SideColors = ({ look, open, onOpen }: Props) => (
  <div className="o-side">
    <ThemeButton look={look} open={open} onClick={onOpen} />
    <Circles look={look} ids={["track", "uva", "tokyoNight"]} />
  </div>
);

/** One question at the bottom of the page. It does not come back. */
export function OfferOnce({ look, ...all }: Props) {
  const [gone, setGone] = useState(false);
  if (gone) return null;
  return (
    <div className="o-offer" role="region" aria-label="Pick your colors">
      <img src="/images/doug-wave-3.png" alt="" />
      <b>Want different colors?</b>
      <div>
        <Circles look={look} ids={SOME} />
      </div>
      <All {...all} />
      <button
        type="button"
        className="o-close"
        aria-label="No thanks"
        onClick={() => setGone(true)}
      >
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

/** A named button that stays in the corner. */
export const FloatButton = ({ look, open, onOpen }: Props) => (
  <div className="o-float" data-open={open || undefined}>
    <ThemeButton look={look} open={open} onClick={onOpen} />
    <button type="button" tabIndex={-1} aria-hidden="true" onClick={onOpen}>
      Themes
    </button>
  </div>
);
