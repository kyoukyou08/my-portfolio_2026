import type { Metadata } from "next";
import ExperimentShell from "@/components/lab/ExperimentShell";
import ScratchPhoto, { type ScratchSource } from "@/components/lab/ScratchPhoto";
import { photographs } from "@/data/photographs";

export const metadata: Metadata = { title: "Scratch — Lab" };

/** キャンバスが横長なので、横位置の写真だけを順番に使う */
const sources: ScratchSource[] = photographs.flatMap(({ slug, alt, src, orientation }) =>
  src && orientation === "landscape" ? [{ slug, alt, src }] : [],
);

export default function ScratchPage() {
  return (
    <ExperimentShell slug="scratch">
      <ScratchPhoto sources={sources} />
    </ExperimentShell>
  );
}
