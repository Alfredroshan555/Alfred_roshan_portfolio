import { Link } from "react-router-dom";
import usePageMeta from "./usePageMeta";
import "./blogs.scss";

const NotFound = () => {
  usePageMeta("Page not found");
  return (
    <div className="container blogs-page">
      <header className="blogs-page-head">
        <h1>Page not found</h1>
        <p>This link may be out of date, or the page may have moved.</p>
        <div className="not-found-actions">
          <Link to="/blogs" className="btn btn-primary">
            Browse blogs
          </Link>
          <Link to="/" className="btn btn-ghost">
            Go to homepage
          </Link>
        </div>
      </header>
    </div>
  );
};

export default NotFound;
