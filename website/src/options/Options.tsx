// The homepage with a strip on top to switch between the places for the themes.
import { useState } from "react";
import { Link } from "react-router-dom";
import Home from "../pages/Home";
import type { LookState } from "../theme/useLook";
import { PLACES, type Place } from "./choices";
import "./options.css";

export default function Options({ look }: { look: LookState }) {
  const [place, setPlace] = useState<Place>("side");
  return (
    <>
      <div className="o-strip" role="region" aria-label="Options">
        <label>
          <span>Themes</span>
          <select
            value={place}
            onChange={(event) => {
              setPlace(event.target.value as Place);
              window.scrollTo(0, 0);
            }}
          >
            {PLACES.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <p>{PLACES.find(([id]) => id === place)![2]}</p>
        <Link className="bar-button" to="/">
          Homepage
        </Link>
      </div>
      <Home look={look} place={place} />
    </>
  );
}
