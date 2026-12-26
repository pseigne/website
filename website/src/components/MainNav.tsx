import { NavLink } from "react-router-dom";

/** `home` keeps Home marked while a detail dialog, which has its own address, is open over it. */
export default function MainNav({ home = false }: { home?: boolean }) {
  return (
    <nav aria-label="Main navigation">
      <NavLink to="/" end className={home ? "active" : undefined}>
        Home
      </NavLink>
      <NavLink to="/blog">Blog</NavLink>
      <NavLink to="/links">Links</NavLink>
    </nav>
  );
}
