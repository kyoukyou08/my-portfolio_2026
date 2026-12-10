import Image from "next/image";
import Link from "next/link";
import { NO_IMAGE, type Project } from "@/data/projects";
import { skillGroups } from "@/data/skills";
import { withBasePath } from "@/lib/paths";
import { pencilEllipse, pencilPath } from "@/lib/pencil";

type Props = {
  project: Project;
  index: number;
  /** tile: トップの一覧用。縦位置の写真と同じ大きさ */
  variant?: "card" | "tile";
};

/** Aboutの「できること」に載せている技術だけを、使用技術として出す */
const skillNames = skillGroups.flatMap((group) => group.items.map((item) => item.toLowerCase()));

/** 制作/記事カード: 画像・タイトル・年月・カテゴリ・使用技術・more… */
export default function ProjectCard({ project, index, variant = "card" }: Props) {
  const techs = project.stack.filter((item) => skillNames.includes(item.toLowerCase()));
  const date = project.date.replace("-", ".");

  const card = (
    <article className={`project-card${variant === "tile" ? " project-tile" : ""}`} data-index={index}>
      <div className="project-card-image" aria-hidden="true">
        <Image src={withBasePath(project.image ?? NO_IMAGE)} alt="" fill sizes="(max-width: 640px) 50vw, 33vw" />
        {/* マウスを乗せると、鉛筆で画像を丸く囲う（画像と同じ3:2の座標で描く） */}
        <svg className="pencil-hover" viewBox="0 0 150 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={pencilEllipse(index * 11 + 3, 75, 50, 64, 41)} pathLength={1} />
        </svg>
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
          // カードの残りの余白いっぱいに、鉛筆の一筆書きの丸を描く
          <span className="project-card-more">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path d={pencilPath(index * 9 + 4, 50, 50, 45)} pathLength={1} vectorEffect="non-scaling-stroke" />
            </svg>
            <span>more…</span>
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
