// 書き出し済みの元JPGからEXIFを読み取り、src/data/photoExif.json を生成する。
// 実行: npm run photos:exif -- <元JPGのディレクトリ>（または環境変数 PHOTO_SOURCE_DIR で指定）
// 手元のフォルダ構成をリポジトリに残さないよう、既定のパスは持たない。
// 位置情報（GPS）は生活圏の特定につながるため出力しない。撮影地は src/data/photoPlaces.ts で手動管理する。
// 撮影日も、撮影地と組み合わせると行動の時期が分かるため年月（YYYY-MM）までにする。

import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import exifr from "exifr";

const sourceDir = process.argv[2] ?? process.env.PHOTO_SOURCE_DIR;
if (!sourceDir || !existsSync(sourceDir)) {
  console.error("元JPGのディレクトリを指定してください: npm run photos:exif -- <ディレクトリ>（または PHOTO_SOURCE_DIR）");
  process.exit(1);
}

const CAMERA_NAMES = {
  "NIKON Z fc": "Nikon Z fc",
  "NIKON Z5_2": "Nikon Z5II",
};

/** Lightroom経由でレンズ名が数値表記になったものを正式名に寄せる */
const LENS_NAMES = {
  "50.0-250.0 mm f/4.5-6.3": "NIKKOR Z DX 50-250mm f/4.5-6.3 VR",
};

const formatExposure = (seconds) => {
  if (!seconds) return undefined;
  return seconds >= 1 ? `${seconds}s` : `1/${Math.round(1 / seconds)}s`;
};

const pad = (value) => String(value).padStart(2, "0");

const publishedDir = fileURLToPath(new URL("../public/images/photography/", import.meta.url));
const isPublished = (file) => existsSync(join(publishedDir, file.replace(/\.jpe?g$/i, ".webp")));

// サイトに掲載している写真（public/images/photography に webp があるもの）だけを対象にする
const files = readdirSync(sourceDir).filter((file) => /\.jpe?g$/i.test(file) && isPublished(file)).sort();
const output = {};

for (const file of files) {
  const exif = await exifr.parse(readFileSync(join(sourceDir, file)), { gps: false, tiff: true, exif: true });
  if (!exif?.Model) continue;

  const taken = exif.DateTimeOriginal instanceof Date ? exif.DateTimeOriginal : undefined;
  const model = String(exif.Model).trim();
  const lens = exif.LensModel ? String(exif.LensModel).trim() : undefined;

  output[file] = {
    takenAt: taken ? `${taken.getFullYear()}-${pad(taken.getMonth() + 1)}` : undefined,
    camera: CAMERA_NAMES[model] ?? model,
    lens: lens ? (LENS_NAMES[lens] ?? lens) : undefined,
    focalLength: exif.FocalLength ? Math.round(exif.FocalLength) : undefined,
    aperture: exif.FNumber ? `f/${exif.FNumber}` : undefined,
    exposure: formatExposure(exif.ExposureTime),
    iso: exif.ISO,
  };
}

const outPath = fileURLToPath(new URL("../src/data/photoExif.json", import.meta.url));
writeFileSync(outPath, `${JSON.stringify(output, null, 2)}\n`);
console.log(`${Object.keys(output).length} photos → ${outPath}`);
