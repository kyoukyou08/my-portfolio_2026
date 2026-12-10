import { skillGroups } from "@/data/skills";

type Props = {
  className?: string;
};

/** できること。分類と技術名だけを1行ずつ並べる */
export default function SkillGroups({ className }: Props) {
  return (
    <dl className={`skill-rows ${className ?? ""}`.trim()}>
      {skillGroups.map((group) => (
        <div key={group.title}>
          <dt>{group.title}</dt>
          <dd>{group.items.join(" / ")}</dd>
        </div>
      ))}
    </dl>
  );
}
