import Link from "next/link";
import { experiments } from "@/data/experiments";

type Props = {
  slug: string;
  children: React.ReactNode;
};

export default function ExperimentShell({ slug, children }: Props) {
  const index = experiments.findIndex((item) => item.slug === slug);
  const experiment = experiments[index];
  const next = experiments[(index + 1) % experiments.length];

  return (
    <article className="page-shell section-wrap lab-experiment">
      <Link className="photo-detail-back" href="/lab/">
        <span aria-hidden="true">←</span> Lab 一覧へ戻る
      </Link>
      <header className="lab-experiment-heading">
        <p className="eyebrow">EXPERIMENT {String(index + 1).padStart(2, "0")}</p>
        <h1>{experiment.title}</h1>
        <p>{experiment.summary}</p>
      </header>
      {children}
      <div className="lab-experiment-notes">
        <section>
          <h2>しくみ</h2>
          <ul>
            {experiment.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2>技術</h2>
          <div className="tag-list">
            {experiment.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </section>
      </div>
      {next.slug !== slug && (
        <Link className="lab-experiment-next" href={`/lab/${next.slug}/`}>
          <span>NEXT</span>
          {next.title} <span aria-hidden="true">→</span>
        </Link>
      )}
    </article>
  );
}
