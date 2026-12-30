import { Link, useParams, useSearchParams } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import { usePost, usePosts, formatDate } from "../blogs";
import BlogList from "../components/Blogs/BlogList";
import BlogStatus from "../components/Blogs/BlogStatus";
import Diagram from "../components/Blogs/Diagram";
import Markdown from "../components/Blogs/Markdown";
import NotFound from "./NotFound";
import usePageMeta from "./usePageMeta";
import "./blogs.scss";

const ReadNext = ({ slug }) => {
  const { data: posts = [] } = usePosts();
  const more = posts.filter((p) => p.slug !== slug).slice(0, 2);
  if (!more.length) return null;
  return (
    <aside className="post-more" aria-labelledby="more-blogs">
      <h2 id="more-blogs">Read next</h2>
      <BlogList posts={more} />
    </aside>
  );
};

const Post = ({ post }) => {
  usePageMeta(post.title, post.summary);
  return (
    <div className="container blog-post">
      <article>
        {post.preview && (
          <p className="post-preview">
            Draft preview. Visitors can't see this version until it is
            published.
          </p>
        )}
        <header className="post-head">
          <Link to="/blogs" className="post-back">
            <FiArrowLeft aria-hidden="true" /> All blogs
          </Link>
          <h1>{post.title}</h1>
          <p className="post-summary">{post.summary}</p>
          <p className="post-meta">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span>{post.minutes} min read</span>
          </p>
          <ul className="post-tags" aria-label="Topics">
            {post.tags.map((t) => (
              <li className="tag" key={t}>
                {t}
              </li>
            ))}
          </ul>
        </header>
        <figure className="post-cover">
          <Diagram {...post.cover} />
          <figcaption>{post.cover.caption}</figcaption>
        </figure>
        <div className="prose">
          <Markdown>{post.content}</Markdown>
        </div>
      </article>
      <ReadNext slug={post.slug} />
    </div>
  );
};

const BlogPost = () => {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const { status, data: post, retry } = usePost(slug, params.get("preview"));

  if (status !== "ready")
    return (
      <div className="container blogs-page">
        <BlogStatus status={status} retry={retry} />
      </div>
    );
  // Keyed so moving between posts starts from a fresh page.
  return post ? <Post key={post.slug} post={post} /> : <NotFound />;
};

export default BlogPost;
