import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";
import { projects } from "@/data/projects";
import ProjectCard from "@/components/ProjectCard";

export const metadata: Metadata = { title: "Works(article)" };

export default function WorksPage() {
  return (
    <div className="page-shell section-wrap works-page">
      <SectionHeading title="Works(article)" />
      <section className="subsection first-subsection">
        <div className="project-card-grid">
          {projects.map((project, index) => <ProjectCard project={project} index={index} key={project.name} />)}
        </div>
      </section>
    </div>
  );
}
