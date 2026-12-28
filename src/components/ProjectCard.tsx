import Image from "next/image";
import Link from "next/link";
import { NO_IMAGE, type Project } from "@/data/projects";
import { skillGroups } from "@/data/skills";
import { withBasePath } from "@/lib/paths";
import { pencilEllipse } from "@/lib/pencil";

type Props = {
  project: Project;
  index: number;
  /** tile: トップの一覧用。縦位置の写真と同じ大きさ */
  variant?: "card" | "tile";
};

/** Aboutの「できること」に載せている技術だけを、使用技術として出す */
const skillNames = skillGroups.flatMap((group) => group.items.map((item) => item.toLowerCase()));

/** 制作/記事カード: 画像・タイトル・年月・カテゴリ・使用技術・more... */
export default function ProjectCard({ project, index, variant = "card" }: Props) {
  const techs = project.stack.filter((item) => skillNames.includes(item.toLowerCase()));
  const date = project.date.replace("-", ".");

  const card = (
    <article className={`project-card${variant === "tile" ? " project-tile" : ""}`} data-index={index}>
      <div className="project-card-image" aria-hidden="true">
        <Image src={withBasePath(project.image ?? NO_IMAGE)} alt="" fill sizes="(max-width: 640px) 50vw, 33vw" />
      </div>
      <div className="project-card-body">
        <p className="project-card-meta">
          <span>{date}</span>
          <span>{project.role}</span>
        </p>
        <h3>{project.name}</h3>
        {techs.length > 0 && (
          <ul className="project-card-techs" aria-label="使用技術">
            {techs.map((item) => <li key={item}>{item}</li>)}
          </ul>
        )}
        {project.href && (
          <span className="project-card-more" aria-hidden="true">
            more...
            {/* マウスを乗せると、写真と同じ鉛筆の線で文字を丸く囲う */}
            <svg className="pencil-hover" viewBox="0 0 94 46">
              <path d={pencilEllipse(index * 7 + 5, 47, 23, 41, 18, 2.4)} pathLength={1} />
            </svg>
          </span>
        )}
      </div>
    </article>
  );

  return project.href ? (
    <Link className="project-card-link" href={project.href} aria-label={`${project.name}を見る`}>
      {card}
    </Link>
  ) : card;
}
