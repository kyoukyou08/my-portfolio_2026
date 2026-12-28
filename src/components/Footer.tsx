import BackToTop from "@/components/BackToTop";
import SocialLinks from "@/components/SocialLinks";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-profile">
          <h2>たざわきょうすけ</h2>
          <SocialLinks className="footer-social-links" />
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} KYOSUKETAZAWA</span>
        <BackToTop />
      </div>
    </footer>
  );
}
