import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";

export default function AboutPage() {
  return (
    <div className="page-shell section-wrap">
      <SectionHeading eyebrow="PROFILE" title="About" description="これまでの経歴や価値観、興味関心などを紹介するページです。" />
      <Reveal className="about-layout">
        <div className="about-image-placeholder"><span>YOUR<br />PORTRAIT</span></div>
        <div className="about-copy">
          <p className="eyebrow">INTRO</p>
          <h2>Profile</h2>
          <p>ここに自己紹介を記載してください。現在の仕事、これまでの経験、興味のある技術領域、写真を始めたきっかけなどを書く想定です。</p>
          <p>仕事ではインフラ・クラウド領域を中心に、個人では写真撮影や技術の学習に取り組んでいます。自分らしい言葉に書き換えてください。</p>
          <div className="profile-facts">
            <div><span>LOCATION</span><strong>Japan</strong></div>
            <div><span>OCCUPATION</span><strong>Infrastructure Engineer</strong></div>
            <div><span>CAMERA</span><strong>Nikon Z5II / Your Gear</strong></div>
          </div>
        </div>
      </Reveal>
      <Reveal as="section" className="subsection">
        <p className="eyebrow">HISTORY</p><h2 className="subsection-title">Career</h2>
        <div className="timeline">
          <div className="timeline-item"><span>2026 — PRESENT</span><div><h3>Infrastructure</h3><p>会社名・担当業務・プロジェクト概要を記載してください。</p></div></div>
          <div className="timeline-item"><span>20XX — 20XX</span><div><h3>Education</h3><p>大学・学部・専攻などを記載してください。</p></div></div>
        </div>
      </Reveal>
      <Reveal as="section" className="subsection">
        <p className="eyebrow">INTERESTS</p><h2 className="subsection-title">Skills</h2>
        <div className="skill-columns">
          <div><h3>TECHNOLOGY</h3><p>AWS · Linux · Windows Server · Networking · TypeScript · Git</p></div>
          <div><h3>CREATIVE</h3><p>Photography · Photo Editing · Hiking · Travel · Visual Storytelling</p></div>
        </div>
      </Reveal>
    </div>
  );
}
