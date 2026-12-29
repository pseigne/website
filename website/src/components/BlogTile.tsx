import { Link } from "react-router-dom";
import { sortedPosts } from "../data/posts";
import { Stage } from "../library/kit";

const day = (isoDate: string) =>
  new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

/** The newest posts. A small tile has room for the newest one only. */
export default function BlogTile() {
  return (
    <Stage to="/blog" about="the blog" hue="yellow" cls="d-blog">
      <h2 className="d-m">Blog</h2>
      <ul>
        {sortedPosts.slice(0, 2).map((post) => (
          <li key={post.slug}>
            <Link
              to={`/blog/${post.slug}`}
              state={{ fromPortfolio: true }}
              draggable={false}
            >
              <time dateTime={post.date}>{day(post.date)}</time>
              <b>{post.title}</b>
            </Link>
          </li>
        ))}
      </ul>
    </Stage>
  );
}
