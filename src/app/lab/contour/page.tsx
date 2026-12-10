import type { Metadata } from "next";
import ExperimentShell from "@/components/lab/ExperimentShell";
import ContourField from "@/components/lab/ContourField";

export const metadata: Metadata = { title: "Contour — Lab" };

export default function ContourPage() {
  return (
    <ExperimentShell slug="contour">
      <ContourField />
    </ExperimentShell>
  );
}
