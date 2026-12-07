# Kyosuke Tazawa — Portfolio

エンジニア／フォトグラファーとしての制作物とプロフィールをまとめた、Next.js製のポートフォリオです。

**公開サイト:** https://kyoukyou08.github.io/my-portfolio.app_2026/

## 技術スタック

| 領域 | 技術 |
| --- | --- |
| UI | Next.js 15 App Router、React 19、TypeScript 5 |
| Styling | Tailwind CSS 3、CSS、PostCSS、Autoprefixer |
| Hosting | GitHub Pages（静的書き出し） |
| CI/CD | GitHub Actions |
| 通知 | Slack Incoming Webhook（任意） |

## アーキテクチャとデプロイ

![Portfolio architecture](./articles/assets/portfolio-architecture.png)

`main` への push を契機に GitHub Actions が依存関係を復元し、Next.jsを静的書き出しします。生成物 `out/` を GitHub Pages にデプロイし、設定されている場合は Slack にビルド・デプロイ結果を通知します。

初回は **Settings → Pages → Build and deployment → Source** を **GitHub Actions** に設定してください。Slack通知を有効にする場合は、Slack Incoming Webhook URLを **Settings → Secrets and variables → Actions** の `SLACK_WEBHOOK_URL` に登録します。URLはリポジトリへコミットしません。

このサイトは静的配信のため、アプリケーションサーバーやデータベースを持ちません。問い合わせフォームは訪問者のメールアプリを開く方式です。

## ローカル開発

```bash
npm ci
npm run dev
```

GitHub Pages向けの静的出力を確認する場合:

```bash
GITHUB_PAGES=true npm run build
```

## 主なディレクトリ

- `src/app/` — ページとレイアウト
- `src/app/photography/[slug]/` — 写真詳細ページ
- `src/app/projects/portfolio/` — ポートフォリオの制作記録
- `src/components/` — UIコンポーネント
- `src/data/` — プロジェクト、写真・撮影情報、スキルのデータ
- `public/images/` — ヒーロー画像と写真
- `.github/workflows/deploy.yml` — ビルド、デプロイ、Slack通知
- [`articles/portfolio-architecture.md`](./articles/portfolio-architecture.md) — ポートフォリオの構成
