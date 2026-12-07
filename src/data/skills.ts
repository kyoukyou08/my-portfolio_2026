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
    title: "SYSTEMS",
    items: [
      { name: "AWS", shortName: "AWS", category: "CLOUD", color: "#e1a56f", description: "AWSのサービスを組み合わせ、クラウド上のインフラを構築・運用します。" },
      { name: "Linux", shortName: "LINUX", category: "SYSTEM", color: "#a9bc9c", description: "コマンド操作やサービス管理、ログ確認など、サーバー運用の基礎となるOSです。" },
      { name: "Windows Server", shortName: "WIN", category: "SYSTEM", color: "#8eb9c4", description: "Windows Serverの役割やユーザー管理を含む、サーバー運用の技術です。" },
      { name: "Virtualization", shortName: "VM", category: "SYSTEM", color: "#c5a5cc", description: "仮想マシンを使って、複数のサーバー環境を構成・検証します。" },
    ],
  },
  {
    title: "NETWORK",
    items: [
      { name: "TCP/IP", shortName: "TCP/IP", category: "NETWORK", color: "#d3b86e", description: "ネットワーク上の通信を支えるプロトコル群と、その仕組みです。" },
      { name: "DNS", shortName: "DNS", category: "NETWORK", color: "#96b6a8", description: "ドメイン名とIPアドレスを結び付ける名前解決の仕組みです。" },
      { name: "HTTP / HTTPS", shortName: "HTTP", category: "NETWORK", color: "#dc9385", description: "Webブラウザーとサーバーの間で情報をやり取りする通信方式です。" },
      { name: "Routing & Switching", shortName: "ROUTE", category: "NETWORK", color: "#a9a7d0", description: "ネットワーク機器を通じて、通信経路やLAN内の転送を設計します。" },
    ],
  },
  {
    title: "DEVELOPMENT",
    items: [
      { name: "TypeScript", shortName: "TS", category: "DEVELOPMENT", color: "#84a8cf", description: "型を活用し、JavaScriptのアプリケーションを安全に開発します。" },
      { name: "Python", shortName: "PY", category: "DEVELOPMENT", color: "#d4bd78", description: "小さなツールやスクリプトを作り、作業の自動化に活用します。" },
      { name: "Git / GitHub", shortName: "GIT", category: "DEVELOPMENT", color: "#d28d78", description: "変更履歴を管理し、ブランチやレビューを使って開発を進めます。" },
      { name: "VS Code", shortName: "CODE", category: "DEVELOPMENT", color: "#7bb5c7", description: "拡張機能や開発ツールを組み合わせる、日々のコード編集環境です。" },
    ],
  },
];

export const skills = skillGroups.flatMap((group) => group.items);
