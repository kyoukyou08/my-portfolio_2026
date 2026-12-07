# Personal Portfolio Starter — Editorial Edition

Next.js App Router / React / TypeScript / Tailwind CSS で構築した、エンジニアとフォトグラファーのポートフォリオです。

## 起動方法

```bash
npm install
npm run dev
```

ブラウザで http://localhost:3000 を開きます。

## 写真を自分の作品に差し替える

1. Nikon Z5IIなどで撮影した写真を `public/images/` に配置します。
2. TOPのヒーロー画像は `public/images/hero.jpg` という名前にします（横長画像推奨）。
3. `src/data/photographs.ts` の `src` に `/images/ファイル名.jpg` を設定します。
4. `alt`、タイトル、撮影地、年も実際の作品情報に編集してください。

画像をまだ配置していなくても、TOPはグラデーション背景で表示されます。

## 主なカスタマイズ箇所

- `src/app/page.tsx`: TOPページ、キービジュアル、各セクション
- `src/app/engineering/page.tsx`: 技術・経験・プロジェクト
- `src/app/photography/page.tsx`: 写真ギャラリー
- `src/data/projects.ts`: プロジェクト名、概要、技術スタック
- `src/data/photographs.ts`: 写真情報と画像パス
- `src/app/layout.tsx`: サイトタイトル・説明
- `src/app/globals.css`: 色、余白、アニメーション、レスポンシブ調整
- `src/components/ArchitectureDiagram.tsx`: インフラ構成図（SVG）

## 実装しているUI/UX

- Next.js App Router + `next/link` によるクライアント側ページ遷移（完全SPAではなく、SSR等も併用するハイブリッド構成）
- 初回セッションのイントロローダー
- ページ遷移時のフェードイン
- IntersectionObserverによるスクロール連動のセクション表示
- スクロール進捗インジケーター
- SVGで描画したインフラ構成図とデータフローアニメーション
- モバイル対応、prefers-reduced-motionへの配慮

## ビルド確認

```bash
npm run typecheck
npm run lint
npm run build
```

## GitHub Pages

GitHub Pages用の静的サイトとしてビルドできます。`main` ブランチへのpushで `.github/workflows/deploy.yml` が実行され、GitHub Pagesへ自動デプロイします。

1. GitHubのリポジトリで **Settings → Pages** を開きます。
2. **Build and deployment → Source** を **GitHub Actions** に設定します。
3. `main` ブランチへpushするか、**Actions → Deploy portfolio to GitHub Pages → Run workflow** を実行します。

公開URL: https://kyoukyou08.github.io/my-portfolio.app_2026/

ローカルでGitHub Pages向けの出力を確認する場合:

```bash
GITHUB_PAGES=true npm run build
```

静的ファイルは `out/` に生成されます。GitHub Pagesではサーバーサイド処理は実行できないため、問い合わせフォームはメールアプリを開く方式です。

※ プロフィール、プロジェクト、写真、連絡先は公開前に必ず自分の情報へ変更してください。
