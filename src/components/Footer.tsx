import Link from "next/link";
import SocialLinks from "@/components/SocialLinks";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-social">
          <SocialLinks className="footer-social-links" />
        </div>
        <div className="footer-profile">
          <p className="footer-kicker">プロフィール</p>
          <h2>エンジニア / フォトグラファー</h2>
          <p>ITと写真をしています。( ・∇・)</p>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} KYOSUKETAZAWA</span>
        <Link href="/">ページの先頭へ ↑</Link>
      </div>
    </footer>
  );
}
