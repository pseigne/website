import { Link } from "react-router-dom";
import MarkdownArticle from "../components/MarkdownArticle";
import { formatPostDate, sortedPosts, type Post } from "../data/posts";

export function BlogList() {
  return (
    <ul className="directory-links blog-list">
      {sortedPosts.map((post) => (
        <li key={post.slug}>
          <Link to={`/blog/${post.slug}`}>
            <span>
              <strong>{post.title}</strong>
              <time dateTime={post.date} className="blog-list-date">
                {formatPostDate(post.date)}
              </time>
              <span className="blog-list-summary">{post.summary}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function BlogPost({ post }: { post: Post }) {
  return (
    <article className="prose blog-post">
      <p className="blog-post-date">
        <time dateTime={post.date}>{formatPostDate(post.date)}</time>
      </p>
      <MarkdownArticle key={post.markdown} url={post.markdown} />
      <Link to="/blog" className="blog-back-link">
        ← All posts
      </Link>
    </article>
  );
}
