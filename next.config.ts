import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";
const basePath = isGitHubPages ? "/my-portfolio.app_2026" : "";

const nextConfig: NextConfig = {
  // 開発サーバーと本番ビルドで出力先を分ける。同じ .next を使うと、
  // 開発中に npm run build すると開発サーバーのチャンクが上書きされて落ちるため
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  devIndicators: false,
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  ...(basePath ? { basePath } : {}),
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
