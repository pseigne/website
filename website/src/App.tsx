import { useEffect } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  CourseworkDetails,
  LanguageDetails,
} from "./components/AcademicDetails";
import MainNav from "./components/MainNav";
import About from "./components/About";
import Home from "./pages/Home";
import ProjectDetail from "./pages/ProjectDetail";
import DetailDialog from "./components/DetailDialog";
import ProjectBrowser from "./components/ProjectBrowser";
import { AthleticsContent } from "./components/PersonalDetails";
import ResumePreview from "./components/ResumePreview";
import NavigationPages from "./pages/NavigationPages";
import ProjectExplorer from "./pages/ProjectExplorer";
import { posts } from "./data/posts";
import { projects } from "./data/projects";
import Library from "./library/Library";
import { useLook } from "./theme/useLook";
import WindowMock, { Switcher } from "./windows/WindowMock";
import { WINDOW_IDS, WINDOWS } from "./windows/content";
import { useDirection } from "./windows/direction";
import "./App.css";
import "./TileArtwork.css";
import "./BentoBoard.css";
import "./board/board.css";
import "./board/studio.css";

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const look = useLook();
  const path = location.pathname;
  const mocked = WINDOW_IDS.find((id) => WINDOWS[id].path === path);
  const direction = useDirection();
  const isExplorer = path === "/links" || path.startsWith("/links/");
  const isBlog = path === "/blog" || path.startsWith("/blog/");
  const isLibrary = path === "/tiles";
  const isNavigationPage = isBlog || isExplorer || path === "/archive";
  const postSlug = path.startsWith("/blog/")
    ? path.slice("/blog/".length)
    : undefined;
  const post = postSlug
    ? posts.find((item) => item.slug === postSlug)
    : undefined;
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
    post?.title ??
    (language
      ? `${language} projects`
      : path === "/education"
        ? "Education & coursework"
        : undefined) ??
    (isLibrary
      ? "Tile library"
      : path === "/blog"
        ? "Blog"
        : isExplorer
          ? "Links"
          : path === "/archive"
            ? "Website archive"
            : path === "/about"
              ? "About"
              : path === "/projects"
                ? "Selected work"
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
      <div
        className={`site-shell board-shell${isNavigationPage ? "" : " home-shell"}`}
      >
        {isNavigationPage && (
          <header className="top-navigation">
            <MainNav />
          </header>
        )}
        {isLibrary ? (
          <Library look={look} />
        ) : isExplorer ? (
          <ProjectExplorer />
        ) : isNavigationPage ? (
          <NavigationPages
            page={isBlog ? "blog" : path === "/archive" ? "archive" : "links"}
            postSlug={postSlug}
          />
        ) : (
          <Home look={look} />
        )}
      </div>
      {path === "/about-us" && <Navigate to="/about" replace />}
      {path === "/projects/brainforge-coder-cards" && (
        <Navigate to="/projects/coder-cards" state={location.state} replace />
      )}
      {mocked && direction > 0 && (
        <WindowMock id={mocked} tiles={look.tiles} onClose={closeDetail} />
      )}
      {!(mocked && direction > 0) &&
        path !== "/" &&
        path !== "/about-us" &&
        path !== "/projects/brainforge-coder-cards" &&
        !isLibrary &&
        !isNavigationPage && (
          <DetailDialog title={title} onClose={closeDetail} routeKey={path}>
            {path === "/about" ? (
              <About />
            ) : path === "/projects" ? (
              <ProjectBrowser />
            ) : path === "/athletics" ? (
              <AthleticsContent />
            ) : path === "/resume" ? (
              <ResumePreview />
            ) : path === "/education" ? (
              <CourseworkDetails />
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
            {mocked && <Switcher id={mocked} />}
          </DetailDialog>
        )}
    </>
  );
}
