# ポートフォリオの構成 — Next.jsを静的サイトとして公開する

自分の制作物や写真をまとめたポートフォリオを、Next.jsで作り、GitHub Pagesで公開しました。今回は、構成をシンプルに保ちながら、更新から公開までを自動化した設計についてまとめます。

![ポートフォリオの構成図](./assets/portfolio-architecture.png)

## 要件から構成を決める

このサイトの中心は、プロフィール、制作物、写真の紹介です。リクエストごとにデータベースを参照したり、サーバー側で処理したりする要件はありません。

そこでNext.jsの静的書き出しを使い、ビルド時にページを生成してGitHub Pagesから配信する構成にしました。常時稼働するアプリケーションサーバーを持たず、GitHubへのpushを公開の起点にできます。

## pushから公開まで

```text
git push
  → GitHub Actions
      → npm ci
      → npm run lint / npm run typecheck
      → GITHUB_PAGES=true npm run build
      → out/ を Pages artifact として登録
  → GitHub Pages が公開
  → （Webhook設定時）Slackへ結果通知
```

`main` ブランチへのpushでワークフローが起動します。依存関係はlockfileに基づいて復元し、Node.js 24でlintと型チェックを通したうえで、静的ビルドを実行します。ビルドジョブとデプロイジョブを分け、必要な権限だけをジョブ単位で付与しています。また、デプロイの同時実行を抑えるため、Pages用のconcurrency groupを設定しました。

GitHub Pagesのプロジェクトサイトはリポジトリ名を含むパスで公開されます。ビルド時にNext.jsの`basePath`を設定し、ページ遷移と画像参照が公開先のパス配下になるようにしています。

Slack通知はIncoming Webhookを使います。Webhook URLはコードに含めず、GitHub Actionsの`SLACK_WEBHOOK_URL` Secretから渡します。Secretが未設定の場合、通知ステップはスキップされます。

## 技術選定とトレードオフ

- **Next.js 15 / React 19 / TypeScript** — App Routerでページと共通レイアウトを整理し、UIをコンポーネント単位で実装しています。
- **Tailwind CSS 3 / CSS** — Tailwindの基礎スタイルと、ポートフォリオ固有のレイアウト・アニメーションを組み合わせています。
- **GitHub Pages** — 静的ファイルを配信します。Next.jsの画像最適化サーバーは動かないため、`next/image`は`unoptimized`にし、画像自体はWebPなどの静的アセットとして管理しています。

静的配信を選んだことで、サーバーやデータベースの運用は不要になりました。一方、サーバーAPIや実行時の動的処理は使えません。問い合わせフォームもサーバー送信ではなく、訪問者のメールアプリを開く方式です。フォームのサーバー処理が必要になった場合は、外部フォームサービスやサーバーレスAPIを別途検討します。

## おわりに

今回重視したのは、必要のない実行基盤を増やさず、更新から公開までの手順を自動化することでした。サイトの要件に合わせて静的配信を選び、公開パスや画像の扱いといった制約をビルド設定に反映しています。
