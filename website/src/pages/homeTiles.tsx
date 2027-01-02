import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowRight,
  Mail,
  MapPin,
  GraduationCap,
  Layers,
  FileText,
} from "lucide-react";
import * as Studio from "../components/StudioTiles";
import { VISITOR_IDS, VISITORS, type VisitorId } from "../board/visitors";
import Greeting from "../components/Greeting";
import ExperienceDock from "../components/ExperienceDock";
import SocialsTile from "../components/SocialsTile";
import VideoPlayer from "../components/VideoPlayer";
import DetailIndicator from "../components/DetailIndicator";
import type { TileId } from "../board/tiles";
import { linkedinUrl, mailtoUrl } from "../data/links";
import {
  CoderArtwork,
  NeonArtwork,
  ProjectArtwork,
  EnvelopeArtwork,
  SyllabusArtwork,
} from "../components/TileDrawings";
import {
  EducationArtwork,
  RouteArtwork,
  TrackArtwork,
  ResumeArtwork,
} from "../components/TileArtwork";

const detailState = { fromPortfolio: true };

/** What each homepage tile shows. board/tiles.ts says where it goes and which color it takes. */
export function homeTiles({
  themeButton,
  onDoug,
  visitor,
  onVisitor,
}: {
  themeButton: React.ReactNode;
  onDoug: () => void;
  visitor: VisitorId;
  onVisitor: (id: VisitorId) => void;
}): Record<TileId, React.ReactNode> {
  const neon = (
    <span className="inline-brand">
      <img src="/logos/neon.png" alt="" width="20" height="20" />
      Neon.ai
    </span>
  );
  const uva = (
    <span className="inline-brand">
      <img src="/logos/uva.ico" alt="" width="20" height="20" />
      UVA
    </span>
  );
  const pitch: Record<VisitorId, React.ReactNode> = {
    all: (
      <>
        I design frontends and find answers in data. Associate engineer at{" "}
        {neon}, and a master’s student in public policy at {uva}.
      </>
    ),
    design: (
      <>
        I design and build frontends. I came up with Coder Cards, and I
        redesigned the website at {neon}.
      </>
    ),
    data: (
      <>
        I use statistics to answer questions people argue about. Economics at
        Wisconsin, now public policy at {uva}.
      </>
    ),
    runner: (
      <>
        I ran for Wisconsin and now I run for {uva}. I also build the tools I
        wish I’d had as a runner.
      </>
    ),
  };
  return {
    songs: <Studio.Songs />,
    study: <Studio.Study />,
    ballot: <Studio.Ballot />,
    methods: <Studio.Methods />,
    tracker: <Studio.Tracker />,
    process: <Studio.Process />,
    redesign: <Studio.Redesign />,
    paces: <Studio.Paces />,
    intro: (
      <section className="tile introduction" aria-labelledby="intro-title">
        <div className="intro-topline">{themeButton}</div>
        <div className="intro-copy">
          <Greeting onDoug={onDoug} />
          <p>{pitch[visitor]}</p>
        </div>
        <div className="visitor-chips" role="group" aria-label="Show me">
          {VISITOR_IDS.map((id) => (
            <button
              key={id}
              aria-pressed={visitor === id}
              onClick={() => onVisitor(id)}
            >
              {VISITORS[id].short}
            </button>
          ))}
        </div>
        <Link className="intro-about-link" to="/about" state={detailState}>
          About me →
        </Link>
      </section>
    ),
    photo: (
      <figure className="tile photo-tile">
        <img
          className="photo-default"
          src="/images/pierce.webp"
          alt="Pierce with his Wisconsin track coaches at the track"
          width="1200"
          height="800"
          fetchPriority="high"
        />
        <img
          className="photo-hover"
          src="/images/pierce-bucky.webp"
          alt=""
          aria-hidden="true"
          width="1200"
          height="800"
        />
        <Link
          className="photo-open"
          to="/photo"
          state={detailState}
          aria-label="Open the photo of me and my coaches"
        />
        <DetailIndicator />
      </figure>
    ),
    coder: (
      <Link
        className="tile coder-tile project-tile"
        to="/projects/coder-cards"
        state={detailState}
        aria-label="Explore Coder Cards"
      >
        <div className="tile-heading">
          <span className="tile-identity">
            <img src="/logos/coder.svg" alt="" width="24" height="24" />
            Coder Cards
          </span>
          <DetailIndicator />
        </div>
        <CoderArtwork />
        <div className="project-caption">
          <h2>Your GitHub on one card.</h2>
          <p>Product design & frontend</p>
        </div>
      </Link>
    ),
    neon: (
      <Link
        className="tile neon-tile project-tile"
        to="/projects/neon-ai"
        state={detailState}
        aria-label="Explore Neon.ai Website"
      >
        <div className="tile-heading">
          <span className="tile-identity">
            <img src="/logos/neon.png" alt="" width="24" height="24" />
            Neon.ai Website
          </span>
          <DetailIndicator />
        </div>
        <NeonArtwork />
        <div className="project-caption">
          <h2>A ground-up redesign of Neon’s website.</h2>
          <p>Website design</p>
        </div>
      </Link>
    ),
    athletics: (
      <section className="tile athletics-tile">
        <VideoPlayer compact playOnHover />
        <TrackArtwork />
        <Link
          className="athletics-detail"
          to="/athletics"
          state={detailState}
          aria-label="Explore athletics"
        >
          <DetailIndicator />
        </Link>
        <div className="athletics-copy">
          <span className="small-label">Track & cross country</span>
          <h2>Running</h2>
        </div>
      </section>
    ),
    education: (
      <Link
        className="tile education-tile"
        to="/education"
        state={detailState}
        aria-label="Explore education and coursework"
      >
        <h2 id="education-title" className="tile-identity">
          <GraduationCap size={20} strokeWidth={1.7} aria-hidden="true" />
          Education
        </h2>
        <DetailIndicator />
        <EducationArtwork />
      </Link>
    ),
    projects: (
      <Link
        className="tile all-projects-tile"
        to="/projects"
        state={detailState}
        aria-label="Explore all projects"
      >
        <div className="tile-heading">
          <span className="tile-identity">
            <Layers size={20} strokeWidth={1.7} aria-hidden="true" />
            Projects
          </span>
          <DetailIndicator />
        </div>
        <ProjectArtwork />
        <div className="project-caption">
          <h2>More things I’ve made.</h2>
          <p>Code, data & history.</p>
        </div>
      </Link>
    ),
    places: (
      <section className="tile places-tile">
        <h2 className="tile-identity">
          <MapPin size={20} strokeWidth={1.7} aria-hidden="true" />
          Location
        </h2>
        <RouteArtwork />
      </section>
    ),
    contact: (
      <section className="tile contact-tile">
        <span className="tile-identity">
          <Mail size={20} strokeWidth={1.7} aria-hidden="true" />
          Say hello
        </span>
        <h2>Send me a message</h2>
        <div className="contact-bottom">
          <div className="contact-actions">
            <a className="contact-email" href={mailtoUrl}>
              Email me <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a
              className="contact-email contact-linkedin"
              href={linkedinUrl}
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn <ArrowUpRight size={17} aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
          <div className="contact-graphic">
            <EnvelopeArtwork />
          </div>
        </div>
      </section>
    ),
    tools: (
      <section className="tile tools-tile" aria-labelledby="tools-title">
        <h2 id="tools-title">Experience with</h2>
        <ExperienceDock />
      </section>
    ),
    resume: (
      <section className="tile resume-tile">
        <Link className="resume-link" to="/resume" state={detailState}>
          <ArrowUpRight
            className="shortcut-arrow"
            size={19}
            aria-hidden="true"
          />
          <FileText size={28} strokeWidth={1.5} aria-hidden="true" />
          <span>Résumé</span>
          <ResumeArtwork />
        </Link>
        <footer className="board-meta">
          <span>© {new Date().getFullYear()}</span>
          <Link to="/archive">
            Past versions <ArrowUpRight size={11} aria-hidden="true" />
          </Link>
        </footer>
      </section>
    ),
    socials: <SocialsTile />,
    syllabus: (
      <Link
        className="tile syllabus-tile project-tile"
        to="/projects/syllabus-analyzer"
        state={detailState}
        aria-label="Explore Syllabus Analyzer"
      >
        <div className="tile-heading">
          <span className="tile-identity">
            <FileText size={20} strokeWidth={1.7} aria-hidden="true" />
            Syllabus Analyzer
          </span>
          <DetailIndicator />
        </div>
        <SyllabusArtwork />
        <div className="project-caption">
          <h2>Every syllabus in one place.</h2>
          <p>Full-stack development</p>
        </div>
      </Link>
    ),
    // Made after the library, so there was nothing before them.
    time: null,
    history: null,
    archive: null,
  };
}
