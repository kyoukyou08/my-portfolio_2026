import SectionHeading from "@/components/SectionHeading";
import { photographs } from "@/data/photographs";
import Reveal from "@/components/Reveal";
import PhotoRail from "@/components/PhotoRail";
import PhotoMap from "@/components/PhotoMap";

export default function PhotographyPage() {
  return (
    <div className="page-shell section-wrap">
      <SectionHeading
        title="Photography"
        description="動物、山、風景、スナップ"
        note={`No.01 — ${photographs.length} entries / ${new Set(photographs.flatMap((photo) => (photo.place ? [photo.place.id] : []))).size} places`}
      />
      <PhotoMap photos={photographs} />
      <Reveal className="gallery-intro">
        <p>写真一覧</p>
        <span>{photographs.length}枚の写真</span>
      </Reveal>
      <PhotoRail photos={photographs} label="写真一覧" className="photo-mosaic-gallery" priorityCount={4} />
    </div>
  );
}
