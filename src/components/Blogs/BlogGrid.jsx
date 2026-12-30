import { Link } from "react-router-dom";
import { formatDate } from "../../blogs";
import Reveal from "../Reveal";
import Diagram from "./Diagram";
import "./style.scss";

const BlogGrid = ({ posts }) => (
  <ul className="blog-grid">
    {posts.map((post, i) => (
      <Reveal as="li" key={post.slug} delay={(i % 3) * 0.08} y={16}>
        <Link to={`/blogs/${post.slug}`} className="blog-card">
          <Diagram {...post.cover} decorative />
          <h2>{post.title}</h2>
          <p>{post.summary}</p>
          <p className="blog-card-meta">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span>{post.minutes} min read</span>
          </p>
        </Link>
      </Reveal>
    ))}
  </ul>
);

export default BlogGrid;
