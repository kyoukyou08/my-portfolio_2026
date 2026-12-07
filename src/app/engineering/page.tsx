import SectionHeading from "@/components/SectionHeading";
import { projects } from "@/data/projects";
import Reveal from "@/components/Reveal";
import ProjectCard from "@/components/ProjectCard";
import SkillMap from "@/components/SkillMap";

export default function EngineeringPage() {
  return (
    <div className="page-shell section-wrap engineering-page">
      <SectionHeading title="Engineering" description="基盤開発メイン。たまにフロントエンド。" />
      <Reveal as="section" className="subsection first-subsection">
        <h2 className="subsection-title">できること</h2>
        <SkillMap />
      </Reveal>
      <Reveal as="section" className="subsection">
        <h2 className="subsection-title">制作/開発/ブログ</h2>
        <div className="project-card-grid">
          {projects.map((project, index) => <ProjectCard project={project} index={index} key={project.name} />)}
        </div>
      </Reveal>
    </div>
  );
}
