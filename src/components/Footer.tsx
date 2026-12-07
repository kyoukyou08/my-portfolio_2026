import Link from "next/link";
import SocialLinks from "@/components/SocialLinks";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-social">
          <p className="footer-kicker">ELSEWHERE</p>
          <SocialLinks className="footer-social-links" />
        </div>
        <div className="footer-profile">
          <p className="footer-kicker">PROFILE</p>
          <h2>Infrastructure Engineer / Photographer</h2>
          <p>Based in Japan. 技術と写真を軸に活動しています。</p>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} KYOSUKETAZAWA</span>
        <Link href="/">BACK TO TOP ↑</Link>
      </div>
    </footer>
  );
}
