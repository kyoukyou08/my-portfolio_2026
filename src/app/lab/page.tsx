import type { Metadata } from "next";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import { experiments } from "@/data/experiments";

export const metadata: Metadata = { title: "Lab" };

export default function LabPage() {
  return (
    <div className="page-shell section-wrap lab-page">
      <SectionHeading
        note={`No.03 — ${experiments.length} experiments`}
        title="Lab"
        description="技術とデザインの実験場。触って、動かして、遊べる小さな作品を置いています。"
      />
      <ol className="lab-list">
        {experiments.map((experiment, index) => (
          <li key={experiment.slug}>
            <Link className="lab-row" href={`/lab/${experiment.slug}/`}>
              <span className="lab-row-number">{String(index + 1).padStart(2, "0")}</span>
              <div className="lab-row-body">
                <h2>{experiment.title}</h2>
                <p>{experiment.summary}</p>
                <div className="tag-list">
                  {experiment.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </div>
              <span className="lab-row-date">{experiment.date}</span>
              <span className="lab-row-arrow" aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
