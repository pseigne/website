// What a tile adds when it is pulled bigger than its usual size: the design keeps
// its shape, and the new room goes to a line and a few facts about the subject.
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { TILES, type TileId } from "../board/tiles";
import { emailAddress } from "../data/links";
import type { Hue, Tone } from "./kit";

type Fact = [big: string, label: string];
type More = {
  hue: Hue;
  tone?: Tone;
  to?: string;
  line: string;
  /** Most important first: a small panel only has room for the first one. */
  facts: Fact[];
};

/** Everything here also stands on the page the tile opens, or on the résumé. */
const MORE: Record<TileId, More> = {
  intro: {
    hue: "blue",
    to: "/about",
    line: "I like problems where the numbers, the design and the people all matter.",
    facts: [
      ["Neon.ai", "Associate engineer since June"],
      ["UVA", "Master’s student and runner"],
      ["Wisconsin", "Economics, class of 2026"],
    ],
  },
  photo: {
    hue: "red",
    tone: "solid",
    to: "/athletics",
    line: "With my coaches at the Wisconsin track, where I ran for four years.",
    facts: [
      ["Captain", "Cross country and track"],
      ["4 years", "Running for Wisconsin"],
      ["Now", "Running for UVA"],
    ],
  },
  education: {
    hue: "orange",
    tone: "dark",
    to: "/education",
    line: "Economics taught me to look at the data. Policy makes me ask who it affects.",
    facts: [
      ["2 minors", "Computer science, history"],
      ["Now", "Econometrics at UVA"],
      ["Dean’s List", "Three semesters"],
    ],
  },
  places: {
    hue: "green",
    line: "I grew up in Vermont and went to college in Wisconsin.",
    facts: [
      ["Virginia", "Charlottesville, since 2026"],
      ["Wisconsin", "Madison, 2022 to 2026"],
      ["Vermont", "Norwich, 2003 to 2022"],
    ],
  },
  athletics: {
    hue: "red",
    tone: "dark",
    to: "/athletics",
    line: "Division I cross country and track at Wisconsin, and now at UVA.",
    facts: [
      ["1500m", "NCAA First Round, 2024"],
      ["All-Big Ten", "And three team titles"],
      ["20+ hours", "Training every week"],
    ],
  },
  coder: {
    hue: "indigo",
    tone: "soft",
    to: "/projects/coder-cards",
    line: "I had the idea, built the prototype and made the frontend. One idea per tile.",
    facts: [
      ["September", "Launched at codercards.ai"],
      ["3 interns", "Built it at Neon.ai"],
      ["July", "First sketch, on paper"],
    ],
  },
  neon: {
    hue: "indigo",
    tone: "dark",
    to: "/projects/neon-ai",
    line: "Headlines you read in one glance, and color only where it has a job.",
    facts: [
      ["4 colors", "Each with one meaning"],
      ["Unbounded", "For every headline"],
      ["Geist", "For everything else"],
    ],
  },
  redesign: {
    hue: "indigo",
    tone: "dark",
    to: "/projects/neon-ai",
    line: "I started over from the ground up, mobile first. It’s in A/B testing now.",
    facts: [
      ["Thousands", "Of visitors a month"],
      ["6 looks", "Mocked up, one kept"],
      ["17 patents", "Inspired the blueprint grid"],
    ],
  },
  process: {
    hue: "purple",
    tone: "soft",
    to: "/projects/coder-cards",
    line: "The first drawing had every stat on one page. Each version cut it down.",
    facts: [
      ["July", "Sketched on paper"],
      ["August", "Became a bento grid"],
      ["September", "Shipped"],
    ],
  },
  songs: {
    hue: "blue",
    tone: "dark",
    to: "/projects/tiktok-song-duration",
    line: "Hits were already shrinking before 2018, so this doesn’t prove TikTok did it.",
    facts: [
      ["3:52", "Average hit through 2018"],
      ["3:17", "Average hit since 2019"],
      ["1,978", "Songs, compared by t-test"],
    ],
  },
  study: {
    hue: "green",
    to: "/projects/ncaa-performance-analysis",
    line: "Nothing I tested predicted who improved. Every link was close to zero.",
    facts: [
      ["< 0.03", "The strongest correlation"],
      ["7,105", "Athlete and event records"],
      ["151", "Schools"],
    ],
  },
  ballot: {
    hue: "red",
    tone: "soft",
    to: "/projects/resource-allocation-model",
    line: "Education predicts small donations best, nearly twice as well as income.",
    facts: [
      ["58 million", "Rows of donations"],
      ["3,097", "Counties, in four groups"],
      ["255", "Regressions compared"],
    ],
  },
  tracker: {
    hue: "orange",
    tone: "soft",
    to: "/projects/tfrrs-monitor",
    line: "I used to refresh these lists to see where the cutoff was. Now a script does.",
    facts: [
      ["Top 16", "Go to nationals indoors"],
      ["Top 48", "In each region, outdoors"],
      ["Nightly", "Python updates every event"],
    ],
  },
  syllabus: {
    hue: "teal",
    to: "/projects/syllabus-analyzer",
    line: "Drop in a syllabus. AI reads it, and you get the same clear page every time.",
    facts: [
      ["What if?", "See the grade you need"],
      ["Calendar", "Add every due date"],
      ["Contacts", "Save professors and TAs"],
    ],
  },
  methods: {
    hue: "teal",
    tone: "soft",
    line: "I pick the method after the question, and say what it can’t tell you.",
    facts: [
      ["Python", "Pandas and scikit-learn"],
      ["Stata, R", "For econometrics"],
      ["SQL", "And ArcGIS Pro for maps"],
    ],
  },
  paces: {
    hue: "yellow",
    to: "/projects/running-utilities",
    line: "The full calculator does any distance, on any size of track.",
    facts: [
      ["200m", "Indoor tracks work too"],
      ["9m", "Before lap one of a mile"],
      ["Weekly", "Mileage planner included"],
    ],
  },
  projects: {
    hue: "indigo",
    tone: "soft",
    to: "/links",
    line: "Websites, data studies and small tools, each with how I made it.",
    facts: [
      ["Web", "Coder Cards, Neon.ai, tracker"],
      ["Data", "Donors, runners, hit songs"],
      ["2021", "My first website, still up"],
    ],
  },
  tools: {
    hue: "blue",
    tone: "soft",
    line: "React for what you see, Python for what’s underneath.",
    facts: [
      ["Also", "TypeScript, SQL, R, Stata"],
      ["Design", "Framer and Photoshop"],
      ["Maps", "ArcGIS Pro"],
    ],
  },
  resume: {
    hue: "red",
    tone: "solid",
    to: "/resume",
    line: "Frontend design and statistics, with a hotel front desk along the way.",
    facts: [
      ["Neon.ai", "Associate engineer"],
      ["UVA", "Master’s, class of 2028"],
      ["Wisconsin", "Economics, class of 2026"],
    ],
  },
  socials: {
    hue: "purple",
    tone: "dark",
    line: "My code is on GitHub. For work, LinkedIn is the best way to reach me.",
    facts: [
      ["GitHub", "pseigne"],
      ["LinkedIn", "Pierce Seigne"],
      ["X", "KingSeigne"],
    ],
  },
  contact: {
    hue: "blue",
    tone: "dark",
    line: "Ask me about a project, a job or a race.",
    facts: [["Email", emailAddress]],
  },
  blog: {
    hue: "yellow",
    to: "/blog",
    line: "How things got made, and what I learned from them.",
    facts: [
      ["Coder Cards", "From sketch to live product"],
      ["This site", "What it is, and who I am"],
    ],
  },
};

