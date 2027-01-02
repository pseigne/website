import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { SHORT_NAMES, WINDOWS, type WindowId } from "./content";

/** The paper's two group averages, in seconds. 2018 belongs to the first group. */
export const BEFORE = 232.3;
export const AFTER = 197.5;
export const Actions = ({ id }: { id: WindowId }) => (
  <>
    {WINDOWS[id].actions.map(({ label, url }) => (
      <a
        key={url}
        className="w-action"
        href={url}
        target="_blank"
        rel="noreferrer"
      >
        {label} <ArrowUpRight size={18} aria-hidden="true" />
      </a>
    ))}
  </>
);

export const ProjectLink = ({ slug }: { slug: string }) => (
  <Link
    className="w-project"
    to={`/projects/${slug}`}
    state={{ fromPortfolio: true }}
  >
    {SHORT_NAMES[slug]} <ArrowUpRight size={17} aria-hidden="true" />
  </Link>
);
