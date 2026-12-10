// 撮影地マップ用のドット地図データを生成する。
// 実行: npm run map:dots → src/data/mapDots.json
// 地図ライブラリは本番バンドルに含めず、SVGパス文字列と投影パラメータだけを書き出す。
// 投影は正距円筒図法に基準緯度の補正をかけたもの（x = (lon - minLon) * kx * scale）。

import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { geoContains, geoPath, geoTransform } from "d3-geo";
import { feature } from "topojson-client";

const require = createRequire(import.meta.url);
const load = (name) => JSON.parse(readFileSync(require.resolve(`world-atlas/${name}`), "utf8"));

const JAPAN_ID = "392";

const VIEWS = {
  japan: { resolution: "10m", bounds: [128.4, 27.8, 146.0, 45.6], latStep: 0.12, refLat: 37, scale: 40, homeOnly: true, outline: true },
  world: { resolution: "110m", bounds: [-180, -56, 180, 78], latStep: 2.2, refLat: 0, scale: 4 },
};

const fixed = (value) => Number(value.toFixed(1));

const output = {};

for (const [name, view] of Object.entries(VIEWS)) {
  const topology = load(`countries-${view.resolution}.json`);
  const countries = feature(topology, topology.objects.countries).features;
  const japan = countries.find((country) => country.id === JAPAN_ID);
  const others = { type: "FeatureCollection", features: countries.filter((country) => country !== japan) };

  const [minLon, minLat, maxLon, maxLat] = view.bounds;
  const kx = Math.cos((view.refLat * Math.PI) / 180);
  const lonStep = view.latStep / kx;
  const width = (maxLon - minLon) * kx * view.scale;
  const height = (maxLat - minLat) * view.scale;
  const paths = { home: [], land: [] };

  for (let lat = maxLat; lat >= minLat; lat -= view.latStep) {
    for (let lon = minLon; lon <= maxLon; lon += lonStep) {
      const point = [lon, lat];
      const layer = geoContains(japan, point) ? "home" : !view.homeOnly && geoContains(others, point) ? "land" : null;
      if (!layer) continue;
      const x = (lon - minLon) * kx * view.scale;
      const y = (maxLat - lat) * view.scale;
      paths[layer].push(`M${fixed(x)} ${fixed(y)}h0`);
    }
  }

  // 拡大時に重ねる海岸線（SVGパス）。ドットだけでは拡大すると形が分からなくなるため
  // 直前の点から 0.25 単位（最大拡大時に数px）未満の点は間引く
  let last = null;
  const projection = geoTransform({
    lineStart() {
      last = null;
      this.stream.lineStart();
    },
    point(lon, lat) {
      const x = (lon - minLon) * kx * view.scale;
      const y = (maxLat - lat) * view.scale;
      if (last && Math.hypot(x - last[0], y - last[1]) < 0.25) return;
      last = [x, y];
      this.stream.point(x, y);
    },
  });
  const outline = view.outline ? geoPath(projection).digits(1)(japan) ?? "" : "";

  output[name] = {
    bounds: view.bounds,
    kx: Number(kx.toFixed(4)),
    scale: view.scale,
    width: fixed(width),
    height: fixed(height),
    dotSize: fixed(view.latStep * view.scale * 0.42),
    home: paths.home.join(""),
    land: paths.land.join(""),
    outline,
  };
  console.log(`${name}: home ${paths.home.length} / land ${paths.land.length} dots / outline ${outline.length} chars`);
}

const outPath = fileURLToPath(new URL("../src/data/mapDots.json", import.meta.url));
writeFileSync(outPath, `${JSON.stringify(output)}\n`);
console.log(`wrote ${outPath}`);
