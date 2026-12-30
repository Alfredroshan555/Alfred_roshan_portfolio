import "./style.scss";

// Stands in for posts while they load, or when they can't be loaded.
const BlogStatus = ({ status, retry }) =>
  status === "error" ? (
    <div className="blog-error" role="alert">
      <p>The blogs couldn't be loaded. Check your connection and try again.</p>
      <button type="button" className="btn btn-ghost" onClick={retry}>
        Try again
      </button>
    </div>
  ) : (
    <div className="blog-loading" role="status" aria-label="Loading blogs" />
  );

export default BlogStatus;
