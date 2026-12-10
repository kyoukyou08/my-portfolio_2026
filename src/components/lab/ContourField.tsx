"use client";

import { useEffect, useRef, useState } from "react";
import { createNoise3D, fitCanvas, prefersReducedMotion } from "@/components/lab/canvas";

const CELL = 7;
const NOISE_SCALE = 1 / 190;
const TIME_SPEED = 0.00005;
const CURSOR_PEAK = { height: 0.32, radius: 95 };
const MAX_PEAKS = 12;

type Peak = { x: number; y: number; height: number; radius: number };

// マーチングスクエア: 4隅の状態(左上8 右上4 右下2 左下1) → 結ぶ辺(0上 1右 2下 3左)
const SEGMENTS: number[][][] = [
  [], [[3, 2]], [[2, 1]], [[3, 1]], [[0, 1]], [[0, 1], [3, 2]], [[0, 2]], [[0, 3]],
  [[0, 3]], [[0, 2]], [[0, 3], [2, 1]], [[0, 1]], [[3, 1]], [[2, 1]], [[3, 2]], [],
];

type Props = {
  /** false にすると操作パネルを出さず、キャンバスと標高の読み取り値だけにする（トップのヒーロー用） */
  controls?: boolean;
};

export default function ContourField({ controls = true }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const [levels, setLevels] = useState(16);
  const [playing, setPlaying] = useState(true);
  const levelsRef = useRef(levels);
  const playingRef = useRef(playing);

  useEffect(() => {
    levelsRef.current = levels;
    playingRef.current = playing;
  }, [levels, playing]);

  useEffect(() => {
    if (prefersReducedMotion()) setPlaying(false);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const noise = createNoise3D(20261209);
    const pointer = { x: -9999, y: -9999, targetX: -9999, targetY: -9999, inside: false, strength: 0 };
    const peaks: Peak[] = [];
    let size = fitCanvas(canvas);
    let cols = 0;
    let rows = 0;
    let field = new Float32Array(0);
    let time = 0;
    let last = performance.now();
    let frame = 0;

    const resize = () => {
      size = fitCanvas(canvas);
      cols = Math.ceil(size.width / CELL) + 1;
      rows = Math.ceil(size.height / CELL) + 1;
      field = new Float32Array(cols * rows);
    };
    resize();

    const heightAt = (x: number, y: number, z: number) => {
      const nx = x * NOISE_SCALE;
      const ny = y * NOISE_SCALE;
      let value = noise(nx, ny, z) * 0.6 + noise(nx * 2.1, ny * 2.1, z * 1.4) * 0.28 + noise(nx * 4.3, ny * 4.3, z * 1.9) * 0.12;
      value = (value - 0.5) * 1.7 + 0.5;
      if (pointer.strength > 0.001) {
        const d2 = (x - pointer.x) ** 2 + (y - pointer.y) ** 2;
        value += CURSOR_PEAK.height * pointer.strength * Math.exp(-d2 / (CURSOR_PEAK.radius ** 2));
      }
      for (const peak of peaks) {
        const d2 = (x - peak.x) ** 2 + (y - peak.y) ** 2;
        value += peak.height * Math.exp(-d2 / (peak.radius ** 2));
      }
      return value;
    };

    const draw = () => {
      const { ctx, width, height } = size;
      if (!ctx) return;
      const z = time;

      for (let j = 0; j < rows; j += 1) {
        for (let i = 0; i < cols; i += 1) field[j * cols + i] = heightAt(i * CELL, j * CELL, z);
      }

      ctx.clearRect(0, 0, width, height);
      const levelCount = levelsRef.current;
      const thin = new Path2D();
      const index = new Path2D();
      const summit = new Path2D();

      for (let k = 1; k < levelCount; k += 1) {
        const threshold = k / levelCount;
        const path = k === levelCount - 1 ? summit : k % 5 === 0 ? index : thin;

        for (let j = 0; j < rows - 1; j += 1) {
          for (let i = 0; i < cols - 1; i += 1) {
            const a = field[j * cols + i];
            const b = field[j * cols + i + 1];
            const c = field[(j + 1) * cols + i + 1];
            const d = field[(j + 1) * cols + i];
            const state = (a > threshold ? 8 : 0) | (b > threshold ? 4 : 0) | (c > threshold ? 2 : 0) | (d > threshold ? 1 : 0);
            if (state === 0 || state === 15) continue;

            const x = i * CELL;
            const y = j * CELL;
            const edgePoint = (edge: number): [number, number] => {
              switch (edge) {
                case 0: return [x + ((threshold - a) / (b - a)) * CELL, y];
                case 1: return [x + CELL, y + ((threshold - b) / (c - b)) * CELL];
                case 2: return [x + ((threshold - d) / (c - d)) * CELL, y + CELL];
                default: return [x, y + ((threshold - a) / (d - a)) * CELL];
              }
            };

            for (const [from, to] of SEGMENTS[state]) {
              const [x1, y1] = edgePoint(from);
              const [x2, y2] = edgePoint(to);
              path.moveTo(x1, y1);
              path.lineTo(x2, y2);
            }
          }
        }
      }

      ctx.lineCap = "round";
      ctx.strokeStyle = "#a7a39a";
      ctx.lineWidth = 0.7;
      ctx.stroke(thin);
      ctx.strokeStyle = "#2b2a28";
      ctx.lineWidth = 1.4;
      ctx.stroke(index);
      ctx.strokeStyle = "#ec524b";
      ctx.lineWidth = 1.6;
      ctx.stroke(summit);

      if (readoutRef.current) {
        const elevation = pointer.inside ? heightAt(pointer.targetX, pointer.targetY, z) : null;
        readoutRef.current.textContent = elevation === null
          ? `${levelCount} LEVELS / ${peaks.length} PEAKS`
          : `ELEV ${Math.round(elevation * 1000)}m  ·  X ${Math.round(pointer.targetX)}  Y ${Math.round(pointer.targetY)}`;
      }
    };

    const tick = (now: number) => {
      const delta = Math.min(now - last, 64);
      last = now;
      if (playingRef.current) time += delta * TIME_SPEED;

      pointer.x += (pointer.targetX - pointer.x) * 0.12;
      pointer.y += (pointer.targetY - pointer.y) * 0.12;
      pointer.strength += ((pointer.inside ? 1 : 0) - pointer.strength) * 0.06;
      for (let p = peaks.length - 1; p >= 0; p -= 1) {
        if (playingRef.current) peaks[p].height *= 0.9985;
        if (peaks[p].height < 0.02) peaks.splice(p, 1);
      }

      draw();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const toLocal = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };
    const handleMove = (event: PointerEvent) => {
      const { x, y } = toLocal(event);
      if (!pointer.inside) {
        pointer.x = x;
        pointer.y = y;
      }
      pointer.targetX = x;
      pointer.targetY = y;
      pointer.inside = true;
    };
    const handleLeave = () => {
      pointer.inside = false;
    };
    const handleDown = (event: PointerEvent) => {
      const { x, y } = toLocal(event);
      peaks.push({ x, y, height: 0.38, radius: 60 + Math.random() * 60 });
      if (peaks.length > MAX_PEAKS) peaks.shift();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener("pointermove", handleMove);
    canvas.addEventListener("pointerleave", handleLeave);
    canvas.addEventListener("pointerdown", handleDown);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointermove", handleMove);
      canvas.removeEventListener("pointerleave", handleLeave);
      canvas.removeEventListener("pointerdown", handleDown);
    };
  }, []);

  if (!controls) {
    return (
      <div className="contour-bare">
        <canvas
          ref={canvasRef}
          className="lab-canvas lab-canvas-contour contour-bare-canvas"
          role="img"
          aria-label="ノイズから生成された等高線。カーソルで地形が隆起し、クリックで山が残る"
        />
        <span ref={readoutRef} className="contour-bare-readout" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="lab-stage">
      <canvas
        ref={canvasRef}
        className="lab-canvas lab-canvas-contour"
        role="img"
        aria-label="ノイズから生成された等高線。カーソルで地形が隆起し、クリックで山が残る"
      />
      <div className="lab-controls">
        <span ref={readoutRef} className="lab-readout" aria-hidden="true" />
        <label className="lab-range">
          <span>等高線</span>
          <input
            type="range"
            min={6}
            max={30}
            value={levels}
            onChange={(event) => setLevels(Number(event.target.value))}
          />
          <output>{levels}</output>
        </label>
        <button className="lab-button" type="button" onClick={() => setPlaying((value) => !value)} aria-pressed={!playing}>
          {playing ? "一時停止" : "再生"}
        </button>
      </div>
    </div>
  );
}
