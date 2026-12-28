# Portfolio

エンジニア／フォトグラファーとしての制作物とプロフィールをまとめた、Next.js製のポートフォリオです。

**公開サイト:** https://kyoukyou08.github.io/my-portfolio_2026/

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

このサイトは静的配信のため、アプリケーションサーバーやデータベースを持ちません。

## ローカル開発

```bash
npm ci
npm run dev
```

GitHub Pages向けの静的出力を確認する場合:

```bash
GITHUB_PAGES=true npm run build
```

push 前のチェック（CI でも同じものを実行し、失敗するとデプロイされません）:

```bash
npm run lint
npm run typecheck
```

## データ生成

```bash
npm run photos:import -- <JPG...>  # 元JPGを長辺1620pxのWebPと一覧用の縮小版（長辺960px）に変換し、写真の縦横サイズを src/data/photoSizes.json に書き出す。EXIF・GPSは残さない
npm run photos:exif -- <DIR>       # 元JPGのフォルダ（または環境変数 PHOTO_SOURCE_DIR）から撮影日・機材を src/data/photoExif.json に書き出す。GPSは出力しない
npm run map:dots                   # 撮影地マップのドット地図を src/data/mapDots.json に書き出す
npm run map:osaka                  # about の等高線で使う大阪府の輪郭を src/data/osakaOutline.json に書き出す（元データをダウンロードする）
```

## 写真を追加する

1. `npm run photos:import -- <元JPGのフォルダ>/<ファイル名>.jpg` で WebP を `public/images/photography/` に作る（縦位置・横位置は画像サイズから自動で判定）
2. `npm run photos:exif -- <元JPGのフォルダ>` で撮影日・機材を更新する
3. `src/data/photographs.ts` の `photoAssets` に `[元のファイル名, 説明文]` を足す
4. 撮影地をマップに出す場合は、`src/data/photoPlaces.ts` の `photoPlaceIds` にファイル名と撮影地を紐づける

## 主なディレクトリ

- `src/app/` — ページとレイアウト
- `src/app/photography/[slug]/` — 写真詳細ページ
- `src/app/projects/portfolio/` — ポートフォリオの制作記録
- `src/app/lab/` — 技術とデザインの実験作品（一覧は `src/data/experiments.ts`）
- `src/components/` — UIコンポーネント
- `src/lib/` — 共通処理（等高線の描画、シード付き乱数、手描き風の線、パス）
- `src/data/` — プロジェクト、写真・撮影情報、スキルのデータ
- `src/data/photoPlaces.ts` — 写真の撮影地（市区町村単位）
- `scripts/` — データ生成スクリプト
- `public/images/` — ヒーロー画像と写真
- `.github/workflows/deploy.yml` — ビルド、デプロイ、Slack通知
- [`articles/portfolio-architecture.md`](./articles/portfolio-architecture.md) — ポートフォリオの構成
