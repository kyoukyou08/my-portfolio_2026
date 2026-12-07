import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { withBasePath } from "@/lib/paths";

export const metadata: Metadata = {
  title: "ポートフォリオ制作記録",
};

export default function PortfolioProjectPage() {
  return (
    <article className="story-page section-wrap">
      <Link className="story-back" href="/engineering/">
        <span aria-hidden="true">←</span> 制作一覧へ戻る
      </Link>

      <header className="story-heading">
        <p className="eyebrow">制作記録</p>
        <h1>技術と写真を、<br />ひとつのサイトに。</h1>
        <p>
          何を考えて作り、どうやって公開したのか。ポートフォリオ制作の流れを、
          開発日記のようにまとめました。
        </p>
        <div className="story-tags">
          <span>Next.js</span>
          <span>React</span>
          <span>TypeScript</span>
          <span>GitHub Pages</span>
        </div>
      </header>

      <figure className="story-cover">
        <Image
          src={withBasePath("/images/portfolio-cover.png")}
          alt="ポートフォリオのトップページのスクリーンショット"
          fill
          priority
          sizes="(max-width: 760px) 100vw, 1200px"
        />
        <figcaption>ポートフォリオのトップページ</figcaption>
      </figure>

      <div className="story-body">
        <p className="story-lead">
          エンジニアとして学んできたことと、カメラを持って出かけた先で見つけた景色。
          その両方をひとつの場所で見てもらえるように、このサイトを作り始めました。
        </p>

        <section>
          <p className="story-chapter">はじめに考えたこと</p>
          <h2>作品と技術を、同じ場所に。</h2>
          <p>
            技術だけを並べるのではなく、写真も含めて自分が何に興味を持っているかが伝わる場所にしたい。
            そこで、写真の一覧と一枚ごとの詳細ページ、制作物、プロフィールをひとつのポートフォリオにまとめました。
          </p>
        </section>

        <section>
          <p className="story-chapter">公開までの仕組み</p>
          <h2>Pushしたら、そのまま公開できるように。</h2>
          <p>
            Next.jsとTypeScriptで画面を作り、GitHub Pagesで配信できるよう静的書き出しにしました。
            GitHubへ変更をpushすると、GitHub ActionsがビルドしてPagesへデプロイします。
            サーバーを自分で運用せず、更新から公開までをGitHub上で完結できる構成です。
          </p>
          <p>
            GitHub Pagesではリポジトリ名を含むURLで公開されるため、画像やページのリンクがそのパスでも動くように調整しました。
            ローカルでは問題なく見えても、公開先では画像が出ないことがあり、配信先のURLを意識する大切さを実感しました。
          </p>
        </section>

        <section>
          <p className="story-chapter">写真ページを作って</p>
          <h2>一枚ずつ、背景も伝えられるように。</h2>
          <p>
            写真を選んで終わりにせず、撮影地や機材、撮影時のコメントも見られる詳細ページを用意しました。
            作品ごとの情報をデータとして管理しているので、写真が増えても同じ形でページを追加できます。
          </p>
          <p>
            撮影情報は分かるものだけを載せ、推測で埋めない方針です。写真の機材はNikon。
            これからも記録を足しながら、少しずつ育てていきます。
          </p>
        </section>

        <section>
          <p className="story-chapter">これから</p>
          <h2>公開してからも、手を入れていく。</h2>
          <p>
            まずは自分の活動をまとめる場所として形にしました。これから制作物や写真、
            それぞれにまつわるエピソードを追加しながら、見に来た人に伝わるポートフォリオにしていきます。
          </p>
        </section>

        <div className="story-footer">
          <a
            className="story-repository"
            href="https://github.com/kyoukyou08/my-portfolio.app_2026"
            target="_blank"
            rel="noreferrer"
          >
            ソースコードを見る <span aria-hidden="true">↗</span>
          </a>
          <Link className="story-more" href="/engineering/">制作一覧へ戻る</Link>
        </div>
      </div>
    </article>
  );
}
