import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { photographs, type Photograph } from "@/data/photographs";
import { NO_IMAGE } from "@/data/projects";
import { withBasePath } from "@/lib/paths";

export const metadata: Metadata = {
  title: "使用機材",
};

type Gear = {
  /** EXIF の機材名と一致させる（作例の抽出に使う） */
  name: string;
  kind: string;
  text: string;
};

const cameras: Gear[] = [
  {
    name: "Nikon Z5II",
    kind: "カメラ / フルサイズ",
    text: "有効約2450万画素のフルサイズ（FX）センサーと、画像処理エンジン EXPEED 7 を搭載したミラーレスカメラ。ボディ内手ブレ補正を備えています。",
  },
  {
    name: "Nikon Z fc",
    kind: "カメラ / APS-C",
    text: "有効約2088万画素のAPS-C（DX）センサーを搭載したミラーレスカメラ。ダイヤルで操作する、クラシックな見た目が特徴です。",
  },
];

const lenses: Gear[] = [
  {
    name: "NIKKOR Z 24-120mm f/4 S",
    kind: "レンズ / 標準ズーム",
    text: "24mmから120mmまでを、F4通しで撮れる標準ズームレンズ。広い風景から少し離れた被写体まで、これ一本で撮れます。",
  },
  {
    name: "NIKKOR Z 40mm f/2",
    kind: "レンズ / 単焦点",
    text: "約170gの小さな単焦点レンズ。カメラに付けたままでも、軽く持ち歩けます。",
  },
];

/** その機材で撮った写真（新しい順） */
const photosBy = (name: string) =>
  photographs
    .filter((photo) => photo.equipment.includes(name))
    .sort((a, b) => (b.takenAt ?? "").localeCompare(a.takenAt ?? ""));

/** 撮影地を写真の多い順に */
const topAreas = (photos: Photograph[]) => {
  const counts = new Map<string, number>();
  for (const photo of photos) {
    if (photo.place) counts.set(photo.place.area, (counts.get(photo.place.area) ?? 0) + 1);
  }
  return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([area]) => area);
};

function GearItem({ gear }: { gear: Gear }) {
  const photos = photosBy(gear.name);
  const areas = topAreas(photos);

  return (
    <div className="gear-item">
      <p className="gear-kind">{gear.kind}</p>
      <h3>{gear.name}</h3>
      <p>{gear.text}</p>
      {photos.length > 0 && (
        <>
          <p className="gear-meta">
            このサイトの写真 {photos.length}枚{areas.length > 0 && ` ・ ${areas.join("、")}など`}
          </p>
          <div className="gear-photos">
            {photos.slice(0, 3).map((photo) => (
              <Link key={photo.slug} href={`/photography/${photo.slug}/`} aria-label={`${photo.alt}の詳細を見る`}>
                {photo.src && <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 760px) 33vw, 240px" />}
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function GearPage() {
  return (
    <article className="story-page section-wrap">
      <Link className="story-back" href="/works/">
        <span aria-hidden="true">←</span> Works 一覧へ戻る
      </Link>

      <header className="story-heading">
        <p className="eyebrow">使用機材</p>
        <h1>カメラ2台と、<br />レンズ2本。</h1>
        <p>写真を撮るときに使っている機材を紹介します。作例はこのサイトに載せている写真から選んでいます。</p>
      </header>

      <figure className="story-cover">
        <Image
          src={withBasePath(NO_IMAGE)}
          alt=""
          fill
          priority
          sizes="(max-width: 760px) 100vw, 700px"
        />
      </figure>

      <div className="story-body">
        <section>
          <p className="story-chapter">カメラ</p>
          {cameras.map((gear) => <GearItem gear={gear} key={gear.name} />)}
        </section>

        <section>
          <p className="story-chapter">レンズ</p>
          {lenses.map((gear) => <GearItem gear={gear} key={gear.name} />)}
        </section>

        <div className="story-footer">
          <Link className="story-more" href="/photography/">写真を見る</Link>
          <Link className="story-more" href="/works/">Works 一覧へ戻る</Link>
        </div>
      </div>
    </article>
  );
}
