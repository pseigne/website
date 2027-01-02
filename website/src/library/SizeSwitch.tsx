import { SIZES, type TileSize } from "./useTileSize";

/** Shows every tile on a library page at one size. */
export default function SizeSwitch({
  size,
  onSize,
}: {
  size: TileSize;
  onSize: (size: TileSize) => void;
}) {
  return (
    <div role="group" aria-label="Tile size" className="size-switch">
      {SIZES.map((option) => (
        <button
          key={option[0]}
          aria-pressed={option === size}
          onClick={() => onSize(option)}
        >
          {option[0]}
        </button>
      ))}
    </div>
  );
}
