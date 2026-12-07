"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { href: "/about", label: "ABOUT" },
  { href: "/engineering", label: "ENGINEERING" },
  { href: "/photography", label: "PHOTOGRAPHY" },
  { href: "/contact", label: "CONTACT" },
];

export default function Header() {
  const pathname = usePathname() ?? "/";
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const normalizedPath = (
    basePath && pathname.startsWith(basePath) ? pathname.slice(basePath.length) : pathname
  ).replace(/\/+$/, "") || "/";
  const activeHref = normalizedPath.startsWith("/projects/")
    ? "/engineering"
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
          KYOSUKETAZAWA<span>.</span>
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
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
