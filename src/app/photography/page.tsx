import SectionHeading from "@/components/SectionHeading";
import { photographs } from "@/data/photographs";
import Reveal from "@/components/Reveal";
import PhotoRail from "@/components/PhotoRail";

export default function PhotographyPage() {
  return (
    <div className="page-shell section-wrap">
      <SectionHeading title="Photography" description="動物、山、風景、スナップ" />
      <Reveal className="gallery-intro">
        <p>写真一覧</p>
        <span>{photographs.length}枚の写真</span>
      </Reveal>
      <PhotoRail photos={photographs} label="写真一覧" className="photo-mosaic-gallery" priorityCount={4} />
    </div>
  );
}
