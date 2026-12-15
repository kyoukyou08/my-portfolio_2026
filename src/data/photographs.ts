import { withBasePath } from "@/lib/paths";
import photoExif from "@/data/photoExif.json";
import { photoPlaceIds, places, type Place } from "@/data/photoPlaces";

type PhotoExif = {
  takenAt?: string;
  camera?: string;
  lens?: string;
  focalLength?: number;
  aperture?: string;
  exposure?: string;
  iso?: number;
};

export type Photograph = {
  slug: string;
  location: string;
  /** 撮影地（市区町村の代表点）。未登録ならマップに出さない */
  place?: Place;
  /** YYYY-MM（撮影地と合わせて行動の時期が分からないよう日は持たない） */
  takenAt?: string;
  /** 焦点距離・F値・シャッター速度・ISO を整形したもの */
  settings?: string;
  year: string;
  category: string;
  equipment: string[];
  comment: string;
  alt: string;
  orientation: "portrait" | "landscape";
  /** public/ 内の画像パス */
  src?: string;
};

const photoAssets = [
  ["DA55ABE0-B0F2-443E-B6FB-9857448378BB.jpg", "岩場に立つライチョウ"],
  ["DSC_4676.jpg", "光と影が広がる石畳"],
  ["DSC_4680.jpeg", "窓辺を歩く人のシルエット"],
  ["DSC_6153.jpg", "松の茂みに佇む鳥"],
  ["DSC_6162.jpg", "松の枝で餌を探す鳥"],
  ["DSC_6186.jpg", "岩場を歩くライチョウ"],
  ["DSC_6211.jpg", "草地に立つライチョウ"],
  ["DSC_6213.jpg", "岩場のライチョウ"],
  ["DSC_6388.jpg", "朝霧の農地"],
  ["DSC_6971.jpg", "眠る白猫"],
  ["DSC_7003.jpg", "石段に座る白猫"],
  ["DSC_7252.jpeg", "木の枝にかかる白い袋"],
  ["DSC_7351.jpg", "葉の間に実る柑橘"],
  ["DSC_7394.jpg", "夜の街を流れる光"],
  ["DSC_7407.jpg", "花の前に座る猫"],
  ["DSC_7409.jpg", "店先の猫"],
  ["DSC_7532.jpg", "水面を泳ぐ三羽のカモ"],
  ["DSC_8188.jpg", "夕陽の中のスズメ"],
  ["DSC_8423-2.jpg", "暗闇に浮かぶ赤い花"],
  ["DSC_8445.jpg", "光に照らされたサボテン"],
  ["DSC_8685.jpg", "羽を休めるキジバト"],
  ["Z52_0266.jpg", "自動販売機のある街角"],
  ["Z52_0337.jpg", "草原の丘に広がる雲"],
  ["Z52_0519.jpg", "車と影を見下ろす街角"],
  ["Z52_0683-2.jpg", "建物の屋根に立つアオサギ"],
  ["Z52_0686.jpg", "壁の上のアオサギ"],
  ["Z52_0742.jpg", "提灯の連なる商店街"],
  ["Z52_0912.jpg", "青いキャラクターの壁画"],
  ["Z52_0914.jpg", "雑多な路地の扉"],
  ["Z52_0962.jpg", "逆光に透ける枯れ葉"],
  ["Z52_2383.jpg", "橋の下から見上げた街"],
  ["Z52_2390.jpg", "暗い壁に光る赤い看板"],
  ["Z52_2438.jpg", "暗闇に咲く桜"],
  ["Z52_2635-2.jpg", "湖越しに望む富士山"],
  ["Z52_2704-2.jpg", "雲に包まれた山の谷間"],
  ["Z52_4119.jpg", "夕暮れのローマの街並み"],
  ["Z52_4120.jpg", "夕空の続くローマの街"],
  ["Z52_4931.jpg", "木漏れ日に照らされた石碑"],
  ["Z52_4956.jpg", "木々の間から差す光"],
  ["Z52_5001.jpg", "東京タワーを見上げて"],
  ["Z52_5029.jpg", "光と影が差し込むカフェ"],
  ["Z52_5071.jpg", "夕陽に輝くススキ"],
  ["Z52_5073.jpg", "青空とススキ"],
  // 2026-12 追加分（撮影日順）
  ["DSC_20250911-142948.jpg", "階段の先の明るい街"],
  ["DSC_20250918-112641.jpg", "奄美空港の庭"],
  ["DSC_20251002-095729.jpg", "ガラスに包まれた吹き抜け"],
  ["DSC_20251002-101806.jpg", "曲面ガラスの回廊"],
  ["DSC_20251006-190658.jpg", "ガードレールに立てかけた自転車"],
  ["DSC_20251006-190949.jpg", "玉ボケに浮かぶ横顔の像"],
  ["DSC_20251018-163328.jpg", "曇り空の湖岸"],
  ["DSC_20251018-171225.jpg", "ランタンの灯り"],
  ["DSC_20251018-173732.jpg", "炭火で焼く野菜と肉"],
  ["DSC_20251018-183507.jpg", "ランタンに揺れる炎"],
  ["DSC_20251021-055626.jpg", "霧の湖に立つ枯れ木"],
  ["DSC_20251021-111006.jpg", "天ぷらとざる蕎麦"],
  ["DSC_20251021-111020.jpg", "盛りそばと天ぷらの膳"],
  ["DSC_20251022-110736.jpg", "色づく山の斜面"],
  ["DSC_6152.jpg", "ハイマツにとまるホシガラス"],
  ["DSC_6160.jpg", "ハイマツの枝のホシガラス"],
  ["DSC_6223.jpg", "池と山小屋のある稜線"],
  ["DSC_20251022-133220.jpg", "紅葉の残る山肌"],
  ["DSC_6276.jpg", "なだらかに続く尾根"],
  ["DSC_20251022-135442.jpg", "岩肌の山"],
  ["DSC_6361.jpg", "山荘のテラス席"],
  ["DSC_20251023-085638.jpg", "白馬三山と川沿いの町"],
  ["DSC_20251023-085923.jpg", "冠雪した白馬の山並み"],
  ["DSC_20251023-090433.jpg", "橋の向こうの白馬連峰"],
  ["DSC_20251023-090506.jpg", "川岸から見た白馬の山"],
  ["DSC_20251023-143700.jpg", "木漏れ日の神楽殿"],
  ["DSC_20251023-144029.jpg", "苔の生えた神楽殿"],
  ["DSC_20251031-192117.jpg", "雨粒越しの灯り"],
  ["DSC_20251101-143721.jpg", "テーブルに置かれたコーヒーカップ"],
  ["DSC_20251107-165055.jpg", "白い砂浜に寄せる波"],
  ["DSC_20251107-170750.jpg", "青空の道路標識"],
  ["DSC_20251107-170845.jpg", "サトウキビ畑の一本道"],
  ["DSC_20251107-173034.jpg", "夕陽に染まる入道雲"],
  ["DSC_20251108-090531.jpg", "芝生から望む海と島"],
  ["DSC_20251108-093100.jpg", "窓枠越しの海"],
  ["DSC_20251108-102353.jpg", "丘の上から見た海と畑"],
  ["DSC_20251108-102451.jpg", "畑の先に広がる青い海"],
  ["DSC_20251229-120536.jpg", "切り株の上の雪だるま"],
  ["Z52_20260101-152119.jpg", "笑顔の柴犬"],
  ["Z52_20260104-184608.jpg", "鰹節をのせた肉味噌"],
  ["Z52_20260221-153549.jpg", "坂の上に建つ洋館"],
  ["Z52_20260222-122928.jpg", "吊るされた色とりどりの提灯"],
  ["Z52_20260222-123007.jpg", "赤い提灯の連なる通り"],
  ["Z52_20260223-105006.jpg", "店先に並ぶ器"],
  ["Z52_20260223-105029.jpg", "縁台いっぱいの器"],
  ["Z52_20260223-105259.jpg", "かごに積まれた小鉢"],
  ["Z52_20260223-105414.jpg", "器の並ぶ店構え"],
  ["Z52_20260223-120000.jpg", "軒先に実るみかん"],
  ["Z52_20260223-121354.jpg", "抹茶ケーキとお茶"],
  ["Z52_20260226-114450.jpg", "駿河湾越しの富士山"],
  ["Z52_20260226-140118.jpg", "杉木立の石灯籠"],
  ["Z52_20260226-145021.jpg", "芦ノ湖の鳥居と富士山"],
  ["Z52_20260226-153633.jpg", "鳥居の奥にそびえる富士山"],
  ["Z52_20260226-160005.jpg", "雲の下の芦ノ湖"],
  ["Z52_20260304-120819.jpg", "市場に並ぶエビとロブスター"],
  ["Z52_20260304-125436.jpg", "旗飾りの路地"],
  ["Z52_20260305-165224.jpg", "バルコニーの連なる通り"],
  ["Z52_20260305-165708.jpg", "浜辺に立つキューブの彫刻"],
  ["Z52_20260307-112218.jpg", "鐘楼とオレンジの木"],
  ["Z52_20260307-161922.jpg", "オレンジの木のある坂道"],
  ["Z52_20260308-110621.jpg", "糸杉と塔のある庭園"],
  ["Z52_20260308-112149.jpg", "天窓から差す光"],
  ["Z52_20260308-123618.jpg", "回廊に囲まれた中庭の噴水"],
  ["Z52_20260308-132724.jpg", "石垣の上で休む猫"],
  ["Z52_20260308-132747.jpg", "石垣にうずくまる茶白の猫"],
  ["Z52_20260308-164213.jpg", "フラメンコのポスター"],
  ["Z52_20260309-105556.jpg", "地平線まで続くオリーブ畑"],
  ["Z52_20260309-140152.jpg", "黄色い装飾の建物"],
  ["Z52_20260310-113812.jpg", "緑の壁沿いを歩く黒猫"],
  ["Z52_20260310-120712.jpg", "白壁の路地"],
  ["Z52_20260310-122403.jpg", "鉢植えの並ぶ白い階段"],
  ["Z52_20260310-122510.jpg", "階段に寝そべる白黒の猫"],
  ["Z52_20260310-133915.jpg", "斜面に重なる白い家々"],
  ["Z52_20260312-152236.jpg", "金色の天井画のドーム"],
  ["Z52_20260312-152315.jpg", "壁龕に立つ聖人像"],
  ["Z52_20260905-111055.jpg", "苔むした森の滝"],
  ["Z52_20260906-093710.jpg", "皿に残ったアップルパイ"],
  ["Z52_20260926-205932.jpg", "夜のアメ横"],
  ["Z52_20260926-205945.jpg", "アメ横の人波"],
  ["Z52_4912.jpg", "夜の高架とビル群"],
  ["Z52_20261107-112444.jpg", "御嶽駅の木造駅舎"],
  ["Z52_4923.jpg", "軒先の玉こんにゃく"],
] as const;

