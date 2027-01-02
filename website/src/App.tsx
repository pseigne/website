import { useEffect } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { LanguageDetails } from "./components/AcademicDetails";
import About from "./components/About";
import Home from "./pages/Home";
import ProjectDetail from "./pages/ProjectDetail";
import DetailDialog from "./components/DetailDialog";
import ResumePreview from "./components/ResumePreview";
import { projects } from "./data/projects";
import Gallery from "./library/Gallery";
import Themes from "./library/Themes";
import Versions from "./library/Versions";
import Library from "./library/Library";
import Options from "./options/Options";
import { usePresses } from "./motion";
import { useLook } from "./theme/useLook";
import PhotoWindow from "./windows/PhotoWindow";
import WindowMock from "./windows/WindowMock";
import { WINDOW_IDS, windowAt, WINDOWS } from "./windows/content";
import "./App.css";
import "./TileArtwork.css";
import "./BentoBoard.css";
import "./board/board.css";
import "./board/studio.css";
import "./motion.css";

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const look = useLook();
  usePresses();
  const path = location.pathname;
  const opened = windowAt(path);
  // All projects is the list beside a window. Its old addresses named a project.
  const all = /^\/(?:projects|links(?:\/([^/]+).*)?)$/.exec(path);
  const isLibrary = [
    "/tiles",
    "/tiles/ideas",
    "/tiles/versions",
    "/tiles/themes",
    "/options",
  ].includes(path);
  const projectPath =
    path === "/projects/portfolio-v1"
      ? "/projects/portfolio-archive"
      : path === "/projects/brainforge-coder-cards"
        ? "/projects/coder-cards"
        : path;
  const project = projects.find(
    (item) => projectPath === `/projects/${item.slug}`,
  );
  const language = [
    "React",
    "Python",
    "JavaScript",
    "Java",
    "HTML",
    "CSS",
    "TypeScript",
    "SQL",
  ].find((name) => path === `/languages/${name.toLowerCase()}`);
  const title =
    project?.name ??
    (language
      ? `${language} projects`
      : path === "/education"
        ? "Education & coursework"
        : undefined) ??
    (isLibrary
      ? "Tile library"
      : path === "/archive"
        ? "Website archive"
        : path === "/photo"
          ? "Me and my coaches"
          : path === "/about"
            ? "About"
            : path === "/athletics"
              ? "Running"
              : path === "/resume"
                ? "Résumé"
                : "Page not found");
  useEffect(() => {
    document.title =
      path === "/" ? "Pierce Seigne" : `${title} — Pierce Seigne`;
  }, [path, title]);
  function closeDetail() {
    if (location.state?.fromPortfolio) navigate(-1);
    else navigate("/", { replace: true });
  }
  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        Skip to content
      </a>
      <div className="site-shell board-shell home-shell">
        {path === "/tiles" ? (
          <Gallery look={look} />
        ) : path === "/tiles/themes" ? (
          <Themes look={look} />
        ) : path === "/tiles/versions" ? (
          <Versions look={look} />
        ) : path === "/options" ? (
          <Options look={look} />
        ) : isLibrary ? (
          <Library look={look} />
        ) : (
          <Home look={look} />
        )}
      </div>
      {path === "/about-us" && <Navigate to="/about" replace />}
      {path === "/projects/brainforge-coder-cards" && (
        <Navigate to="/projects/coder-cards" state={location.state} replace />
      )}
      {all && (
        <Navigate
          to={WINDOWS[windowAt(`/projects/${all[1]}`) ?? WINDOW_IDS[0]].path}
          state={{ ...location.state, list: true }}
          replace
        />
      )}
      {opened && (
        <WindowMock id={opened} tiles={look.tiles} onClose={closeDetail} />
      )}
      {path === "/photo" && <PhotoWindow onClose={closeDetail} />}
      {!opened &&
        path !== "/photo" &&
        !all &&
        path !== "/" &&
        path !== "/about-us" &&
        path !== "/projects/brainforge-coder-cards" &&
        !isLibrary && (
          <DetailDialog title={title} onClose={closeDetail} routeKey={path}>
            {path === "/about" ? (
              <About />
            ) : path === "/resume" ? (
              <ResumePreview />
            ) : language ? (
              <LanguageDetails language={language} />
            ) : project ? (
              <ProjectDetail project={project} />
            ) : (
              <p>
                This page isn’t here.{" "}
                <Link to="/">Return to the homepage.</Link>
              </p>
            )}
          </DetailDialog>
        )}
    </>
  );
}
