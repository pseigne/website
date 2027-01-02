// The homepage with a strip on top to switch between the choices.
import { useState } from "react";
import { Link } from "react-router-dom";
import Home from "../pages/Home";
import type { LookState } from "../theme/useLook";
import { MORES, PLACES, type Choices } from "./choices";
import "./options.css";

export default function Options({ look }: { look: LookState }) {
  const [choices, setChoices] = useState<Choices>({
    place: "side",
    more: "scroll",
  });
  const group = <T extends string>(
    name: string,
    options: readonly (readonly [T, string, string])[],
    value: T,
    pick: (id: T) => void,
  ) => (
    <label title={options.find(([id]) => id === value)![2]}>
      <span>{name}</span>
      <select
        value={value}
        onChange={(event) => {
          pick(event.target.value as T);
          window.scrollTo(0, 0);
        }}
      >
        {options.map(([id, label]) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <>
      <div
        className="o-strip"
        data-more={choices.more}
        role="region"
        aria-label="Options"
      >
        {group("Themes", PLACES, choices.place, (place) =>
          setChoices({ ...choices, place }),
        )}
        {group("More tiles", MORES, choices.more, (more) =>
          setChoices({ ...choices, more }),
        )}
        <p>
          {PLACES.find(([id]) => id === choices.place)![2]}{" "}
          {MORES.find(([id]) => id === choices.more)![2]}
        </p>
        <Link className="bar-button" to="/">
          Homepage
        </Link>
      </div>
      <Home key={choices.more} look={look} choices={choices} />
    </>
  );
}
