// Try colors on every final tile at once. Open it at /#/tiles/themes.
// Changes show on the homepage too, in this browser only. Copy puts them in words.
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import {
  Check,
  Copy,
  House,
  RotateCcw,
  Shuffle,
  TriangleAlert,
  Undo2,
} from "lucide-react";
import { ModeSwitch, ThemeCircle } from "../board/ThemePanel";
import { TILE_IDS, TILES, type Size, type TileId } from "../board/tiles";
import {
  LAYOUTS,
  VISITOR_IDS,
  VISITORS,
  type VisitorId,
} from "../board/visitors";
import {
  colorsOf,
  isTheme,
  pageColor,
  resolveTheme,
  SLOT_IDS,
  THEME_IDS,
  themeName,
  type PageMode,
  type Slot,
  type ThemeId,
} from "../theme/cardTheme";
import { checkTheme, shuffled } from "../theme/check";
import {
  canUndoEdit,
  editsIn,
  editsOf,
  editTheme,
  resetTheme,
  startDraft,
  undoEdit,
  useThemeEdits,
  type Color,
  type Shift,
} from "../theme/edits";
import { pageVars, slotOf, themeDots, tileVars } from "../theme/look";
import { contrast } from "../theme/readable";
import type { LookState } from "../theme/useLook";
import FinalTile from "./FinalTile";
import { OTHERS, PROJECTS, sizeOf } from "./finals";
import type { Controls } from "./kit";
import { useLiveTiles } from "./live";
import SizeSwitch from "./SizeSwitch";
import { GAP, SIZES, useTileSize } from "./useTileSize";
import "./themes-page.css";

const HEX = /^#[0-9a-f]{6}$/i;
const numberOf = (slot: Slot) => SLOT_IDS.indexOf(slot) + 1;
const FINALS: [TileId, ...Size][] = [
  ...PROJECTS.map((id): [TileId, ...Size] => [id, 2, 2]),
  ...OTHERS,
];
const homeSizes = new Map(FINALS.map(([id, w, h]) => [id, [w, h] as Size]));

/** Everything changed in a theme, in words that can go into cardTheme.ts. */
function describe(id: ThemeId) {
  if (id === "classic") return "";
  const { from, wears = {}, shift } = editsOf(id);
  const lines = (["light", "dark"] as const).flatMap((mode) => {
    const { colors = {}, page } = editsIn(id, mode);
    const all = shift || from;
    const some = SLOT_IDS.flatMap((slot) => {
      if (!colors[slot] && !all) return [];
      const { bg, ink, accent } = colorsOf(id, slot, mode);
      return `Color ${numberOf(slot)} (${slot}): tile ${bg}, text ${ink}, accent ${accent}`;
    });
    if (page || all) some.push(`Page: ${pageColor(id, mode)}`);
    return some.length ? [`In ${mode} mode`, ...some] : [];
  });
  for (const [tile, slot] of Object.entries(wears) as [TileId, Slot][])
    lines.push(
      `${TILES[tile].name} (${tile}) wears color ${numberOf(slot)} (${slot})`,
    );
  return [
    `${themeName(id)}${from ? `, started from ${themeName(from)}` : ""}`,
    ...lines,
  ].join("\n");
}

