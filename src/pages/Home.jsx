import Intro from "../components/Intro/intro";
// import About from "../components/About";
import Workflow from "../components/Workflow";
import WorkExperience from "../components/WorkExperience";
// import Portfolio from "../components/Portfolio";
import Blogs from "../components/Blogs";
import Contact from "../components/contact";
import usePageMeta from "./usePageMeta";

const Home = () => {
  usePageMeta();
  return (
    <>
      <Intro />
      {/* <About /> */}
      <Workflow />
      <WorkExperience />
      {/* <Portfolio /> */}
      <Blogs />
      <Contact />
    </>
  );
};

export default Home;
