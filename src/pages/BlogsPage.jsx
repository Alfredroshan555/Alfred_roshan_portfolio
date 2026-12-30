import { usePosts } from "../blogs";
import BlogGrid from "../components/Blogs/BlogGrid";
import BlogStatus from "../components/Blogs/BlogStatus";
import { MaskLine } from "../components/Motion";
import usePageMeta from "./usePageMeta";
import "./blogs.scss";

const intro =
  "Plain explanations of the patterns and protocols behind AI products, with diagrams and code.";

const BlogsPage = () => {
  usePageMeta("Blogs", intro);
  const { status, data: posts, retry } = usePosts();
  return (
    <div className="container blogs-page">
      <header className="blogs-page-head">
        <h1>
          <MaskLine>Blogs</MaskLine>
        </h1>
        <p>{intro}</p>
      </header>
      {status !== "ready" ? (
        <BlogStatus status={status} retry={retry} />
      ) : posts.length ? (
        <BlogGrid posts={posts} />
      ) : (
        <p>No blogs published yet.</p>
      )}
    </div>
  );
};

export default BlogsPage;
