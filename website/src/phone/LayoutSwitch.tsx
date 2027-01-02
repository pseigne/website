// The bar that switches between the phone mockups. It is not part of the design.
import { useEffect, useRef } from "react";
import {
  PHONE_LAYOUT_IDS,
  PHONE_LAYOUTS,
  pickPhoneLayout,
  usePhoneLayout,
} from "./layouts";

export default function LayoutSwitch() {
  const layout = usePhoneLayout();
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const on = bar.current!.querySelector<HTMLElement>("[aria-pressed=true]")!;
    bar.current!.scrollTo({
      left: on.offsetLeft - (bar.current!.clientWidth - on.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [layout]);
  return (
    <div
      ref={bar}
      className="ph-switch"
      role="group"
      aria-label="Phone layout mockups"
    >
      {PHONE_LAYOUT_IDS.map((id) => (
        <button
          key={id}
          aria-pressed={id === layout}
          onClick={() => {
            pickPhoneLayout(id);
            scrollTo(0, 0);
          }}
        >
          {PHONE_LAYOUTS[id].name}
        </button>
      ))}
    </div>
  );
}
