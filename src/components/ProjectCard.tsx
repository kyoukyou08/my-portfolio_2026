import Link from "next/link";
import type { Project } from "@/data/projects";

export default function ProjectCard({ project, index }: { project: Project; index: number }) {
  const card = (
    <article className="project-card">
      <div className={`project-card-cover project-card-cover-${index % 3}`} aria-hidden="true">
        <span className="project-card-index">PROJECT / {String(index + 1).padStart(2, "0")}</span>
        <span className="project-card-tech">{project.stack[0] ?? "BUILD"}</span>
        <span className="project-card-orbit" />
      </div>
      <div className="project-card-content">
        <div className="project-card-meta"><span>{project.role}</span><span>{project.period}</span></div>
        <h3>{project.name}</h3>
        {project.summary && <p>{project.summary}</p>}
        <div className="tag-list">{project.stack.map((item) => <span key={item}>{item}</span>)}</div>
      </div>
      {project.href && <span className="project-card-arrow" aria-hidden="true">↗</span>}
    </article>
  );

  return project.href ? (
    <Link className="project-card-link" href={project.href} aria-label={`View ${project.name}`}>
      {card}
    </Link>
  ) : card;
}
