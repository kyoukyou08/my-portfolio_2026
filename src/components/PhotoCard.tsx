import Image from "next/image";
import Link from "next/link";
import type { Photograph } from "@/data/photographs";
import { pencilEllipse } from "@/lib/pencil";

type Props = {
  photo: Photograph;
  index: number;
  priority?: boolean;
};

/** 写真カード。写真だけを表示する */
export default function PhotoCard({ photo, index, priority = false }: Props) {
  // 写真と同じ縦横比の座標で描くので、線が歪まない
  const height = photo.orientation === "portrait" ? 141.42 : 70.71;
  return (
    <article className={`photo-card photo-card-${index % 8} photo-${photo.orientation}`}>
      <Link className="photo-card-link" href={`/photography/${photo.slug}/`} aria-label={`${photo.alt}の詳細を見る`}>
        <div className="photo-frame">
          {photo.src ? (
            <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 640px) 50vw, (max-width: 900px) 50vw, 33vw" priority={priority} />
          ) : (
            <div className={`photo-placeholder tone-${index % 5}`} role="img" aria-label={photo.alt} />
          )}
          {/* マウスを乗せると、鉛筆で写真を丸く囲う */}
          <svg className="pencil-hover" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden="true">
            <path d={pencilEllipse(index * 7 + 5, 50, height / 2, 42, height * 0.42)} pathLength={1} />
          </svg>
        </div>
      </Link>
    </article>
  );
}
