import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";
import "./theme.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import IntroLoader from "@/components/IntroLoader";
import { INTRO_STORAGE_KEY } from "@/lib/intro";
import ScrollProgress from "@/components/ScrollProgress";
import { withBasePath } from "@/lib/paths";

// 欧文の本文・見出し（和文はシステムのゴシック体にフォールバック）
const sans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500"], display: "swap", variable: "--font-sans" });
// キャプション・撮影データ・番号などの等幅
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], display: "swap", variable: "--font-mono" });

export const metadata: Metadata = {
  title: {
    default: "Portfolio | KYOSUKETAZAWA",
    template: "%s | KYOSUKETAZAWA",
  },
  description: "Engineer / Photographer — a portfolio of logic and light.",
};

// 描画前にイントロを再生するか決める。React の読み込みを待つと一瞬ページが見えてしまうため
const introScript = `try{if(!sessionStorage.getItem("${INTRO_STORAGE_KEY}")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.dataset.intro="play"}}catch(e){}`;

const imageStyles: CSSProperties & {
  "--hero-photo-image": string;
  "--hero-lineart-image": string;
} = {
  "--hero-photo-image": `url("${withBasePath("/images/hero-photo.webp")}")`,
  "--hero-lineart-image": `url("${withBasePath("/images/hero-lines.png")}")`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${sans.variable} ${mono.variable}`} data-scroll-behavior="smooth" style={imageStyles} suppressHydrationWarning>
      <head>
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
