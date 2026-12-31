// The race videos, which play by themselves. Each one is a few shots from images/athletics.mp4
// cut together, and goes around for as long as its scene is on.
type Shot = {
  /** Seconds. */
  long: number;
  /** Where I am in the picture, or what to keep in view, as the shot starts and ends. */
  fx: [number, number];
  fy: number;
};
const REELS = {
  // The start of a track race, a cross country start, me in the 1500m, a cross country race
  start: [
    { long: 3.1, fx: [0.14, 0.2], fy: 0.45 },
    { long: 1.75, fx: [0.5, 0.5], fy: 0.6 },
    { long: 1.9, fx: [0.36, 0.52], fy: 0.36 },
    { long: 2.1, fx: [0.55, 0.55], fy: 0.55 },
  ],
  // Two of the teams
  teams: [
    { long: 2.55, fx: [0.44, 0.44], fy: 0.29 },
    { long: 3, fx: [0.44, 0.44], fy: 0.36 },
  ],
  race: [
    { long: 1.8, fx: [0.2, 0.52], fy: 0.36 },
    { long: 1.1, fx: [0.48, 0.46], fy: 0.45 },
    { long: 1.6, fx: [0.45, 0.62], fy: 0.36 },
  ],
  // Me before a race and in two of them
  mile: [
    { long: 1.5, fx: [0.52, 0.5], fy: 0.36 },
    { long: 1.5, fx: [0.5, 0.56], fy: 0.4 },
    { long: 1.6, fx: [0.25, 0.35], fy: 0.42 },
  ],
  // Three cross country races
  woods: [
    { long: 3.5, fx: [0.62, 0.68], fy: 0.4 },
    { long: 2.3, fx: [0.55, 0.55], fy: 0.55 },
    { long: 2.45, fx: [0.5, 0.5], fy: 0.6 },
  ],
} satisfies Record<string, Shot[]>;
export type Clip = keyof typeof REELS;
export const CLIPS = Object.keys(REELS) as Clip[];
const FOLDER = "/projects/athletics/";

export class Footage {
  private videos: Record<Clip, HTMLVideoElement>;
  private stills = {} as Record<Clip, HTMLImageElement>;
  private seen = new Set<Clip>();
  private playing: boolean;

  /** `box` holds the videos, since some browsers only play one that is on the page. */
  constructor(box: HTMLElement, wake: () => void, playing: boolean) {
    this.playing = playing;
    this.videos = Object.fromEntries(
      CLIPS.map((name) => {
        const still = new Image();
        still.onload = wake;
        still.src = `${FOLDER}${name}.webp`;
        this.stills[name] = still;
        const video = document.createElement("video");
        video.muted = video.loop = video.playsInline = true;
        video.preload = playing ? "auto" : "none";
        video.onloadeddata = wake;
        for (const type of ["mp4", "webm"]) {
          const source = document.createElement("source");
          source.src = `${FOLDER}${name}.${type}`;
          source.type = `video/${type}`;
          video.append(source);
        }
        box.append(video);
        return [name, video];
      }),
    ) as Record<Clip, HTMLVideoElement>;
  }
  /** The picture to draw now, or null while nothing has loaded. */
  at(name: Clip) {
    const video = this.videos[name];
    this.seen.add(name);
    if (this.playing && video.paused)
      // If the browser won't play it, the still is shown.
      video.play().catch(() => {});
    const shots: Shot[] = REELS[name];
    let second = video.currentTime;
    let shot = 0;
    while (shot < shots.length - 1 && second >= shots[shot].long)
      second -= shots[shot++].long;
    const { long, fx, fy } = shots[shot];
    const still = this.stills[name];
    const picture =
      video.readyState >= 2 ? video : still.naturalWidth ? still : null;
    const along = Math.min(1, second / long);
    return (
      picture && {
        picture,
        shot,
        second,
        fx: fx[0] + (fx[1] - fx[0]) * along,
        fy,
      }
    );
  }
  /** Stops the ones that were not drawn this time. True while one is playing. */
  rest() {
    for (const name of CLIPS) {
      const video = this.videos[name];
      if (this.seen.has(name) || video.paused) continue;
      video.pause();
      video.currentTime = 0;
    }
    const busy = this.playing && this.seen.size > 0;
    this.seen.clear();
    return busy;
  }
  close() {
    for (const video of Object.values(this.videos)) {
      video.pause();
      video.remove();
    }
  }
}
