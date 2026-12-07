import Reveal from "@/components/Reveal";
import SocialLinks from "@/components/SocialLinks";
import SectionHeading from "@/components/SectionHeading";
import SkillGroups from "@/components/SkillGroups";

export default function AboutPage() {
  return (
    <div className="page-shell section-wrap about-page">
      <SectionHeading title="たざわきょうすけです。" />
      <Reveal className="about-layout">
        <div className="about-copy">
          <SocialLinks className="about-social-links" />
          <p>
            大阪で育ち、大学では環境システムを学びました。卒業後は就職を機に上京し、
            大手SIerで基盤開発業務に携わっています。
          </p>
          <p>
            Nikon信者です。動物や風景、山、街並み、日々のスナップが好きです。
          </p>
          <div className="profile-facts">
            <div>
              <span>出身地</span>
              <strong>大阪</strong>
            </div>
            <div>
              <span>職業</span>
              <strong>大手SIer / 基盤開発</strong>
            </div>
            <div className="profile-fact-skills">
              <span>できること</span>
              <SkillGroups className="profile-skill-groups" />
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="subsection">
        <h2 className="subsection-title">経歴</h2>
        <div className="timeline">
          <div className="timeline-item">
            <span>2022.4〜2026.3</span>
            <div>
              <h3>大阪公立大学</h3>
              <p>現代システム科学域 環境社会システム学類</p>
              <p className="career-research">
                研究テーマ：久米島での海洋深層水利用におけるクリーンセンター排熱利用の提案
              </p>
              <div className="career-links">
                <a href="https://cir.nii.ac.jp/crid/1050871161228467328" target="_blank" rel="noreferrer">
                  CiNiiで論文を確認
                </a>
                <a href="https://www.dowas.net/paper/pdf/26-2/044.pdf" target="_blank" rel="noreferrer">
                  論文PDFを見る
                </a>
              </div>
            </div>
          </div>
          <div className="timeline-item">
            <span>2026.4〜現職</span>
            <div>
              <h3>大手SIer</h3>
              <p>基盤開発業務に従事</p>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
