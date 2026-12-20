// 元のJPGをサイト用の WebP に変換して public/images/photography に置き、
// 掲載中の全写真の縦横サイズを src/data/photoSizes.json に書き出す（縦位置・横位置の判定に使う）。
//
// 実行: npm run photos:import -- <JPGのパス...>
//       引数なしで実行すると、変換はせずに photoSizes.json だけを作り直す。
//
// - 長辺 1620px に縮小し、WebP（画質 82）で保存する。出力名は元のファイル名の拡張子を .webp にしたもの
// - EXIF・GPS などのメタデータは書き出さない（sharp は withMetadata() を呼ばない限り付けない）。
//   撮影日や機材は npm run photos:exif で src/data/photoExif.json に必要な分だけ書き出す

import { readdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const LONG_EDGE = 1620;
const QUALITY = 82;

const publishedDir = fileURLToPath(new URL("../public/images/photography/", import.meta.url));
const sizesPath = fileURLToPath(new URL("../src/data/photoSizes.json", import.meta.url));

for (const input of process.argv.slice(2)) {
  if (!/\.jpe?g$/i.test(input)) {
    console.error(`skip (JPGではない): ${input}`);
    continue;
  }
  const output = join(publishedDir, basename(input).replace(/\.jpe?g$/i, ".webp"));
  await sharp(input)
    .rotate() // EXIF の向きを画素に反映してから、メタデータごと捨てる
    .resize({ width: LONG_EDGE, height: LONG_EDGE, fit: "inside", withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toFile(output);
  console.log(`${input} → ${output}`);
}

const sizes = {};
for (const file of readdirSync(publishedDir).filter((name) => name.endsWith(".webp")).sort()) {
  const { width, height } = await sharp(join(publishedDir, file)).metadata();
  sizes[file] = [width, height];
}
// 1写真1行にして、差分を見やすくする
const lines = Object.entries(sizes).map(([file, size]) => `  ${JSON.stringify(file)}: ${JSON.stringify(size)}`);
writeFileSync(sizesPath, `{\n${lines.join(",\n")}\n}\n`);
console.log(`${Object.keys(sizes).length} photos → ${sizesPath}`);
