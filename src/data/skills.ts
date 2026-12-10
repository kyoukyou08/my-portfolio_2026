export type SkillGroup = {
  title: string;
  items: string[];
};

export const skillGroups: SkillGroup[] = [
  { title: "インフラ", items: ["AWS", "Network"] },
  { title: "開発", items: ["React", "TypeScript", "Python", "Git"] },
  { title: "ツール", items: ["Figma", "Lightroom", "Photoshop"] },
];
