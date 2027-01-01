import ContourRule from "@/components/ContourRule";

type Props = {
  eyebrow?: string;
  title: string;
};

export default function SectionHeading({ eyebrow, title }: Props) {
  return (
    <div className="section-heading">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1>{title}</h1>
      <ContourRule seed={title.length * 11} />
    </div>
  );
}
