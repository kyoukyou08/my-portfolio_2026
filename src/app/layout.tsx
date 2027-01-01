import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./theme.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import IntroLoader from "@/components/IntroLoader";
import { INTRO_STORAGE_KEY } from "@/lib/intro";
import ScrollProgress from "@/components/ScrollProgress";

// フォントは fonts/ に置いて読み込む。next/font/google はビルドのたびに外部から取得し、その失敗でデプロイが止まるため
// 欧文の本文・見出し（和文はシステムのゴシック体にフォールバック）
const sans = localFont({
  // 太さを変えられる1つのファイルを、400 と 500 の両方に使う
  src: [
    { path: "./fonts/ibm-plex-sans-latin.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-sans-latin.woff2", weight: "500", style: "normal" },
  ],
  display: "swap",
  variable: "--font-sans",
});
// キャプション・撮影データ・番号などの等幅
const mono = localFont({
  src: [
    { path: "./fonts/ibm-plex-mono-latin-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-mono-latin-500.woff2", weight: "500", style: "normal" },
  ],
  display: "swap",
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: {
    default: "Portfolio | KYOSUKETAZAWA",
    template: "%s | KYOSUKETAZAWA",
  },
  description: "Engineer / Photographer — a portfolio of logic and light.",
};

// 描画前にイントロを再生するか決める。React の読み込みを待つと一瞬ページが見えてしまうため
const introScript = `try{if(!sessionStorage.getItem("${INTRO_STORAGE_KEY}")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.dataset.intro="play"}}catch(e){}`;

/**
 * GitHub Pages では応答ヘッダーを設定できないので、CSP は meta で指定する。
 * 静的書き出しの Next.js はページごとにインラインスクリプトを埋め込むため、script の unsafe-inline は外せない。
 * 外部からの読み込み・外部への送信を止めるのが目的。開発サーバーは eval と WebSocket を使うので本番だけに付ける
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${sans.variable} ${mono.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {process.env.NODE_ENV === "production" && <meta httpEquiv="Content-Security-Policy" content={contentSecurityPolicy} />}
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>
        <IntroLoader />
        <ScrollProgress />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
