import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { formatDate } from "../../blogs";
import Reveal from "../Reveal";
import "./style.scss";

const BlogList = ({ posts }) => (
  <ul className="blog-list">
    {posts.map((post, i) => (
      <Reveal as="li" key={post.slug} delay={i * 0.08} y={16}>
        <Link to={`/blogs/${post.slug}`} className="blog-row">
          <span className="blog-meta">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span>{post.minutes} min read</span>
          </span>
          <span className="blog-copy">
            <h3>{post.title}</h3>
            <span className="blog-summary">{post.summary}</span>
          </span>
          <FiArrowRight className="blog-arrow" aria-hidden="true" />
        </Link>
      </Reveal>
    ))}
  </ul>
);

export default BlogList;
