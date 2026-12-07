import { skillGroups } from "@/data/skills";

export default function SkillGroups() {
  return (
    <div className="skills-grid">
      {skillGroups.map((group) => (
        <div className="skill-card" key={group.title}>
          <p className="eyebrow">{group.title}</p>
          <div className="tag-list">
            {group.items.map((skill) => <span key={skill.name}>{skill.name}</span>)}
          </div>
        </div>
      ))}
    </div>
  );
}