type PhotographDetails = Partial<Pick<Photograph, "location" | "year" | "category" | "equipment" | "comment">>;

const photographDetails: Record<string, PhotographDetails> = {};

const portraitFiles = new Set([
  "DSC_4680.jpeg",
  "DSC_7252.jpeg",
  "DSC_7351.jpg",
  "DSC_7407.jpg",
  "DSC_8423-2.jpg",
  "Z52_0266.jpg",
  "Z52_0742.jpg",
  "Z52_0914.jpg",
  "Z52_0962.jpg",
  "Z52_2383.jpg",
  "Z52_2390.jpg",
  "Z52_4120.jpg",
  "Z52_4931.jpg",
  "Z52_5001.jpg",
  "Z52_5071.jpg",
  "Z52_5073.jpg",
  "DSC_20250911-142948.jpg",
  "DSC_20251002-095729.jpg",
  "DSC_20251002-101806.jpg",
  "DSC_20251006-190658.jpg",
  "DSC_20251006-190949.jpg",
  "DSC_20251018-163328.jpg",
  "DSC_20251018-171225.jpg",
  "DSC_20251018-183507.jpg",
  "DSC_20251021-055626.jpg",
  "DSC_6361.jpg",
  "DSC_20251023-085638.jpg",
  "DSC_20251023-090433.jpg",
  "DSC_20251023-144029.jpg",
  "DSC_20251031-192117.jpg",
  "DSC_20251101-143721.jpg",
  "DSC_20251107-165055.jpg",
  "DSC_20251107-170750.jpg",
  "DSC_20251107-170845.jpg",
  "DSC_20251108-093100.jpg",
  "Z52_20260101-152119.jpg",
  "Z52_20260223-105259.jpg",
  "Z52_20260223-105414.jpg",
  "Z52_20260223-120000.jpg",
  "Z52_20260226-140118.jpg",
  "Z52_20260226-145021.jpg",
  "Z52_20260226-153633.jpg",
  "Z52_20260304-125436.jpg",
  "Z52_20260305-165224.jpg",
  "Z52_20260305-165708.jpg",
  "Z52_20260307-112218.jpg",
  "Z52_20260307-161922.jpg",
  "Z52_20260308-123618.jpg",
  "Z52_20260308-132724.jpg",
  "Z52_20260308-132747.jpg",
  "Z52_20260308-164213.jpg",
  "Z52_20260309-140152.jpg",
  "Z52_20260310-120712.jpg",
  "Z52_20260312-152315.jpg",
  "Z52_20260926-205932.jpg",
  "Z52_4912.jpg",
  "Z52_20261107-112444.jpg",
  "Z52_4923.jpg",
]);

