"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import PencilMark from "@/components/PencilMark";

const navigation = [
  { href: "/about", label: "About" },
  { href: "/works", label: "Works(article)" },
  { href: "/photography", label: "Photography" },
  { href: "/lab", label: "Lab" },
];

export default function Header() {
  const pathname = usePathname() ?? "/";
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const normalizedPath = (
    basePath && pathname.startsWith(basePath) ? pathname.slice(basePath.length) : pathname
  ).replace(/\/+$/, "") || "/";
  const activeHref = normalizedPath.startsWith("/projects/")
    ? "/works"
    : navigation.find(({ href }) =>
      normalizedPath === href || normalizedPath.startsWith(`${href}/`)
    )?.href;

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link
          className="wordmark"
          href="/"
          aria-label="ホーム"
          aria-current={normalizedPath === "/" ? "page" : undefined}
        >
          {/* トップ以外では、Tazawa を a でくくった数式にする（a が3回出てくるため） */}
          {normalizedPath === "/" ? "Kyosuke Tazawa" : "KYOSUKE a(T+z+w)"}
        </Link>
        <nav className="desktop-nav" aria-label="メインナビゲーション">
          {navigation.map((item) => {
            const isActive = activeHref === item.href;

            return (
              <Link
                href={item.href}
                key={item.href}
                aria-current={isActive ? "page" : undefined}
              >
                {item.label}
                {isActive && <PencilMark seed={item.href.length * 13} key={item.href} />}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
