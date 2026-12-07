import SectionHeading from "@/components/SectionHeading";
import { projects } from "@/data/projects";
import Reveal from "@/components/Reveal";
import ProjectCard from "@/components/ProjectCard";
import SkillGroups from "@/components/SkillGroups";

export default function EngineeringPage() {
  return (
    <div className="page-shell section-wrap">
      <SectionHeading eyebrow="WORK" title="Engineering" description="業務経験、技術スタック、個人開発など、エンジニアとしての取り組みを紹介します。" />
      <Reveal as="section" className="subsection first-subsection">
        <p className="eyebrow">TOOLS</p><h2 className="subsection-title">Stack</h2>
        <SkillGroups />
      </Reveal>
      <Reveal as="section" className="subsection">
        <p className="eyebrow">WORK</p><h2 className="subsection-title">Projects</h2>
        <div className="project-card-grid">
          {projects.map((project, index) => <ProjectCard project={project} index={index} key={project.name} />)}
        </div>
      </Reveal>
      <Reveal as="section" className="subsection">
        <p className="eyebrow">CREDENTIALS</p><h2 className="subsection-title">Learning</h2>
        <div className="timeline">
          <div className="timeline-item"><span>20XX.XX</span><div><h3>Certification</h3><p>取得した資格・学習内容を記載してください。</p></div></div>
          <div className="timeline-item"><span>20XX.XX</span><div><h3>Certification</h3><p>取得した資格・学習内容を記載してください。</p></div></div>
        </div>
      </Reveal>
    </div>
  );
}