const exifByFile: Record<string, PhotoExif> = photoExif;

const formatSettings = (exif: PhotoExif) => {
  const parts = [
    exif.focalLength ? `${exif.focalLength}mm` : undefined,
    exif.aperture,
    exif.exposure,
    exif.iso ? `ISO ${exif.iso}` : undefined,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(" / ") : undefined;
};

export const photographs: Photograph[] = photoAssets.map(([file, alt]) => {
  const details = photographDetails[file] ?? {};
  const exif = exifByFile[file] ?? {};
  const placeId = photoPlaceIds[file];
  const place = placeId ? places[placeId] : undefined;
  const exifEquipment = [exif.camera, exif.lens].filter((item): item is string => Boolean(item));

  return {
    slug: file.replace(/\.(jpe?g)$/i, "").toLowerCase(),
    location: details.location ?? place?.label ?? "",
    place,
    takenAt: exif.takenAt,
    settings: formatSettings(exif),
    year: details.year ?? exif.takenAt?.slice(0, 4) ?? "",
    category: details.category ?? "",
    equipment: details.equipment ?? (exifEquipment.length > 0 ? exifEquipment : ["Nikon"]),
    comment: details.comment ?? "",
    alt,
    orientation: portraitFiles.has(file) ? "portrait" : "landscape",
    src: withBasePath(`/images/photography/${file.replace(/\.(jpe?g)$/i, ".webp")}`),
  };
});
