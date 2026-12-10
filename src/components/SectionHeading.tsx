import ContourRule from "@/components/ContourRule";

type Props = {
  eyebrow?: string;
  title: string;
  description?: string;
  /** フィールドノートの記録番号と件数などの注記（例: No.01 — 125 entries） */
  note?: string;
};

export default function SectionHeading({ eyebrow, title, description, note }: Props) {
  return (
    <div className="section-heading">
      {note && <p className="section-note">{note}</p>}
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1>{title}</h1>
      {description && <p className="section-description">{description}</p>}
      <ContourRule seed={title.length * 11} />
    </div>
  );
}
