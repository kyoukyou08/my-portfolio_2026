import type { Metadata } from "next";
import type { CSSProperties } from "react";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import IntroLoader from "@/components/IntroLoader";
import ScrollProgress from "@/components/ScrollProgress";
import { withBasePath } from "@/lib/paths";

export const metadata: Metadata = {
  title: {
    default: "Portfolio | KYOSUKETAZAWA",
    template: "%s | KYOSUKETAZAWA",
  },
  description: "Engineer / Photographer — a portfolio of logic and light.",
};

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
    <html lang="ja" data-scroll-behavior="smooth" style={imageStyles}>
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
