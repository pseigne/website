// Every window in one list, beside the one that is open. Under 900 pixels it opens over it.
import type { Ref } from "react";
import { Link, useLocation } from "react-router-dom";
import { PanelLeftClose } from "lucide-react";
import { linkedinUrl, mailtoUrl } from "../data/links";
import { resumeUrl } from "../data/projects";
import { WINDOW_GROUPS, WINDOWS, type WindowId } from "./content";
import { SUMMARIES } from "./film/ends";

const ELSEWHERE = [
  ["GitHub", "https://github.com/pseigne"],
  ["LinkedIn", linkedinUrl],
  ["X", "https://x.com/KingSeigne"],
  ["Résumé", resumeUrl],
  ["Email", mailtoUrl],
];

export default function Sidebar({
  id,
  ref,
  onPick,
  onHide,
}: {
  id: WindowId;
  ref: Ref<HTMLElement>;
  onPick: () => void;
  onHide: () => void;
}) {
  const { state } = useLocation();
  return (
    <aside className="w-list" id="window-list" ref={ref}>
      <header>
        <h2>All projects</h2>
        <button onClick={onHide} aria-label="Hide all projects">
          <PanelLeftClose size={20} aria-hidden="true" />
        </button>
      </header>
      <nav aria-label="All projects">
        {WINDOW_GROUPS.map(([group, ids]) => (
          <section key={group}>
            <h3>{group}</h3>
            <ul>
              {ids.map((other) => (
                <li key={other}>
                  {/* Takes this window's place, so closing still goes to the homepage. */}
                  <Link
                    to={WINDOWS[other].path}
                    replace
                    state={state}
                    aria-current={other === id ? "page" : undefined}
                    onClick={onPick}
                  >
                    <img
                      src={`/projects/covers/small/${other}.webp`}
                      alt=""
                      width="48"
                      height="36"
                    />
                    {WINDOWS[other].short ?? SUMMARIES[other].title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
      <footer>
        {ELSEWHERE.map(([name, url]) => (
          <a
            key={name}
            href={url}
            target={url.startsWith("mailto:") ? undefined : "_blank"}
            rel="noreferrer"
          >
            {name}
          </a>
        ))}
      </footer>
    </aside>
  );
}
