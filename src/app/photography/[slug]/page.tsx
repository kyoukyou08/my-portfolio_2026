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
            {photo.place && (
              <div>
                <dt>座標</dt>
                <dd className="photo-detail-coord">
                  {`${photo.place.lat >= 0 ? "N" : "S"} ${Math.abs(photo.place.lat).toFixed(2)}° / ${photo.place.lon >= 0 ? "E" : "W"} ${Math.abs(photo.place.lon).toFixed(2)}°`}
                  <small>市区町村の代表点</small>
                </dd>
              </div>
            )}
            <div>
              <dt>機材</dt>
              <dd>{photo.equipment.length > 0 ? photo.equipment.join(" / ") : "未登録"}</dd>
            </div>
            {photo.settings && (
              <div>
                <dt>設定</dt>
                <dd>{photo.settings}</dd>
              </div>
            )}
            {(photo.takenAt || photo.year) && (
              <div>
                <dt>撮影日</dt>
                <dd>{photo.takenAt ? photo.takenAt.replaceAll("-", ".") : photo.year}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </article>
  );
}
