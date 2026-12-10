import type { Metadata } from "next";
import Link from "next/link";
import { withBasePath } from "@/lib/paths";

// 旧URL（/engineering/）から Works へ移動させる。静的書き出しのためサーバー側のリダイレクトは使えない
export const metadata: Metadata = { title: "Works", robots: { index: false } };

export default function EngineeringRedirect() {
  return (
    <div className="page-shell section-wrap">
      <meta httpEquiv="refresh" content={`0; url=${withBasePath("/works/")}`} />
      <p>
        このページは移動しました。<Link href="/works/">Works</Link>
      </p>
    </div>
  );
}
