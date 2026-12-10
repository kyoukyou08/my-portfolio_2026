// 撮影地の定義。
// 座標は撮影ポイントではなく市区町村の代表点（役所付近）に丸めて公開する。
// 新しい写真の撮影地を追加するときは、places に市区町村を足し、photoPlaceIds にファイル名を紐づける。

export type Place = {
  id: string;
  /** 詳細ページに出す名前（例: 大阪府 大阪市中央区） */
  label: string;
  /** マップ上でまとめるときの名前（例: 大阪市） */
  area: string;
  country: string;
  lat: number;
  lon: number;
};

const placeList = [
  { id: "tokyo-minato", label: "東京都 港区", area: "東京", country: "日本", lat: 35.658, lon: 139.751 },
  { id: "osaka-chuo", label: "大阪府 大阪市中央区", area: "大阪", country: "日本", lat: 34.681, lon: 135.51 },
  { id: "osaka-kita", label: "大阪府 大阪市北区", area: "大阪", country: "日本", lat: 34.705, lon: 135.498 },
  { id: "osaka-naniwa", label: "大阪府 大阪市浪速区", area: "大阪", country: "日本", lat: 34.659, lon: 135.5 },
  { id: "osaka-nishinari", label: "大阪府 大阪市西成区", area: "大阪", country: "日本", lat: 34.635, lon: 135.496 },
  { id: "osaka-osakasayama", label: "大阪府 大阪狭山市", area: "大阪", country: "日本", lat: 34.504, lon: 135.556 },
  { id: "osaka-chihayaakasaka", label: "大阪府 千早赤阪村", area: "大阪", country: "日本", lat: 34.44, lon: 135.608 },
  { id: "kyoto-sakyo", label: "京都府 京都市左京区", area: "京都", country: "日本", lat: 35.048, lon: 135.782 },
  { id: "shizuoka-izunokuni", label: "静岡県 伊豆の国市", area: "伊豆", country: "日本", lat: 35.028, lon: 138.929 },
  { id: "tokyo-ome", label: "東京都 青梅市", area: "青梅", country: "日本", lat: 35.788, lon: 139.276 },
  { id: "kanagawa-hakone", label: "神奈川県 箱根町", area: "箱根", country: "日本", lat: 35.232, lon: 139.107 },
  { id: "nagano-hakuba", label: "長野県 白馬村", area: "白馬", country: "日本", lat: 36.698, lon: 137.862 },
  { id: "tokyo-taito", label: "東京都 台東区", area: "東京", country: "日本", lat: 35.713, lon: 139.78 },
  { id: "shiga-otsu", label: "滋賀県 大津市", area: "大津", country: "日本", lat: 35.018, lon: 135.855 },
  { id: "kagoshima-amami", label: "鹿児島県 奄美市", area: "奄美", country: "日本", lat: 28.377, lon: 129.494 },
  { id: "spain-barcelona", label: "スペイン バルセロナ", area: "バルセロナ", country: "スペイン", lat: 41.383, lon: 2.177 },
  { id: "spain-granada", label: "スペイン グラナダ", area: "グラナダ", country: "スペイン", lat: 37.176, lon: -3.6 },
  { id: "spain-malaga", label: "スペイン マラガ", area: "マラガ", country: "スペイン", lat: 36.721, lon: -4.421 },
  { id: "vatican", label: "バチカン市国", area: "ローマ", country: "バチカン", lat: 41.904, lon: 12.453 },
  { id: "italy-rome", label: "イタリア ローマ", area: "ローマ", country: "イタリア", lat: 41.893, lon: 12.483 },
] as const satisfies readonly Place[];

export type PlaceId = (typeof placeList)[number]["id"];

export const places: Record<PlaceId, Place> = Object.fromEntries(
  placeList.map((place) => [place.id, place]),
) as Record<PlaceId, Place>;

