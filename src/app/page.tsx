// import { AboutSection } from "@/components/home/about-section";
import { ContactSection } from "@/components/home/contact-section";
import { ExperienceSection } from "@/components/home/experience-section";
import { HeroSection } from "@/components/home/hero-section";
import { LatestPostsSection } from "@/components/home/latest-posts-section";
// import { ProjectsSection } from "@/components/home/projects-section";
import { WorkflowSection } from "@/components/home/workflow-section";
import { getBlog } from "@/server/blog/container";

const LATEST_POSTS = 3;

export const revalidate = 60;

export default async function HomePage() {
  const posts = await (await getBlog()).listLive();
  return (
    <>
      <HeroSection />
      {/* <AboutSection /> */}
      <WorkflowSection />
      <ExperienceSection />
      {/* <ProjectsSection /> */}
      <LatestPostsSection posts={posts.slice(0, LATEST_POSTS)} />
      <ContactSection />
    </>
  );
}
