// On a big screen: every phone layout side by side, each one a working phone.
import { PHONE_LAYOUT_IDS, PHONE_LAYOUTS } from "./layouts";
import "./phone.css";

export default function Compare() {
  return (
    <main id="main-content" tabIndex={-1} className="ph-compare">
      <h1>Phone layouts</h1>
      <div>
        {PHONE_LAYOUT_IDS.map((id) => (
          <figure key={id}>
            <figcaption>
              <h2>{PHONE_LAYOUTS[id].name}</h2>
              <p>{PHONE_LAYOUTS[id].about}</p>
            </figcaption>
            <iframe
              name={`phone-${id}`}
              src="./index.html#/"
              title={`${PHONE_LAYOUTS[id].name} layout`}
            />
          </figure>
        ))}
      </div>
    </main>
  );
}