/** 元ファイル名 → 撮影地。ここにない写真はマップに表示されない */
export const photoPlaceIds: Partial<Record<string, PlaceId>> = {
  // 東京
  "DSC_4676.jpg": "tokyo-minato",
  "DSC_4680.jpeg": "tokyo-minato",
  "Z52_5001.jpg": "tokyo-minato",
  "Z52_5029.jpg": "tokyo-minato",
  "Z52_5071.jpg": "tokyo-minato",
  "Z52_5073.jpg": "tokyo-minato",
  "Z52_4931.jpg": "tokyo-ome",
  "Z52_4956.jpg": "tokyo-ome",
  // 大阪
  "DSC_7252.jpeg": "osaka-chuo",
  "DSC_7394.jpg": "osaka-chuo",
  "Z52_0266.jpg": "osaka-chuo",
  "DSC_8188.jpg": "osaka-kita",
  "Z52_0519.jpg": "osaka-kita",
  "Z52_0912.jpg": "osaka-kita",
  "Z52_0914.jpg": "osaka-kita",
  "Z52_0962.jpg": "osaka-kita",
  "Z52_2383.jpg": "osaka-kita",
  "Z52_2390.jpg": "osaka-kita",
  "Z52_0683-2.jpg": "osaka-naniwa",
  "Z52_0686.jpg": "osaka-naniwa",
  "Z52_0742.jpg": "osaka-naniwa",
  "DSC_7407.jpg": "osaka-nishinari",
  "DSC_7409.jpg": "osaka-nishinari",
  "DSC_6971.jpg": "osaka-osakasayama",
  "DSC_7003.jpg": "osaka-osakasayama",
  "DSC_7351.jpg": "osaka-osakasayama",
  "DSC_7532.jpg": "osaka-osakasayama",
  "Z52_0337.jpg": "osaka-osakasayama",
  "DSC_8685.jpg": "osaka-chihayaakasaka",
  // 京都
  "DSC_8423-2.jpg": "kyoto-sakyo",
  "DSC_8445.jpg": "kyoto-sakyo",
  // 長野
  "DA55ABE0-B0F2-443E-B6FB-9857448378BB.jpg": "nagano-hakuba",
  "DSC_6153.jpg": "nagano-hakuba",
  "DSC_6162.jpg": "nagano-hakuba",
  "DSC_6186.jpg": "nagano-hakuba",
  "DSC_6211.jpg": "nagano-hakuba",
  "DSC_6213.jpg": "nagano-hakuba",
  "DSC_6388.jpg": "nagano-hakuba",
  // 神奈川・静岡
  "Z52_2635-2.jpg": "kanagawa-hakone",
  "Z52_2704-2.jpg": "kanagawa-hakone",
  "Z52_2438.jpg": "shizuoka-izunokuni",
  // 海外
  "Z52_4119.jpg": "italy-rome",
  "Z52_4120.jpg": "italy-rome",
  // 2026-12 追加分
  "DSC_20250918-112641.jpg": "kagoshima-amami",
  "DSC_20251002-095729.jpg": "tokyo-minato",
  "DSC_20251002-101806.jpg": "tokyo-minato",
  "DSC_20251018-163328.jpg": "shiga-otsu",
  "DSC_20251018-171225.jpg": "shiga-otsu",
  "DSC_20251018-173732.jpg": "shiga-otsu",
  "DSC_20251018-183507.jpg": "shiga-otsu",
  "DSC_20251022-110736.jpg": "nagano-hakuba",
  "DSC_6152.jpg": "nagano-hakuba",
  "DSC_6160.jpg": "nagano-hakuba",
  "DSC_6223.jpg": "nagano-hakuba",
  "DSC_20251022-133220.jpg": "nagano-hakuba",
  "DSC_6276.jpg": "nagano-hakuba",
  "DSC_20251022-135442.jpg": "nagano-hakuba",
  "DSC_6361.jpg": "nagano-hakuba",
  "DSC_20251023-085638.jpg": "nagano-hakuba",
  "DSC_20251023-085923.jpg": "nagano-hakuba",
  "DSC_20251023-090433.jpg": "nagano-hakuba",
  "DSC_20251023-090506.jpg": "nagano-hakuba",
  "Z52_20260226-140118.jpg": "kanagawa-hakone",
  "Z52_20260226-145021.jpg": "kanagawa-hakone",
  "Z52_20260226-153633.jpg": "kanagawa-hakone",
  "Z52_20260226-160005.jpg": "kanagawa-hakone",
  "Z52_20260304-120819.jpg": "spain-barcelona",
  "Z52_20260304-125436.jpg": "spain-barcelona",
  "Z52_20260305-165224.jpg": "spain-barcelona",
  "Z52_20260305-165708.jpg": "spain-barcelona",
  "Z52_20260307-161922.jpg": "spain-granada",
  "Z52_20260308-110621.jpg": "spain-granada",
  "Z52_20260308-112149.jpg": "spain-granada",
  "Z52_20260308-123618.jpg": "spain-granada",
  "Z52_20260308-132724.jpg": "spain-granada",
  "Z52_20260308-132747.jpg": "spain-granada",
  "Z52_20260308-164213.jpg": "spain-granada",
  "Z52_20260309-140152.jpg": "spain-malaga",
  "Z52_20260312-152236.jpg": "vatican",
  "Z52_20260312-152315.jpg": "vatican",
  "Z52_20260926-205932.jpg": "tokyo-taito",
  "Z52_20260926-205945.jpg": "tokyo-taito",
  "Z52_20261107-112444.jpg": "tokyo-ome",
  "Z52_4923.jpg": "tokyo-ome",
};
