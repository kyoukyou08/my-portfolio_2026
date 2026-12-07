import { skillGroups } from "@/data/skills";

type Props = {
  className?: string;
};

export default function SkillGroups({ className }: Props) {
  return (
    <div className={`skill-tag-groups ${className ?? ""}`.trim()}>
      {skillGroups.map((group, index) => (
        <div className={`skill-tag-group skill-tag-group-${index + 1}`} key={group.title}>
          {group.items.map((skill) => (
            <span className="skill-tag" key={skill.name}>{skill.name}</span>
          ))}
        </div>
      ))}
    </div>
  );
}
