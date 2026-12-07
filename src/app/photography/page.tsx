import SectionHeading from "@/components/SectionHeading";
import { photographs } from "@/data/photographs";
import Reveal from "@/components/Reveal";
import PhotoRail from "@/components/PhotoRail";

export default function PhotographyPage() {
  return (
    <div className="page-shell section-wrap">
      <SectionHeading eyebrow="02 / OBSERVATIONS" title="Photo fragments" description="街の気配、旅先の光、ふと目に留まったもの。日々の視点を、ひとつずつ並べています。" />
      <Reveal className="gallery-intro"><p>SELECTED FRAMES</p><span>{String(photographs.length).padStart(2, "0")} PHOTOGRAPHS</span></Reveal>
      <PhotoRail photos={photographs} label="Photography gallery" className="photo-mosaic-gallery" priorityCount={4} />
      <p className="gallery-note">写真を追加するには `src/data/photographs.ts` を編集してください。</p>
    </div>
  );
}
