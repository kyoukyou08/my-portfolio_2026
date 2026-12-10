// 手描き風の線を作るための共通処理（ローディングの円、ナビの丸、見出しの等高線で使う）

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const fmt = (n: number) => n.toFixed(2);

/** シード付き乱数。SSR とクライアントで線の形を一致させるため */
export function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 鉛筆で描いたような円。少し楕円で傾き、始点と終点が重ならず行き過ぎる */
export function pencilPath(seed: number, cx: number, cy: number, radius: number) {
  return pencilEllipse(seed, cx, cy, radius * 1.03, radius * 0.97);
}

/** 鉛筆で描いたような楕円（写真を丸く囲うときに使う） */
export function pencilEllipse(seed: number, cx: number, cy: number, rx: number, ry: number) {
  const rand = mulberry32(seed);
  const start = -Math.PI * 0.6 + (rand() - 0.5) * 0.3;
  const sweep = Math.PI * 2 + 0.45 + rand() * 0.25;
  const p1 = rand() * Math.PI * 2;
  const p2 = rand() * Math.PI * 2;
  const tilt = (rand() - 0.5) * 0.35;
  const steps = 120;
  let d = "";
  for (let i = 0; i <= steps; i += 1) {
    const s = i / steps;
    const a = start + sweep * s;
    const k = (1 + 0.024 * Math.sin(a * 2 + p1) + 0.012 * Math.sin(a * 3 + p2) + lerp(-0.046, 0.054, s) + (rand() - 0.5) * 0.007);
    const ex = rx * k * Math.cos(a);
    const ey = ry * k * Math.sin(a);
    const x = cx + ex * Math.cos(tilt) - ey * Math.sin(tilt);
    const y = cy + ex * Math.sin(tilt) + ey * Math.cos(tilt);
    d += `${i === 0 ? "M" : "L"}${fmt(x)} ${fmt(y)}`;
  }
  return d;
}

/** 横に流れる等高線（区切り線用）。width×height の中に count 本 */
export function contourLines(seed: number, width: number, height: number, count: number) {
  const rand = mulberry32(seed);
  const waves = Array.from({ length: 3 }, () => ({ f: 1 + rand() * 3, p: rand() * Math.PI * 2, a: 0.3 + rand() * 0.7 }));
  return Array.from({ length: count }, (_, k) => {
    const base = ((k + 1) / (count + 1)) * height;
    const amp = height * 0.16 * (1 + k * 0.25);
    const steps = 80;
    let d = "";
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const y = base + waves.reduce((sum, w) => sum + w.a * Math.sin(t * Math.PI * 2 * w.f + w.p + k * 0.35), 0) * amp / 2;
      d += `${i === 0 ? "M" : "L"}${fmt(t * width)} ${fmt(y)}`;
    }
    return d;
  });
}
