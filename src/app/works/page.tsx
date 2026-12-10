import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";
import { projects } from "@/data/projects";
import Reveal from "@/components/Reveal";
import ProjectCard from "@/components/ProjectCard";

export const metadata: Metadata = { title: "Works" };

export default function WorksPage() {
  return (
    <div className="page-shell section-wrap works-page">
      <SectionHeading title="Works" description="制作したものと、記事。" note={`No.02 — ${projects.length} entries`} />
      <Reveal as="section" className="subsection first-subsection">
        <h2 className="subsection-title">制作/記事</h2>
        <div className="project-card-grid">
          {projects.map((project, index) => <ProjectCard project={project} index={index} key={project.name} />)}
        </div>
      </Reveal>
    </div>
  );
}
