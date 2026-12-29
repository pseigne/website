// Direction 1: the tile you clicked, larger, with the explanation under it.
import { Actions, CardFlip, Courses, ProjectLink, SongChart } from "./parts";
import {
  CLASS_PROJECTS,
  uva,
  VERSIONS,
  WINDOWS,
  wisconsin,
  type WindowId,
} from "./content";

const Head = ({ id }: { id: WindowId }) => (
  <header className="w-head">
    <h1 id="window-title" tabIndex={-1}>
      {WINDOWS[id].title}
    </h1>
    <p>{WINDOWS[id].about}</p>
  </header>
);

export default function Opened({ id }: { id: WindowId }) {
  if (id === "songs")
    return (
      <>
        <div className="w-hero">
          <Head id={id} />
          <SongChart />
        </div>
        <div className="w-body">
          <div className="w-three">
            <section>
              <h2>What I asked</h2>
              <p>
                Did hit songs get shorter after TikTok launched in the U.S. in
                2018?
              </p>
            </section>
            <section>
              <h2>What I found</h2>
              <p>
                The average hit ran 3:52 through 2018 and 3:17 after. Across
                1,978 songs, a gap that size is very unlikely to be chance.
              </p>
            </section>
            <section>
              <h2>What it can’t tell you</h2>
              <p>
                Songs were already getting shorter before 2018. The timing fits
                TikTok, but it doesn’t prove TikTok caused it.
              </p>
            </section>
          </div>
          <footer>
            <Actions id={id} />
            <p>
              Billboard’s year-end Hot 100, 2004 to 2024. Lengths from the
              Spotify API, collected with Python.
            </p>
          </footer>
        </div>
      </>
    );
  if (id === "coder")
    return (
      <>
        <div className="w-hero">
          <Head id={id} />
          <CardFlip />
        </div>
        <div className="w-body">
          <h2>From sketch to launch in one summer</h2>
          <ol className="w-strip">
            {VERSIONS.map((v) => (
              <li key={v.when}>
                <img src={v.src} alt={v.alt} />
                <b>{v.when}</b>
                <span>{v.short}</span>
              </li>
            ))}
          </ol>
          <div className="w-three">
            <section>
              <h2>The idea</h2>
              <p>
                A teacher told me code is like a writing style. I wanted to see
                mine next to everyone else’s, on one card.
              </p>
            </section>
            <section>
              <h2>My part</h2>
              <p>
                The concept, the first prototype and the frontend: layouts,
                colors and every tile.
              </p>
            </section>
            <section>
              <h2>The team</h2>
              <p>
                Built at Neon.ai with interns Roger Wiebe and Charlie Bailey.
                Daniel McKnight, the CTO, set up the deployment.
              </p>
            </section>
          </div>
          <footer>
            <Actions id={id} />
            <p>Nearly 1,000 unique cards made since early September 2026.</p>
          </footer>
        </div>
      </>
    );
  return (
    <>
      <div className="w-hero w-schools">
        <h1 id="window-title" className="sr-only" tabIndex={-1}>
          Education and coursework
        </h1>
        <School school="uw" />
        <School school="uva" />
      </div>
      <div className="w-body">
        <h2>Five classes turned into projects</h2>
        <ul className="w-pairs">
          {CLASS_PROJECTS.map(({ course, project }) => (
            <li key={project.slug}>
              <span>{course.title}</span>
              <ProjectLink slug={project.slug} />
            </li>
          ))}
        </ul>
        <h2>Everything I’ve taken</h2>
        <div className="w-subjects">
          {[
            { title: "At UVA now", courses: uva.groups[0].courses },
            ...wisconsin.groups,
          ].map((group) => (
            <section key={group.title}>
              <h3>{group.title}</h3>
              <Courses list={group.courses} />
            </section>
          ))}
        </div>
      </div>
    </>
  );
}

export function School({ school }: { school: "uw" | "uva" }) {
  const data = school === "uw" ? wisconsin : uva;
  const [degree, more] = data.degree.split(" · ");
  return (
    <div className="w-school" data-school={school}>
      <img
        src={school === "uw" ? "/logos/wisconsin.svg" : "/logos/uva.ico"}
        alt=""
      />
      <h2>{degree}</h2>
      <p>
        {data.school}
        <br />
        {more}
        <br />
        {school === "uw" ? "2022 to 2026" : "Started fall 2026"}
      </p>
    </div>
  );
}
