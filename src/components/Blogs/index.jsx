import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import { usePosts } from "../../blogs";
import Reveal from "../Reveal";
import { MaskLine } from "../Motion";
import BlogList from "./BlogList";
import BlogStatus from "./BlogStatus";
import "./style.scss";

// Homepage section: the latest few posts, with a link to the full list.
const Blogs = () => {
  const { status, data: posts, retry } = usePosts();
  return (
    <section className="section blogs" id="blogs">
      <div className="container">
        <div className="blogs-head">
          <div className="section-head">
            <Reveal as="p" className="eyebrow">
              Blogs
            </Reveal>
            <h2>
              <MaskLine inView>Notes on building</MaskLine>
              <MaskLine inView delay={0.08}>
                <span className="accent">with AI.</span>
              </MaskLine>
            </h2>
          </div>
          <Link to="/blogs" className="link-arrow">
            All blogs <FiArrowUpRight />
          </Link>
        </div>
        {status === "ready" ? (
          <BlogList posts={posts.slice(0, 3)} />
        ) : (
          <BlogStatus status={status} retry={retry} />
        )}
      </div>
    </section>
  );
};

export default Blogs;
