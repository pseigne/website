import { Link } from "react-router-dom";
import { tools } from "../data/tools";

export default function ExperienceDock() {
  return (
    <ul className="tool-dock">
      {tools.map(({ id, name, color, box = 24, d }) => (
        <li key={id}>
          <Link
            to={`/languages/${name.toLowerCase()}`}
            state={{ fromPortfolio: true }}
            aria-label={`Explore ${name} projects`}
          >
            <svg
              className="tool-icon"
              viewBox={`0 0 ${box} ${box}`}
              aria-hidden="true"
              style={{ "--brand": color } as React.CSSProperties}
            >
              <path d={d} />
            </svg>
            <span>{name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
