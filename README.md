# Portfolio

エンジニア／フォトグラファーとしての制作物とプロフィールをまとめたポートフォリオです。

**公開サイト:** https://kyoukyou08.github.io/my-portfolio_2026/

## 技術スタック

| 領域 | 技術 |
| --- | --- |
| UI | Next.js、React、TypeScript |
| Styling | Tailwind CSS、PostCSS、Autoprefixer |
| 開発・ビルド環境 | Node.js |
| Hosting | GitHub Pages |
| CI/CD | GitHub Actions |
| 通知 | Slack |

## アーキテクチャ

![ポートフォリオの構成図。GitHub への push で GitHub Actions がビルド、デプロイ、通知を行い、GitHub Pages で配信する](./articles/assets/portfolio-architecture.png)

`main` への push で GitHub Actions が起動し、公開まで自動で行います。

1. ビルド — lint と型チェックの後、Next.js を静的ファイルに書き出す
2. デプロイ — GitHub Pages に公開する
3. 通知 — 結果を Slack に送る

静的配信のため、アプリケーションサーバーやデータベースは持ちません。

赤い点線は、コンテンツが増えた場合の拡張案です（未導入）。記事を Headless CMS で管理し、ビルド時に API で取得します。