/** How much of each side stays with the design. The rest is for the panel. */
const split = (size: number, home: number) =>
  size > home ? Math.max(home, Math.ceil(size / 2)) : size;

/** A tile on the homepage, with room for more about it. */
export function Room({
  id,
  w,
  h,
  children,
}: {
  id: TileId;
  w: number;
  h: number;
  children: ReactNode;
}) {
  const [, , homeW, homeH] = TILES[id].home;
  const { hue, tone = "full", to, line, facts } = MORE[id];
  const side = h > homeH ? "under" : w > homeW ? "beside" : undefined;
  const main = side === "under" ? split(h, homeH) : split(w, homeW);
  const all = side === "under" ? h : w;
  return (
    <div
      className="d-room"
      data-more={side}
      style={{ "--main": main, "--extra": all - main } as React.CSSProperties}
    >
      <div className="d-main">{children}</div>
      {side && (
        <div
          className={`tile d-tile d-more ${id === "ballot" ? "d-mapped" : ""}`}
          data-hue={hue}
          data-tone={tone}
        >
          <div>
            <p>{line}</p>
            <dl>
              {facts.map(([big, label]) => (
                <div key={big}>
                  <dt>{big}</dt>
                  <dd>{label}</dd>
                </div>
              ))}
            </dl>
          </div>
          {/* The design has the real link; this only makes the panel press the same. */}
          {to && (
            <Link
              className="d-whole"
              to={to}
              state={{ fromPortfolio: true }}
              tabIndex={-1}
              aria-hidden="true"
              draggable={false}
            />
          )}
        </div>
      )}
    </div>
  );
}
