// Direction 2: a small board of tiles, one fact each, all visible at once.
import type { ReactNode } from "react";
import { Actions, CardFlip, Courses, ProjectLink, SongChart } from "./parts";
import {
  CLASS_PROJECTS,
  uva,
  VERSIONS,
  WINDOWS,
  wisconsin,
  type WindowId,
} from "./content";
import { School } from "./Opened";

const Box = ({
  area,
  tone = "soft",
  children,
}: {
  area: string;
  tone?: "soft" | "full" | "solid" | "dark" | "photo";
  children: ReactNode;
}) => (
  <section className="w-box" data-tone={tone} style={{ gridArea: area }}>
    {children}
  </section>
);

function Songs() {
  return (
    <>
      <Box area="main" tone="dark">
        <SongChart />
      </Box>
      <Box area="a" tone="full">
        <h2>3:52 to 3:17</h2>
        <div className="w-lengths" aria-hidden="true">
          <i style={{ width: "100%" }}>Through 2018</i>
          <i style={{ width: "85%" }}>Since 2019</i>
        </div>
        <p>The average hit, before and after.</p>
      </Box>
      <Box area="b">
        <h2>Not chance</h2>
        <p>
          1,978 songs, and a t-test of 17.2. Anything past 2 is usually enough.
        </p>
      </Box>
      <Box area="c">
        <h2>Not proof</h2>
        <p>
          Songs were already shrinking before 2018. The timing fits TikTok, no
          more than that.
        </p>
      </Box>
      <Box area="d">
        <h2>The data</h2>
        <p>
          Billboard’s year-end Hot 100 for 21 years, with song lengths from the
          Spotify API.
        </p>
      </Box>
    </>
  );
}
function Coder() {
  const [sketch, persona, grid] = VERSIONS;
  return (
    <>
      <Box area="main" tone="soft">
        <CardFlip />
      </Box>
      <Box area="a" tone="solid">
        <h2>Nearly 1,000 made</h2>
        <p>Unique cards since the launch in early September 2026.</p>
      </Box>
      <Box area="b">
        <h2>My part</h2>
        <p>Concept, prototype and frontend: every layout, color and tile.</p>
      </Box>
      <Box area="c" tone="photo">
        <img src={sketch.src} alt={sketch.alt} />
        <b>July, on paper</b>
      </Box>
      <Box area="d" tone="photo">
        <img src={persona.src} alt={persona.alt} />
        <b>First prototype</b>
      </Box>
      <Box area="e" tone="photo">
        <img src={grid.src} alt={grid.alt} />
        <b>August, the grid</b>
      </Box>
      <Box area="f" tone="full">
        <h2>One idea per tile</h2>
        <p>
          The first versions showed everything. The final card shows a few
          things clearly.
        </p>
      </Box>
      <Box area="g">
        <h2>A team of three</h2>
        <p>With Roger Wiebe and Charlie Bailey, interns at Neon.ai.</p>
      </Box>
    </>
  );
}
function Education() {
  const [cs, econ, math, history] = wisconsin.groups;
  return (
    <>
      <div className="w-box" style={{ gridArea: "a" }} data-tone="photo">
        <School school="uw" />
      </div>
      <div className="w-box" style={{ gridArea: "b" }} data-tone="photo">
        <School school="uva" />
      </div>
      <Box area="main" tone="full">
        <h2>Classes that became projects</h2>
        <ul className="w-list">
          {CLASS_PROJECTS.map(({ project, course }) => (
            <li key={project.slug}>
              <ProjectLink slug={project.slug} />
              <small>{course.title}</small>
            </li>
          ))}
        </ul>
      </Box>
      <Box area="c">
        <h2>{econ.title}</h2>
        <Courses list={econ.courses} />
      </Box>
      <Box area="d">
        <h2>{cs.title}</h2>
        <Courses list={cs.courses} />
      </Box>
      <Box area="e">
        <h2>{history.title}</h2>
        <Courses list={history.courses} />
      </Box>
      <Box area="f">
        <h2>{math.title}</h2>
        <Courses list={math.courses} />
        <h2>At UVA now</h2>
        <Courses list={uva.groups[0].courses} />
      </Box>
    </>
  );
}

export default function BoardWindow({ id }: { id: WindowId }) {
  return (
    <>
      <header className="w-boardhead">
        <div>
          <h1 id="window-title" tabIndex={-1}>
            {WINDOWS[id].title}
          </h1>
          <p>{WINDOWS[id].about}</p>
        </div>
        <Actions id={id} />
      </header>
      <div className={`w-board w-board-${id}`}>
        {id === "songs" ? <Songs /> : id === "coder" ? <Coder /> : <Education />}
      </div>
    </>
  );
}
