export type Project = {
  name: string;
  period: string;
  /** 公開した年月（YYYY-MM）。カードに「2026.12」の形で出す */
  date: string;
  role: string;
  summary: string;
  stack: string[];
  href?: string;
  /** 表紙画像。ないときは共通の「画像なし」の画像を使う */
  image?: string;
};

/** 表紙画像がないときに使う共通の画像 */
export const NO_IMAGE = "/images/no-image.png";

export const projects: Project[] = [
  {
    name: "使用機材",
    period: "2026",
    date: "2026-12",
    role: "写真",
    summary: "撮影に使っているカメラとレンズ",
    stack: ["Nikon Z5II", "Nikon Z fc", "NIKKOR Z 24-120mm f/4 S", "NIKKOR Z 40mm f/2"],
    href: "/projects/gear/",
  },

  {
    name: "ポートフォリオ作成",
    period: "2026",
    date: "2026-12",
    role: "個人開発",
    summary: "ポートフォリオの作成と技術構成",
    stack: ["Next.js", "React", "TypeScript", "GitHub Actions", "GitHub Pages"],
    href: "/projects/portfolio/",
    image: "/images/portfolio-cover.png",
  },
];
