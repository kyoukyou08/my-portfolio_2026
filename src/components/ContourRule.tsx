import { contourLines } from "@/lib/pencil";

/** 見出しの下に引く等高線の区切り線（フィールドノートの地形図のイメージ） */
export default function ContourRule({ seed = 3, className = "" }: { seed?: number; className?: string }) {
  const lines = contourLines(seed, 1000, 40, 3);
  return (
    <svg className={`contour-rule ${className}`.trim()} viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">
      {lines.map((d, index) => (
        <path key={index} d={d} vectorEffect="non-scaling-stroke" className={index === 1 ? "is-index" : undefined} />
      ))}
    </svg>
  );
}
