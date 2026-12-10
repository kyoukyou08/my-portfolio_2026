import { pencilPath } from "@/lib/pencil";

/** 親要素を鉛筆の丸で囲む（ナビの現在地・選択中のタブなど）。親に position: relative が必要 */
export default function PencilMark({ seed = 7, className = "" }: { seed?: number; className?: string }) {
  return (
    <svg className={`pencil-mark ${className}`.trim()} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d={pencilPath(seed, 50, 50, 44)} pathLength={1} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
