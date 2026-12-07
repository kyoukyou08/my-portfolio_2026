import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { photographs } from "@/data/photographs";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return photographs.map((photo) => ({ slug: photo.slug }));
}

export default async function PhotographDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const photo = photographs.find((item) => item.slug === slug);

  if (!photo) notFound();

  return (
    <article className="photo-detail page-shell section-wrap">
      <Link className="photo-detail-back" href="/photography/">
        <span aria-hidden="true">←</span> 写真一覧へ戻る
      </Link>
      <h1 className="sr-only">写真詳細</h1>
      <div className="photo-detail-layout">
        <figure className={`photo-detail-image photo-${photo.orientation}`}>
          {photo.src ? (
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(max-width: 760px) 100vw, 60vw"
              priority
            />
          ) : (
            <div className="photo-detail-placeholder" role="img" aria-label={photo.alt} />
          )}
        </figure>

        <div className="photo-detail-content">
          <section className="photo-detail-comment">
            <p>{photo.comment || "コメントはまだ登録されていません。"}</p>
          </section>
          <dl className="photo-detail-meta">
            <div>
              <dt>撮影地</dt>
              <dd>{photo.location || "未登録"}</dd>
            </div>
            <div>
              <dt>機材</dt>
              <dd>{photo.equipment.length > 0 ? photo.equipment.join(" / ") : "未登録"}</dd>
            </div>
            {photo.year && (
              <div>
                <dt>撮影年</dt>
                <dd>{photo.year}</dd>
              </div>
            )}
          </dl>
          <Link className="photo-detail-all" href="/photography/">
            写真一覧へ <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
