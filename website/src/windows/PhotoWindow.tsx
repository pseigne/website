// The window for the photo tile: the photo, and a few words about it.
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { bringBack, popBack, popOut } from "../motion";
import { isBeside, useSheet } from "../sheet";
import "./windows.css";
import "../sheet.css";
import "./photo.css";

const PHOTOS = [
  {
    src: "/images/pierce.webp",
    name: "My coaches",
    alt: "Pierce holding flowers between two Wisconsin coaches on the track, with Bucky Badger walking up from the left",
    title: "Me and my coaches",
    text: "This is me with my coaches on the track at Wisconsin, where I ran for four years.",
  },
  {
    src: "/images/pierce-bucky.webp",
    name: "With Bucky",
    alt: "Bucky Badger with his arm around the group of Pierce and two Wisconsin coaches",
    title: "Bucky joined us",
    text: "Bucky Badger, Wisconsin’s mascot, got in the next one with us.",
  },
];

export default function PhotoWindow({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const sheet = useRef<HTMLElement>(null);
  const gone = useRef(false);
  const closing = useRef(false);
  const [at, setAt] = useState(0);
  const close = (speed = 0) => {
    if (closing.current) return;
    closing.current = true;
    popBack(
      dialog.current!,
      sheet.current!,
      () => {
        // The browser's back button may have closed it already.
        if (!gone.current) onClose();
      },
      "photo",
      false,
      speed,
    );
  };
  const next = () => setAt((at + 1) % PHOTOS.length);
  useSheet(dialog, close, next);
  useEffect(() => {
    gone.current = false;
    const element = dialog.current!;
    const trigger = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    popOut(element, sheet.current!, "photo");
    element
      .querySelector<HTMLElement>("#photo-title")!
      .focus({ preventScroll: true });
    return () => {
      gone.current = true;
      element.close();
      bringBack();
      document.body.style.overflow = overflow;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className="w-dialog p-dialog"
      aria-labelledby="photo-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (
          event.target === dialog.current ||
          isBeside(dialog.current!, event.clientX, event.clientY)
        )
          close();
      }}
      onKeyDown={(event) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        next();
      }}
    >
      <figure className="p-sheet" ref={sheet}>
        <i className="sheet-grab" />
        <button className="w-close" onClick={() => close()} aria-label="Close">
          <X size={20} aria-hidden="true" />
        </button>
        {/* The buttons under it do the same for a keyboard. */}
        <div className="p-photo" onClick={next}>
          {PHOTOS.map(({ src, alt }, i) => (
            <img
              key={src}
              src={src}
              alt={alt}
              aria-hidden={i !== at}
              data-on={i === at || undefined}
              width="1200"
              height="800"
              draggable={false}
            />
          ))}
        </div>
        <figcaption>
          <div aria-live="polite">
            <h1 id="photo-title" tabIndex={-1}>
              {PHOTOS[at].title}
            </h1>
            <p>{PHOTOS[at].text}</p>
          </div>
          <div className="photo-picks" role="group" aria-label="Photos">
            {PHOTOS.map(({ src, name }, i) => (
              <button
                key={src}
                aria-pressed={i === at}
                aria-label={name}
                onClick={() => setAt(i)}
              >
                <img src={src} alt="" draggable={false} />
              </button>
            ))}
          </div>
        </figcaption>
      </figure>
    </dialog>
  );
}
