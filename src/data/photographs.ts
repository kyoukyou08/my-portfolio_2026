import { withBasePath } from "@/lib/paths";

export type Photograph = {
  slug: string;
  location: string;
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
  ["DSC_8445-2.jpg", "光に照らされたサボテン"],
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
]);

export const photographs: Photograph[] = photoAssets.map(([file, alt]) => {
  const details = photographDetails[file] ?? {};

  return {
    slug: file.replace(/\.(jpe?g)$/i, "").toLowerCase(),
    location: details.location ?? "大阪",
    year: details.year ?? "",
    category: details.category ?? "",
    equipment: details.equipment ?? ["Nikon"],
    comment: details.comment ?? "",
    alt,
    orientation: portraitFiles.has(file) ? "portrait" : "landscape",
    src: withBasePath(`/images/photography/${file.replace(/\.(jpe?g)$/i, ".webp")}`),
  };
});
