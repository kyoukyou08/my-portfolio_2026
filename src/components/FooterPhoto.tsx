"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export type FooterPhotoItem = { slug: string; src: string; alt: string; location: string };

/** フッターの写真。読み込み（リロード）のたびにランダムに1枚選ぶ */
export default function FooterPhoto({ photos }: { photos: FooterPhotoItem[] }) {
  const [photo, setPhoto] = useState<FooterPhotoItem | null>(null);

  // 静的書き出しなので、選ぶのはブラウザ側で。サーバーで選ぶと全員同じ写真に固定される
  useEffect(() => {
    if (photos.length > 0) setPhoto(photos[Math.floor(Math.random() * photos.length)]);
  }, [photos]);

  return (
    <figure className="footer-photo">
      <div className="footer-photo-frame">
        {photo && (
          <Link href={`/photography/${photo.slug}/`} aria-label={`${photo.alt}の詳細を見る`}>
            <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 640px) 100vw, 50vw" />
          </Link>
        )}
      </div>
      <figcaption>{photo ? [photo.alt, photo.location].filter(Boolean).join(" — ") : "\u00a0"}</figcaption>
    </figure>
  );
}
