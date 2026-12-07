export type Project = {
  name: string;
  period: string;
  role: string;
  summary: string;
  stack: string[];
  href?: string;
  image?: string;
};

export const projects: Project[] = [

  {
    name: "ポートフォリオ作成",
    period: "2026",
    role: "個人開発",
    summary: "ポートフォリオの作成と技術構成",
    stack: ["Next.js", "React", "TypeScript", "GitHub Actions", "GitHub Pages"],
    href: "/projects/portfolio/",
    image: "/images/portfolio-cover.png",
  },
];
