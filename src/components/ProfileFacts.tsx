const facts = [
  { label: "出身地", value: "大阪" },
  { label: "職業", value: "エンジニア" },
];

/** 出身地・職業。「できること」と同じ行表示（skill-rows）で並べる */
export default function ProfileFacts({ className = "" }: { className?: string }) {
  return (
    <dl className={`skill-rows profile-rows ${className}`.trim()}>
      {facts.map((fact) => (
        <div key={fact.label}>
          <dt>{fact.label}</dt>
          <dd>{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
