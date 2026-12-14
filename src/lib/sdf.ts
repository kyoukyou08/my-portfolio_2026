/** 符号付き距離場（SDF）。等高線を図形に沿わせるために使う。値は px、図形の内側が負 */

export type Point = [number, number];
export type Rect = { x: number; y: number; width: number; height: number };

/** 点から多角形の境界までの符号付き距離 */
export function polygonDistance(x: number, y: number, polygon: Point[]) {
  let minSquared = Infinity;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const [ax, ay] = polygon[j];
    const [bx, by] = polygon[i];
    if (by > y !== ay > y && x < ((ax - bx) * (y - by)) / (ay - by) + bx) inside = !inside;
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    const squared = (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2;
    if (squared < minSquared) minSquared = squared;
  }
  const distance = Math.sqrt(minSquared);
  return inside ? -distance : distance;
}

/** 点から角丸矩形の境界までの符号付き距離 */
export function roundedRectDistance(x: number, y: number, rect: Rect, radius: number) {
  const qx = Math.abs(x - (rect.x + rect.width / 2)) - rect.width / 2 + radius;
  const qy = Math.abs(y - (rect.y + rect.height / 2)) - rect.height / 2 + radius;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius;
}

export type DistanceGrid = {
  distance: Float32Array;
  /** 外向きの単位勾配（等高線を押し出す向き） */
  gx: Float32Array;
  gy: Float32Array;
};

/** cols × rows の格子点（間隔 cell px）で距離と勾配を事前計算する */
export function buildDistanceGrid(cols: number, rows: number, cell: number, distanceAt: (x: number, y: number) => number): DistanceGrid {
  const distance = new Float32Array(cols * rows);
  const gx = new Float32Array(cols * rows);
  const gy = new Float32Array(cols * rows);
  for (let j = 0; j < rows; j += 1) {
    for (let i = 0; i < cols; i += 1) distance[j * cols + i] = distanceAt(i * cell, j * cell);
  }
  for (let j = 0; j < rows; j += 1) {
    for (let i = 0; i < cols; i += 1) {
      const dx = distance[j * cols + Math.min(i + 1, cols - 1)] - distance[j * cols + Math.max(i - 1, 0)];
      const dy = distance[Math.min(j + 1, rows - 1) * cols + i] - distance[Math.max(j - 1, 0) * cols + i];
      const length = Math.hypot(dx, dy) || 1;
      gx[j * cols + i] = dx / length;
      gy[j * cols + i] = dy / length;
    }
  }
  return { distance, gx, gy };
}
