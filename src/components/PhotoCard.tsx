import Image from "next/image";
import Link from "next/link";
import type { Photograph } from "@/data/photographs";

type Props = {
  photo: Photograph;
  index: number;
  priority?: boolean;
};

export default function PhotoCard({ photo, index, priority = false }: Props) {
  return (
    <article className={`photo-card photo-card-${index % 8} photo-${photo.orientation}`}>
      <Link
        className="photo-card-link"
        href={`/photography/${photo.slug}/`}
        aria-label={`${photo.alt}の詳細を見る`}
      >
        <div className="photo-frame">
          {photo.src ? (
            <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 900px) 50vw, 40vw" priority={priority} />
          ) : (
            <div className={`photo-placeholder tone-${index % 5}`} role="img" aria-label={photo.alt} />
          )}
        </div>
      </Link>
    </article>
  );
}
