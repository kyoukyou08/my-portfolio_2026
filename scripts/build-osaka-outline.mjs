// about ページの等高線で使う「大阪府の輪郭」を生成する。
// 実行: npm run map:osaka → src/data/osakaOutline.json
// 出典: dataofjapan/land (japan.geojson)。本土側の最大ポリゴンだけを使い、
// 正距円筒図法（基準緯度で経度方向を補正）で投影 → Douglas-Peucker で間引き → 0〜1 に正規化する。
// 引数にローカルの geojson パスを渡すとダウンロードせずにそれを使う。

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SOURCE = "https://raw.githubusercontent.com/dataofjapan/land/master/japan.geojson";
const PREF_ID = 27; // 大阪府
const TOLERANCE = 0.007; // 正規化後の座標での間引き許容誤差

const download = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${url} の取得に失敗しました（HTTP ${response.status}）`);
  return response.json();
};

const geojson = process.argv[2] ? JSON.parse(readFileSync(process.argv[2], "utf8")) : await download(SOURCE);

const osaka = geojson.features.find((feature) => feature.properties.id === PREF_ID);
if (!osaka) throw new Error("大阪府が見つかりません");

const polygons = osaka.geometry.type === "MultiPolygon" ? osaka.geometry.coordinates : [osaka.geometry.coordinates];
const ring = polygons.map((polygon) => polygon[0]).sort((a, b) => b.length - a.length)[0];

const lats = ring.map(([, lat]) => lat);
const lons = ring.map(([lon]) => lon);
const minLon = Math.min(...lons);
const maxLon = Math.max(...lons);
const minLat = Math.min(...lats);
const maxLat = Math.max(...lats);
const kx = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);
const width = (maxLon - minLon) * kx;
const height = maxLat - minLat;
const span = Math.max(width, height);

// 長辺を 1 とした座標（y は下向き）
const projected = ring.map(([lon, lat]) => [((lon - minLon) * kx) / span, (maxLat - lat) / span]);

const simplify = (points, tolerance) => {
  if (points.length < 3) return points;
  const [ax, ay] = points[0];
  const [bx, by] = points[points.length - 1];
  const dx = bx - ax;
  const dy = by - ay;
  const length = Math.hypot(dx, dy) || 1;
  let maxDistance = 0;
  let index = 0;
  for (let i = 1; i < points.length - 1; i += 1) {
    const [px, py] = points[i];
    const distance = Math.abs(dy * px - dx * py + bx * ay - by * ax) / length;
    if (distance > maxDistance) {
      maxDistance = distance;
      index = i;
    }
  }
  if (maxDistance <= tolerance) return [points[0], points[points.length - 1]];
  const left = simplify(points.slice(0, index + 1), tolerance);
  const right = simplify(points.slice(index), tolerance);
  return [...left.slice(0, -1), ...right];
};

// 閉じたリングは始点=終点なので、最も遠い点で2分割してから間引く
const open = projected.slice(0, -1);
let far = 0;
let farDistance = 0;
open.forEach(([x, y], i) => {
  const distance = Math.hypot(x - open[0][0], y - open[0][1]);
  if (distance > farDistance) {
    farDistance = distance;
    far = i;
  }
});
const simplified = [
  ...simplify(open.slice(0, far + 1), TOLERANCE).slice(0, -1),
  ...simplify([...open.slice(far), open[0]], TOLERANCE).slice(0, -1),
];

const round = (value) => Number(value.toFixed(4));
const output = {
  source: SOURCE,
  bounds: [minLon, minLat, maxLon, maxLat].map((value) => Number(value.toFixed(4))),
  width: round(width / span),
  height: round(height / span),
  points: simplified.map(([x, y]) => [round(x), round(y)]),
};

const target = fileURLToPath(new URL("../src/data/osakaOutline.json", import.meta.url));
writeFileSync(target, `${JSON.stringify(output)}\n`);
console.log(`osakaOutline.json: ${ring.length} → ${simplified.length} points (${output.width} x ${output.height})`);
