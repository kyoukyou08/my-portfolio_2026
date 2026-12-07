import { withBasePath } from "@/lib/paths";

export type Photograph = {
  title: string;
  location: string;
  year: string;
  category: string;
  alt: string;
  orientation: "portrait" | "landscape";
  /** public/ 内の画像パス */
  src?: string;
};

const photoAssets = [
  ["DA55ABE0-B0F2-443E-B6FB-9857448378BB.jpg", "Ptarmigan", "岩場に立つライチョウ"],
  ["DSC_4676.jpg", "Shadows", "光と影が広がる石畳"],
  ["DSC_4680.jpeg", "Silhouette", "窓辺を歩く人のシルエット"],
  ["DSC_6153.jpg", "Pine", "松の茂みに佇む鳥"],
  ["DSC_6162.jpg", "Foraging", "松の枝で餌を探す鳥"],
  ["DSC_6186.jpg", "Traverse", "岩場を歩くライチョウ"],
  ["DSC_6211.jpg", "Meadow", "草地に立つライチョウ"],
  ["DSC_6213.jpg", "Portrait", "岩場のライチョウ"],
  ["DSC_6388.jpg", "Mist", "朝霧の農地"],
  ["DSC_6971.jpg", "Rest", "眠る白猫"],
  ["DSC_7003.jpg", "Steps", "石段に座る白猫"],
  ["DSC_7252.jpeg", "Drift", "木の枝にかかる白い袋"],
  ["DSC_7351.jpg", "Citrus", "葉の間に実る柑橘"],
  ["DSC_7394.jpg", "Nightfall", "夜の街を流れる光"],
  ["DSC_7407.jpg", "Visitor", "花の前に座る猫"],
  ["DSC_7409.jpg", "Doorway", "店先の猫"],
  ["DSC_7532.jpg", "Waterfowl", "水面を泳ぐ三羽のカモ"],
  ["DSC_8188.jpg", "Sparrow", "夕陽の中のスズメ"],
  ["DSC_8423-2.jpg", "Poinsettia", "暗闇に浮かぶ赤い花"],
  ["DSC_8445-2.jpg", "Spines", "光に照らされたサボテン"],
  ["DSC_8445.jpg", "Cactus", "光に照らされたサボテン"],
  ["DSC_8685.jpg", "Dove", "羽を休めるキジバト"],
  ["Z52_0266.jpg", "Vending", "自動販売機のある街角"],
  ["Z52_0337.jpg", "Clouds", "草原の丘に広がる雲"],
  ["Z52_0519.jpg", "Traffic", "車と影を見下ろす街角"],
  ["Z52_0683-2.jpg", "Heron", "建物の屋根に立つアオサギ"],
  ["Z52_0686.jpg", "Perch", "壁の上のアオサギ"],
  ["Z52_0742.jpg", "Lanterns", "提灯の連なる商店街"],
  ["Z52_0912.jpg", "Mural", "青いキャラクターの壁画"],
  ["Z52_0914.jpg", "Alley", "雑多な路地の扉"],
  ["Z52_0962.jpg", "Backlight", "逆光に透ける枯れ葉"],
  ["Z52_2383.jpg", "Bridge", "橋の下から見上げた街"],
  ["Z52_2390.jpg", "Neon", "暗い壁に光る赤い看板"],
  ["Z52_2438.jpg", "Blossom", "暗闇に咲く桜"],
  ["Z52_2635-2.jpg", "Fuji", "湖越しに望む富士山"],
  ["Z52_2704-2.jpg", "Valley", "雲に包まれた山の谷間"],
  ["Z52_4119.jpg", "Roma", "夕暮れのローマの街並み"],
  ["Z52_4120.jpg", "Street", "夕空の続くローマの街"],
  ["Z52_4931.jpg", "Monument", "木漏れ日に照らされた石碑"],
  ["Z52_4956.jpg", "Canopy", "木々の間から差す光"],
  ["Z52_5001.jpg", "Tokyo", "東京タワーを見上げて"],
  ["Z52_5029.jpg", "Cafe", "光と影が差し込むカフェ"],
  ["Z52_5071.jpg", "Silvergrass", "夕陽に輝くススキ"],
  ["Z52_5073.jpg", "Sky", "青空とススキ"],
] as const;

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

export const photographs: Photograph[] = photoAssets.map(([file, title, alt]) => ({
  title,
  location: "",
  year: "",
  category: "",
  alt,
  orientation: portraitFiles.has(file) ? "portrait" : "landscape",
  src: withBasePath(`/images/photography/${file.replace(/\.(jpe?g)$/i, ".webp")}`),
}));
