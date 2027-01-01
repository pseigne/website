/* eslint-disable react-refresh/only-export-components */
// The parts the tile designs share.
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import DetailIndicator from "../components/DetailIndicator";
import type { VisitorId } from "../board/visitors";

export type Hue =
  | "blue"
  | "green"
  | "red"
  | "orange"
  | "purple"
  | "teal"
  | "indigo"
  | "yellow"
  | "gray";
/** full: strong color. soft: a pale tint. solid: the accent itself. dark: near black. */
export type Tone = "full" | "soft" | "solid" | "dark";

/** What the introduction needs from the page it sits on. */
export type Controls = {
  visitor: VisitorId;
  onVisitor: (id: VisitorId) => void;
  onDoug: () => void;
  themeButton: ReactNode;
};
export type Design = {
  id: string;
  name: string;
  /** What someone gets from it at a glance. */
  why: string;
  /** It has its own way to show more when the tile is bigger. See Room in more.tsx. */
  grows?: true;
  render: (controls: Controls) => ReactNode;
};

type ShellProps = {
  /** The design's own class, for its layout. */
  cls: string;
  hue: Hue;
  tone?: Tone;
  /** The page it opens. Without one it is a plain section with its own controls. */
  to?: string;
  /** What the link opens, or what the section is. */
  about: string;
  icon?: LucideIcon | string;
  label?: string;
  children: ReactNode;
};

export function Shell({
  cls,
  hue,
  tone = "full",
  to,
  about,
  icon: Icon,
  label,
  children,
}: ShellProps) {
  const className = `tile d-tile ${cls}`;
  const inside = (
    <>
      {label && (
        <span className="d-head">
          {typeof Icon === "string" ? (
            <img src={Icon} alt="" width="22" height="22" />
          ) : (
            Icon && <Icon size={20} strokeWidth={2} aria-hidden="true" />
          )}
          {label}
        </span>
      )}
      {to && <DetailIndicator />}
      {children}
    </>
  );
  return to ? (
    <Link
      className={className}
      data-hue={hue}
      data-tone={tone}
      to={to}
      state={{ fromPortfolio: true }}
      aria-label={`Explore ${about}`}
    >
      {inside}
    </Link>
  ) : (
    <section
      className={className}
      data-hue={hue}
      data-tone={tone}
      aria-label={about}
    >
      {inside}
    </section>
  );
}

/** A tile with its own controls. The rest of it still opens its page. */
export function Stage({
  cls,
  hue,
  tone = "full",
  to,
  about,
  children,
  ...events
}: ShellProps &
  Pick<
    HTMLAttributes<HTMLElement>,
    "onPointerDown" | "onPointerMove" | "onPointerLeave" | "onPointerCancel"
  >) {
  return (
    <section
      className={`tile d-tile d-stage ${cls}`}
      data-hue={hue}
      data-tone={tone}
      aria-label={about}
      {...events}
    >
      {to && (
        <Link
          className="d-whole"
          to={to}
          state={{ fromPortfolio: true }}
          aria-label={`Explore ${about}`}
        />
      )}
      {to && <DetailIndicator />}
      {children}
    </section>
  );
}

/** The one thing to read: a number or a few words, then a line, then a pill. */
export function Say({
  big,
  unit,
  lead,
  pill,
  size = "xl",
  children,
}: {
  big: ReactNode;
  unit?: string;
  lead?: string;
  pill?: string;
  size?: "xl" | "l" | "m";
  children?: ReactNode;
}) {
  return (
    <div className="d-say">
      <h2 className={`d-${size}`}>
        {lead && <small>{lead} </small>}
        {big}
        {unit && <small> {unit}</small>}
      </h2>
      {children && <p>{children}</p>}
      {pill && <span className="d-pill">{pill}</span>}
    </div>
  );
}

export const vars = (values: Record<`--${string}`, string | number>) =>
  values as CSSProperties;
export const times = <T,>(count: number, draw: (index: number) => T) =>
  Array.from({ length: count }, (_, index) => draw(index));