/** A color: the picker, its hex, and a way back to the one that is worked out. */
function ColorField({
  label,
  note,
  value,
  onChange,
  onAuto,
}: {
  label: string;
  note?: string;
  value: string;
  onChange: (color: string) => void;
  /** Left out while nothing was picked by hand. */
  onAuto?: () => void;
}) {
  const [typed, setTyped] = useState<string | null>(null);
  return (
    <div className="tl-color">
      <input
        type="color"
        aria-label={`${label} color`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <span>
        <b>{label}</b>
        {note && <small>{note}</small>}
      </span>
      {onAuto && (
        <button
          className="tl-auto"
          aria-label={`${label}: go back to automatic`}
          onClick={onAuto}
        >
          Auto
        </button>
      )}
      <input
        type="text"
        aria-label={`${label} hex`}
        spellCheck={false}
        maxLength={7}
        value={typed ?? value.toUpperCase()}
        onChange={(event) => {
          const next = event.target.value.trim();
          setTyped(next);
          const hex = next.startsWith("#") ? next : `#${next}`;
          if (HEX.test(hex)) onChange(hex.toLowerCase());
        }}
        onBlur={() => setTyped(null)}
      />
    </div>
  );
}

const SLIDERS: {
  key: keyof Shift;
  name: string;
  min: number;
  max: number;
  step: number;
  rest: number;
}[] = [
  { key: "hue", name: "Hue", min: -180, max: 180, step: 2, rest: 0 },
  { key: "strength", name: "Strength", min: 0, max: 1.6, step: 0.02, rest: 1 },
  { key: "light", name: "Lightness", min: -0.2, max: 0.2, step: 0.01, rest: 0 },
];

/** Draws its content `width` wide, and shrinks it to fit. */
function Fit({
  width,
  children,
  label,
  still,
}: {
  width: number;
  children: ReactNode;
  label?: string;
  /** A picture only: nothing in it can be pressed. */
  still?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(width * 0.7);
  useEffect(() => {
    const watch = new ResizeObserver(([{ contentRect }]) =>
      setRoom(contentRect.width),
    );
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);
  return (
    <div className="tl-fit" ref={box}>
      <div
        role={still ? "img" : undefined}
        aria-label={still ? label : undefined}
        style={{ zoom: room / width, width }}
      >
        <div inert={still}>{children}</div>
      </div>
    </div>
  );
}

const VIEWS = ["Homepage", "Every tile", "Every theme"] as const;
type View = (typeof VIEWS)[number];
function Switch<T extends string>({
  label,
  options,
  value,
  onPick,
}: {
  label: string;
  options: readonly (readonly [id: T, name: string])[];
  value: T;
  onPick: (id: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="size-switch">
      {options.map(([id, name]) => (
        <button key={id} aria-pressed={id === value} onClick={() => onPick(id)}>
          {name}
        </button>
      ))}
    </div>
  );
}

export default function Themes({ look }: { look: LookState }) {
  "use no memo"; // The theme functions read edits.ts, which the compiler can't see change.
  const { wide, tall, width } = useTileSize(1280);
  useLiveTiles();
  useThemeEdits();
  // The bar's links keep the scroll position of the page before.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const { theme, page, mode, setMode, setPreview } = look;
  const [view, setView] = useState<View>("Homepage");
  const [visitor, setVisitor] = useState<VisitorId>("all");
  const [size, setSize] = useState(SIZES[0]);
  const [one, setOne] = useState<TileId | "home">("home");
  const [slot, setSlot] = useState<Slot>("lilac");
  const [copied, setCopied] = useState(false);
  const [text, setText] = useState<string | null>(null);
  const shown: View = !wide && view === "Homepage" ? "Every tile" : view;

  const themes: ThemeId[] = [...THEME_IDS];
  if (isTheme("draft")) themes.push("draft");
  const pick = (id: ThemeId) => {
    setPreview(null);
    setText(null);
    if (id !== look.look.theme)
      look.change({ theme: id, before: null }, `${themeName(id)} theme`);
  };
  const edit = editsOf(theme);
  const changed = Object.keys(edit).some((key) => key !== "from");
  const own = theme === "classic" ? null : theme;
  const colors = own && resolveTheme(own, page)!;
  const other: PageMode = page === "dark" ? "light" : "dark";
  const problems = [
    ...checkTheme(theme, page).map((problem) => ({ ...problem, mode: page })),
    ...checkTheme(theme, other).map(({ slot, text }) => ({
      slot,
      text: `In ${other} mode: ${text}`,
      mode: other,
    })),
  ];
  /** What was changed by hand in the version on show. */
  const mine = editsIn(theme, page);
  const [colorsKey, pageKey] =
    page === "dark"
      ? (["darkColors", "darkPage"] as const)
      : (["colors", "page"] as const);

  const setColor = (part: keyof Color, value?: string) => {
    const next: Color = { ...mine.colors?.[slot], [part]: value };
    if (value === undefined) delete next[part];
    const all = { ...mine.colors, [slot]: next };
    if (!Object.keys(next).length) delete all[slot];
    editTheme(theme, `${page} ${slot} ${part}`, { [colorsKey]: all });
  };
  const wear = (tile: TileId, next: Slot) => {
    const wears = { ...edit.wears, [tile]: next };
    if (TILES[tile].slot === next) delete wears[tile];
    editTheme(theme, `wears ${tile} ${next}`, { wears });
    setSlot(next);
  };
  const controls: Controls = {
    visitor,
    onVisitor: setVisitor,
    onDoug: () => {},
    themeButton: null,
  };
  const copy = async () => {
    const words = describe(theme);
    try {
      await navigator.clipboard.writeText(words);
      setText(null);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Not allowed here: show the words to copy by hand.
      setText(words);
    }
  };

  /** How wide a tile of so many cells is. */
  const cells = (w: number) => ((width + GAP) / 6) * w - GAP;
  const row = { "--row": `${(tall - GAP) / 2}px` } as CSSProperties;
  const tiles = look.tiles;
  /** One kind of visitor's homepage. Its own variables, so that it can show any theme. */
  const home = (id: ThemeId, wearing = tiles, vars?: CSSProperties) => (
    <div className="tl-home" style={{ ...row, ...vars }}>
      {(Object.entries(LAYOUTS[visitor]) as [TileId, number[]][]).map(
        ([tile, [x, y, w, h]]) => (
          <div
            key={tile}
            style={{ gridArea: `${y + 1} / ${x + 1} / span ${h} / span ${w}` }}
            onClickCapture={(event) => open(event, id, tile)}
          >
            <FinalTile
              id={tile}
              size={[w, h]}
              wide
              colors={wearing[tile]}
              controls={controls}
            />
          </div>
        ),
      )}
    </div>
  );
  /** Pressing a tile picks the color it wears, where it would open its window on the homepage. */
  const open = (event: React.MouseEvent, id: ThemeId, tile: TileId) => {
    if (!(event.target as Element).closest("a")) return;
    event.preventDefault();
    event.stopPropagation();
    const wearing = slotOf(id, tile);
    if (wearing) setSlot(wearing);
  };
  /** A theme's variables for part of the page. Classic has none, so it clears this theme's. */
  const varsFor = (id: ThemeId) => {
    const cleared = Object.fromEntries(
      TILE_IDS.flatMap((tile) =>
        ["", "-ink", "-hi"].map((part) => [`--of-${tile}${part}`, "initial"]),
      ),
    );
    return { ...cleared, ...pageVars(id, page) } as CSSProperties;
  };

  return (
    <main id="main-content" tabIndex={-1} className="library tl">
      <div className="tl-panel" role="region" aria-label="Theme tools">
        <h1>Themes</h1>
        <div className="tl-themes" role="group" aria-label="Theme">
          {themes.map((id) => (
            <button
              key={id}
              aria-pressed={id === theme}
              onClick={() => pick(id)}
            >
              <ThemeCircle
                colors={themeDots(id, page)}
                checked={id === theme}
              />
              <span>{themeName(id)}</span>
            </button>
          ))}
        </div>
        {own && colors ? (
          <>
            <section aria-label="Colors">
              <h2>Nine colors in {page} mode</h2>
              <div className="tl-slots">
                {SLOT_IDS.map((id) => (
                  <button
                    key={id}
                    aria-pressed={id === slot}
                    aria-label={`Color ${numberOf(id)}`}
                    style={{
                      background: colors.slots[id].bg,
                      color: colors.slots[id].ink,
                    }}
                    onClick={() => setSlot(id)}
                  >
                    Aa
                    <i style={{ background: colors.slots[id].accent }} />
                  </button>
                ))}
              </div>
              <ColorField
                label="Tile"
                value={colors.slots[slot].bg}
                onChange={(color) => setColor("bg", color)}
                onAuto={
                  mine.colors?.[slot]?.bg ? () => setColor("bg") : undefined
                }
              />
              <ColorField
                label="Text"
                note={`${contrast(colors.slots[slot].ink, colors.slots[slot].bg).toFixed(1)} contrast`}
                value={colors.slots[slot].ink}
                onChange={(color) => setColor("ink", color)}
                onAuto={
                  mine.colors?.[slot]?.ink ? () => setColor("ink") : undefined
                }
              />
              <ColorField
                label="Accent"
                note={`${contrast(colors.slots[slot].accent, colors.slots[slot].bg).toFixed(1)} contrast`}
                value={colors.slots[slot].accent}
                onChange={(color) => setColor("accent", color)}
                onAuto={
                  mine.colors?.[slot]?.accent
                    ? () => setColor("accent")
                    : undefined
                }
              />
              <p className="tl-worn">
                On{" "}
                {TILE_IDS.filter((id) => slotOf(theme, id) === slot)
                  .map((id) => TILES[id].name)
                  .join(", ") || "no tile"}
              </p>
              <ColorField
                label="Page"
                value={pageColor(own, page)}
                onChange={(color) =>
                  editTheme(theme, `${page} page`, { [pageKey]: color })
                }
                onAuto={
                  mine.page
                    ? () =>
                        editTheme(theme, `${page} page auto`, {
                          [pageKey]: undefined,
                        })
                    : undefined
                }
              />
            </section>
            <section aria-label="All colors at once">
              <h2>All at once</h2>
              {SLIDERS.map(({ key, name, min, max, step, rest }) => (
                <label key={key} className="tl-slider">
                  {name}
                  <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={edit.shift?.[key] ?? rest}
                    onChange={(event) =>
                      editTheme(theme, key, {
                        shift: {
                          ...edit.shift,
                          [key]: Number(event.target.value),
                        },
                      })
                    }
                  />
                </label>
              ))}
              <button
                className="bar-button"
                onClick={() =>
                  editTheme(theme, `shuffle ${Math.random()}`, {
                    wears: shuffled(theme),
                  })
                }
              >
                <Shuffle size={15} aria-hidden="true" />
                Shuffle which tile wears what
              </button>
            </section>
            <section className="tl-check" aria-live="polite">
              {problems.length === 0 ? (
                <p data-good>
                  <Check size={17} aria-hidden="true" />
                  Every color can be read, and no neighbors match.
                </p>
              ) : (
                <ul>
                  {problems.map((problem) => (
                    <li key={problem.text}>
                      <button
                        onClick={() => {
                          if (problem.slot) setSlot(problem.slot);
                          if (problem.mode !== page) setMode(problem.mode);
                        }}
                      >
                        <TriangleAlert size={17} aria-hidden="true" />
                        {problem.text}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        ) : (
          <p className="tl-classic">
            In Classic every tile keeps the colors it was designed with, so
            there is nothing to change here. Pick another theme, or start your
            own.
          </p>
        )}
        <div className="tl-actions">
          <button
            className="bar-button"
            disabled={!canUndoEdit()}
            onClick={undoEdit}
          >
            <Undo2 size={15} aria-hidden="true" />
            Undo
          </button>
          <button
            className="bar-button"
            disabled={!changed}
            onClick={() => resetTheme(theme)}
          >
            <RotateCcw size={15} aria-hidden="true" />
            Reset
          </button>
          <button
            className="bar-button"
            disabled={!changed && !edit.from}
            onClick={copy}
          >
            {copied ? (
              <Check size={15} aria-hidden="true" />
            ) : (
              <Copy size={15} aria-hidden="true" />
            )}
            {copied ? "Copied" : "Copy changes"}
          </button>
          {theme !== "draft" && (
            <button
              className="bar-button"
              onClick={() => {
                startDraft(own ?? "track");
                pick("draft");
              }}
            >
              {isTheme("draft") ? "Start my draft over" : "Start my own"}
            </button>
          )}
        </div>
        {text !== null && (
          <textarea
            className="tl-text"
            aria-label="Your changes"
            readOnly
            autoFocus
            rows={8}
            value={text}
            onFocus={(event) => event.target.select()}
          />
        )}
      </div>

      <div className="tl-stage">
        <header>
          <Switch
            label="View"
            options={VIEWS.filter((name) => wide || name !== "Homepage").map(
              (name) => [name, name] as const,
            )}
            value={shown}
            onPick={setView}
          />
          <span className="tl-side">
            <ModeSwitch mode={mode} onPick={setMode} />
            <Link className="bar-button" to="/tiles">
              Final tiles
            </Link>
            <Link className="bar-button" to="/">
              <House size={16} aria-hidden="true" />
              Homepage
            </Link>
          </span>
        </header>
        <div className="tl-options">
          {shown === "Every theme" && (
            <label>
              Show
              <select
                value={one}
                onChange={(event) =>
                  setOne(event.target.value as TileId | "home")
                }
              >
                {wide && <option value="home">The whole homepage</option>}
                {FINALS.map(([id]) => (
                  <option key={id} value={id}>
                    {TILES[id].name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {shown === "Every tile" && wide && (
            <SizeSwitch size={size} onSize={setSize} />
          )}
          {(shown === "Homepage" ||
            (shown === "Every theme" && wide && one === "home")) && (
            <Switch
              label="Visitor"
              options={VISITOR_IDS.map((id) => [id, VISITORS[id].short])}
              value={visitor}
              onPick={setVisitor}
            />
          )}
        </div>

        {shown === "Homepage" && <Fit width={width}>{home(theme)}</Fit>}

        {shown === "Every tile" && (
          <Fit width={width}>
            <div className="wall tl-wall" data-named style={row}>
              {FINALS.map(([id, ...start]) => {
                const [w, h] = sizeOf(id, start, wide ? size[1] : null);
                const wearing = slotOf(theme, id);
                return (
                  <figure
                    key={id}
                    data-w={w}
                    data-h={h}
                    aria-label={TILES[id].name}
                  >
                    <div
                      className="tl-tile"
                      onClickCapture={(event) => open(event, theme, id)}
                    >
                      <FinalTile
                        id={id}
                        size={[w, h]}
                        wide={wide}
                        colors={tiles[id]}
                        controls={controls}
                      />
                    </div>
                    <figcaption>
                      <span>{TILES[id].name}</span>
                      {colors && wearing && (
                        <span
                          className="tl-wears"
                          role="group"
                          aria-label={`Color of ${TILES[id].name}`}
                        >
                          {SLOT_IDS.map((option) => (
                            <button
                              key={option}
                              aria-label={`Color ${numberOf(option)}`}
                              aria-pressed={option === wearing}
                              style={{ background: colors.slots[option].bg }}
                              onClick={() => wear(id, option)}
                            />
                          ))}
                        </span>
                      )}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </Fit>
        )}

        {shown === "Every theme" && (
          <div
            className="tl-all"
            data-home={(wide && one === "home") || undefined}
          >
            {themes.map((id) => {
              const vars = varsFor(id);
              const wearing = tileVars(id, page);
              const draw = (which: TileId, room: Size) => (
                <FinalTile
                  id={which}
                  size={room}
                  wide={wide}
                  colors={wearing[which]}
                  controls={controls}
                />
              );
              const tile = one === "home" ? (wide ? null : "coder") : one;
              const [w, h] = tile ? homeSizes.get(tile)! : [0, 0];
              return (
                <figure key={id} style={vars}>
                  {tile ? (
                    <div
                      className="tl-one"
                      data-w={w}
                      onClickCapture={(event) => open(event, id, tile)}
                    >
                      {wide ? (
                        <Fit width={cells(w)}>
                          <div
                            className="tl-home"
                            style={{
                              gridTemplate: `${(h * (tall + GAP)) / 2 - GAP}px / 1fr`,
                            }}
                          >
                            {draw(tile, [w, h])}
                          </div>
                        </Fit>
                      ) : (
                        draw(tile, [w, h])
                      )}
                    </div>
                  ) : (
                    <Fit
                      width={width}
                      still
                      label={`The homepage in ${themeName(id)}`}
                    >
                      {home(id, wearing)}
                    </Fit>
                  )}
                  <figcaption>
                    <button onClick={() => pick(id)}>
                      {themeName(id)}
                      {id === theme && <Check size={16} aria-hidden="true" />}
                    </button>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
