const facts = [
  { label: "出身地", value: "大阪" },
  { label: "職業", value: "エンジニア" },
];

export default function ProfileFacts({ className = "" }: { className?: string }) {
  return (
    <div className={`profile-facts ${className}`.trim()}>
      {facts.map((fact) => (
        <div key={fact.label}>
          <span>{fact.label}</span>
          <strong>{fact.value}</strong>
        </div>
      ))}
    </div>
  );
}
