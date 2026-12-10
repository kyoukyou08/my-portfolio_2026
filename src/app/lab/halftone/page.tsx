import type { Metadata } from "next";
import ExperimentShell from "@/components/lab/ExperimentShell";
import HalftonePhoto, { type HalftoneSource } from "@/components/lab/HalftonePhoto";
import { photographs } from "@/data/photographs";

export const metadata: Metadata = { title: "Halftone — Lab" };

/** 選べる写真（ボタンには並び順の番号を出す）。キャンバスが横長なので、横位置の写真だけを使う */
const SOURCE_SLUGS = ["z52_4956", "dsc_6971", "dsc_4676", "dsc_20251021-111006"];

const sources: HalftoneSource[] = SOURCE_SLUGS.flatMap((slug) => {
  const photo = photographs.find((item) => item.slug === slug);
  return photo?.src && photo.orientation === "landscape" ? [{ slug, alt: photo.alt, src: photo.src }] : [];
}).map((source, index) => ({ ...source, label: String(index + 1).padStart(2, "0") }));

export default function HalftonePage() {
  return (
    <ExperimentShell slug="halftone">
      <HalftonePhoto sources={sources} />
    </ExperimentShell>
  );
}
