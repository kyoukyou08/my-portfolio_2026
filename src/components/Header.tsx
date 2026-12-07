import Link from "next/link";

const navigation = [
  { href: "/about", label: "ABOUT" },
  { href: "/engineering", label: "ENGINEERING" },
  { href: "/photography", label: "PHOTOGRAPHY" },
  { href: "/contact", label: "CONTACT" },
];

export default function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="wordmark" href="/" aria-label="ホーム">
          KYOSUKETAZAWA<span>.</span>
        </Link>
        <nav className="desktop-nav" aria-label="メインナビゲーション">
          {navigation.map((item) => (
            <Link href={item.href} key={item.href}>{item.label}</Link>
          ))}
        </nav>
        <Link className="header-index" href="/contact">LET&apos;S CONNECT <span>↗</span></Link>
      </div>
    </header>
  );
}
