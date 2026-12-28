// 高さの格子から等高線を引く共通処理（トップ・Lab の等高線、about の等高線で使う）

// マーチングスクエア: 4隅の状態(左上8 右上4 右下2 左下1) → 結ぶ辺(0上 1右 2下 3左)
const SEGMENTS: readonly (readonly [number, number])[][] = [
  [], [[3, 2]], [[2, 1]], [[3, 1]], [[0, 1]], [[0, 1], [3, 2]], [[0, 2]], [[0, 3]],
  [[0, 3]], [[0, 2]], [[0, 3], [2, 1]], [[0, 1]], [[3, 1]], [[2, 1]], [[3, 2]], [],
];

export type ContourPaths = {
  /** 主曲線 */
  thin: Path2D;
  /** 計曲線（5本ごと） */
  indexLines: Path2D;
  /** 最上段（頂上）の等高線 */
  summit: Path2D;
};

/**
 * cols × rows の高さ（0〜1）の格子 field から、levels 段に分けた等高線を引く。
 * 格子の間隔は cell(px)。線の種類ごとに Path2D にまとめるので、描画は stroke 3回で済む
 */
export function traceContours(field: Float32Array, cols: number, rows: number, cell: number, levels: number): ContourPaths {
  const paths: ContourPaths = { thin: new Path2D(), indexLines: new Path2D(), summit: new Path2D() };
  // マスごとに関数を作らないよう、今のマスの値はループの外の変数に持つ
  let x = 0;
  let y = 0;
  let a = 0;
  let b = 0;
  let c = 0;
  let d = 0;
  let threshold = 0;
  const edgeX = (edge: number) =>
    edge === 0 ? x + ((threshold - a) / (b - a)) * cell
      : edge === 1 ? x + cell
        : edge === 2 ? x + ((threshold - d) / (c - d)) * cell
          : x;
  const edgeY = (edge: number) =>
    edge === 0 ? y
      : edge === 1 ? y + ((threshold - b) / (c - b)) * cell
        : edge === 2 ? y + cell
          : y + ((threshold - a) / (d - a)) * cell;

  for (let j = 0; j < rows - 1; j += 1) {
    for (let i = 0; i < cols - 1; i += 1) {
      a = field[j * cols + i];
      b = field[j * cols + i + 1];
      c = field[(j + 1) * cols + i + 1];
      d = field[(j + 1) * cols + i];
      x = i * cell;
      y = j * cell;
      // このマスの高さの範囲にかかる段だけを調べる（ほとんどのマスは0〜1段で済む）
      const first = Math.max(1, Math.floor(Math.min(a, b, c, d) * levels));
      const last = Math.min(levels - 1, Math.ceil(Math.max(a, b, c, d) * levels));
      for (let k = first; k <= last; k += 1) {
        threshold = k / levels;
        const state = (a > threshold ? 8 : 0) | (b > threshold ? 4 : 0) | (c > threshold ? 2 : 0) | (d > threshold ? 1 : 0);
        if (state === 0 || state === 15) continue;
        const path = k === levels - 1 ? paths.summit : k % 5 === 0 ? paths.indexLines : paths.thin;
        for (const [from, to] of SEGMENTS[state]) {
          path.moveTo(edgeX(from), edgeY(from));
          path.lineTo(edgeX(to), edgeY(to));
        }
      }
    }
  }
  return paths;
}
