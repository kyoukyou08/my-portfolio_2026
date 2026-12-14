import Link from "next/link";
import SocialLinks from "@/components/SocialLinks";
import FooterPhoto from "@/components/FooterPhoto";
import { photographs } from "@/data/photographs";

// 枠の縦横比をそろえるため、横位置の写真だけを候補にする
const footerPhotos = photographs
  .flatMap(({ slug, src, alt, location, orientation }) =>
    orientation === "landscape" && src ? [{ slug, src, alt, location }] : [],
  );

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-profile">
          <h2>たざわきょうすけ</h2>
          <SocialLinks className="footer-social-links" />
        </div>
        <FooterPhoto photos={footerPhotos} />
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} KYOSUKETAZAWA</span>
        <Link href="/">ページの先頭へ ↑</Link>
      </div>
    </footer>
  );
}
