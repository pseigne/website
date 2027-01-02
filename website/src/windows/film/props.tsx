// What several of the films share: a browser window.
import type { ReactNode } from "react";

/** A browser window. */
export const Browser = ({
  url,
  children,
}: {
  url: string;
  children: ReactNode;
}) => (
  <div className="f-prop f-browser">
    <div className="f-bar">
      <i />
      <i />
      <i />
      <span>{url}</span>
    </div>
    <div className="f-view">{children}</div>
  </div>
);
