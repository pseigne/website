// The race video as single frames, so that scrolling can play it in both directions.
// Each file holds one clip: how many frames, their sizes in bytes, then the frames as AVIF.
// They come from images/athletics.mp4 at its full size, with a little less color.
const CLIPS = {
  start: { from: 1.7, fps: 12 },
  trophy: { from: 5.97, fps: 12 },
  flags: { from: 20.4, fps: 10 },
  race: { from: 11.25, fps: 14 },
  woods: { from: 26, fps: 12 },
};
export type Clip = keyof typeof CLIPS;
const NAMES = Object.keys(CLIPS) as Clip[];
const FOLDER = "/projects/athletics/";
/** Decoded frames are about 2 MB each, so only the ones near the scroll are kept. */
const KEEP = 40;
const AHEAD = 7;

export class Footage {
  private packs: Partial<Record<Clip, Blob[]>> = {};
  private stills: Partial<Record<Clip, HTMLImageElement>> = {};
  private frames = new Map<string, ImageBitmap>();
  private busy = new Set<string>();
  private last: Partial<Record<Clip, number>> = {};
  private stop = new AbortController();
  private wake: () => void;

  constructor(wake: () => void) {
    this.wake = wake;
    void this.load();
  }
  private async load() {
    for (const name of NAMES) {
      try {
        const file = await fetch(`${FOLDER}${name}.bin`, {
          signal: this.stop.signal,
        });
        if (!file.ok) continue;
        const data = await file.arrayBuffer();
        const count = new DataView(data).getUint32(0, true);
        const sizes = new Uint32Array(data, 4, count);
        let at = 4 + count * 4;
        this.packs[name] = Array.from(sizes, (size) => {
          at += size;
          return new Blob([data.slice(at - size, at)], { type: "image/avif" });
        });
        this.wake();
      } catch {
        // The still of the clip is shown instead.
        if (this.stop.signal.aborted) return;
      }
    }
  }
  private decode(name: Clip, i: number) {
    const key = name + i;
    const blob = this.packs[name]?.[i];
    if (!blob || this.frames.has(key) || this.busy.has(key)) return;
    if (this.busy.size > 5) return;
    this.busy.add(key);
    createImageBitmap(blob)
      .then((frame) => {
        if (this.stop.signal.aborted) return frame.close();
        this.frames.set(key, frame);
        for (const [old, oldFrame] of this.frames) {
          if (this.frames.size <= KEEP) break;
          oldFrame.close();
          this.frames.delete(old);
        }
        this.wake();
      })
      .catch(() => {
        // No AVIF here. Only the stills are used.
        delete this.packs[name];
      })
      .finally(() => this.busy.delete(key));
  }
  /** The picture at a second of the video, or the nearest one that is ready. */
  at(name: Clip, second: number): CanvasImageSource | null {
    const { from, fps } = CLIPS[name];
    const pack = this.packs[name];
    if (pack) {
      const i = Math.max(
        0,
        Math.min(pack.length - 1, Math.round((second - from) * fps)),
      );
      const way = i < (this.last[name] ?? i) ? -1 : 1;
      this.last[name] = i;
      for (let n = 0; n < AHEAD; n++) this.decode(name, i + n * way);
      this.decode(name, i - way);
      for (let n = 0; n < pack.length; n++)
        for (const key of [name + (i - n), name + (i + n)]) {
          const frame = this.frames.get(key);
          if (!frame) continue;
          // Used last, so thrown away last.
          this.frames.delete(key);
          this.frames.set(key, frame);
          return frame;
        }
    }
    const image = (this.stills[name] ??= this.still(name));
    return image.complete && image.naturalWidth ? image : null;
  }
  private still(name: Clip) {
    const image = new Image();
    image.onload = this.wake;
    image.src = `${FOLDER}${name}.webp`;
    return image;
  }
  close() {
    this.stop.abort();
    this.frames.forEach((frame) => frame.close());
    this.frames.clear();
  }
}
