"use client";

import { useEffect, useRef } from "react";

/** 絞り羽根の枚数 */
const BLADES = 7;
/** 羽根が閉じながら回る量(rad) */
const TWIST = 0.9;

/**
 * シャッターを切る流れ(ms)。focus: 半押しで AF 枠が合焦するまで / close: 羽根が閉じきるまで /
 * hold: 閉じたまま / open: 開ききるまで。AF 枠の CSS animation（.profile-contour-af）と揃える
 */
export const SHUTTER_TIMING = { focus: 420, close: 120, hold: 70, open: 200 };
export const SHUTTER_TOTAL = SHUTTER_TIMING.focus + SHUTTER_TIMING.close + SHUTTER_TIMING.hold + SHUTTER_TIMING.open;

const easeIn = (t: number) => t * t * t;
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/**
 * 写真の詳細から戻るときの演出。半押しで AF 枠が合い、絞り羽根が回りながら閉じて開く。
 * マウントするたびに 1 回だけ切る（親は key を変えて出し直す）
 */
export default function ShutterIris() {
  const svgRef = useRef<SVGSVGElement>(null);
  const bladeRefs = useRef<(SVGPathElement | null)[]>([]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const { width, height } = svg.getBoundingClientRect();
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    const cx = width / 2;
    const cy = height / 2;
    // 開ききったとき、穴（正多角形）が枠全体を含む大きさ
    const openRadius = Math.hypot(width, height) / 2 + 4;
    const far = Math.hypot(width, height) * 2;
    const half = Math.tan(Math.PI / BLADES);

    /**
     * 穴の内接円の半径 r で羽根を描く。羽根 k は「中心から角度 φ の方向に r 離れた接線」より外側を覆う板で、
     * 全羽根の内側の辺が正多角形の穴になる。閉じるほど φ を回して、羽根がねじれながら閉じるように見せる
     */
    const render = (radius: number) => {
      const closed = 1 - radius / openRadius;
      bladeRefs.current.forEach((blade, k) => {
        if (!blade) return;
        const phi = (k * 2 * Math.PI) / BLADES + closed * TWIST;
        const nx = Math.cos(phi);
        const ny = Math.sin(phi);
        const dx = -ny;
        const dy = nx;
        const tx = cx + nx * radius;
        const ty = cy + ny * radius;
        const back = radius * half + 2;
        const x1 = tx - dx * back;
        const y1 = ty - dy * back;
        const x2 = tx + dx * far;
        const y2 = ty + dy * far;
        blade.setAttribute(
          "d",
          `M${x1} ${y1}L${x2} ${y2}L${x2 + nx * far} ${y2 + ny * far}L${x1 + nx * far} ${y1 + ny * far}Z`,
        );
      });
    };

    const { focus, close, hold, open } = SHUTTER_TIMING;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = now - start;
      let radius = openRadius;
      if (t >= focus && t < focus + close) radius = openRadius * (1 - easeIn((t - focus) / close));
      else if (t >= focus + close && t < focus + close + hold) radius = 0;
      else if (t >= focus + close + hold) radius = openRadius * easeOut(Math.min(1, (t - focus - close - hold) / open));
      render(radius);
      if (t < SHUTTER_TOTAL) frame = requestAnimationFrame(tick);
    };
    render(openRadius);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <span className="profile-contour-shutter" aria-hidden="true">
      <span className="profile-contour-af">
        <i />
        <i />
        <i />
        <i />
      </span>
      <svg ref={svgRef} className="profile-contour-iris">
        {Array.from({ length: BLADES }, (_, k) => (
          <path
            key={k}
            ref={(element) => {
              bladeRefs.current[k] = element;
            }}
          />
        ))}
      </svg>
    </span>
  );
}
