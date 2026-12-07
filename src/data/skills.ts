export type Skill = {
  name: string;
  shortName: string;
  category: string;
  color: string;
  description: string;
};

export type SkillGroup = {
  title: string;
  items: Skill[];
};

export const skillGroups: SkillGroup[] = [
  {
    title: "インフラ・ネットワーク",
    items: [
      { name: "AWS", shortName: "AWS", category: "INFRA", color: "#e1a56f", description: "クラウド基盤の設計・構築に活用するサービス群です。" },
      { name: "Networking", shortName: "NETWORK", category: "NETWORK", color: "#96b6a8", description: "ネットワークの構成や通信の仕組みに関する技術です。" },
    ],
  },
  {
    title: "開発",
    items: [
      { name: "Next.js", shortName: "NEXT", category: "DEVELOPMENT", color: "#84a8cf", description: "Reactを基盤にしたWebアプリケーションフレームワークです。" },
      { name: "React", shortName: "REACT", category: "DEVELOPMENT", color: "#7bb5c7", description: "コンポーネントを組み合わせてユーザーインターフェースを構築します。" },
      { name: "TypeScript", shortName: "TS", category: "DEVELOPMENT", color: "#84a8cf", description: "型を活用してJavaScriptアプリケーションを開発します。" },
      { name: "Python", shortName: "PY", category: "DEVELOPMENT", color: "#d4bd78", description: "アプリケーションやスクリプトの開発に活用します。" },
      { name: "Java", shortName: "JAVA", category: "DEVELOPMENT", color: "#d28d78", description: "アプリケーション開発で使用するプログラミング言語です。" },
      { name: "SQL", shortName: "SQL", category: "DEVELOPMENT", color: "#a9a7d0", description: "データベースのデータを操作するための言語です。" },
      { name: "Git", shortName: "GIT", category: "DEVELOPMENT", color: "#d28d78", description: "ソースコードの変更履歴を管理します。" },
    ],
  },
  {
    title: "デザイン・写真",
    items: [
      { name: "Figma", shortName: "FIGMA", category: "DESIGN", color: "#dc9385", description: "画面やデザインの作成・共有に使用します。" },
      { name: "Lightroom", shortName: "LR", category: "PHOTOGRAPHY", color: "#a9a7d0", description: "写真の整理や現像に使用します。" },
      { name: "Photoshop", shortName: "PS", category: "PHOTOGRAPHY", color: "#8eb9c4", description: "写真や画像の編集に使用します。" },
    ],
  },
];

export const skills = skillGroups.flatMap((group) => group.items);
