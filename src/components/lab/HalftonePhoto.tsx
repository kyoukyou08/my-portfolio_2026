"use client";

import { useEffect, useRef, useState } from "react";
import { fitCanvas, prefersReducedMotion } from "@/components/lab/canvas";

/** label: ボタンに出す番号（01など） / alt: 写真の説明（読み上げ用） */
export type HalftoneSource = { slug: string; label: string; alt: string; src: string };

type Mode = "mono" | "color";
type Ripple = { x: number; y: number; start: number };

const POINTER_RADIUS = 150;
const POINTER_PUSH = 26;
const RIPPLE_SPEED = 0.55;
const RIPPLE_BAND = 55;
const RIPPLE_LIFE = 1800;

export default function HalftonePhoto({ sources }: { sources: HalftoneSource[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sourceIndex, setSourceIndex] = useState(0);
  const [cell, setCell] = useState(10);
  const [mode, setMode] = useState<Mode>("mono");
  const settingsRef = useRef({ cell, mode });
  const redrawRef = useRef<() => void>(() => {});

  useEffect(() => {
    settingsRef.current = { cell, mode };
    redrawRef.current();
  }, [cell, mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduceMotion = prefersReducedMotion();
    const image = new Image();
    const sampler = document.createElement("canvas");
    const samplerCtx = sampler.getContext("2d", { willReadFrequently: true });
    const pointer = { x: -9999, y: -9999, targetX: -9999, targetY: -9999, strength: 0, inside: false };
    const ripples: Ripple[] = [];
    let size = fitCanvas(canvas);
    let pixels: Uint8ClampedArray | null = null;
    let tones = new Float32Array(0);
    let cols = 0;
    let rows = 0;
    let sampledCell = 0;
    let dirty = true;
    let frame = 0;

    const sample = () => {
      if (!samplerCtx || !image.complete || image.naturalWidth === 0) return;
      const { cell: cellSize } = settingsRef.current;
      cols = Math.ceil(size.width / cellSize);
      rows = Math.ceil(size.height / cellSize);
      sampler.width = cols;
      sampler.height = rows;
      // 表示領域を覆うように中央で切り抜く
      const scale = Math.max(cols / image.naturalWidth, rows / image.naturalHeight);
      const sw = cols / scale;
      const sh = rows / scale;
      samplerCtx.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) / 2, sw, sh, 0, 0, cols, rows);
      pixels = samplerCtx.getImageData(0, 0, cols, rows).data;

      // 写真ごとに明るさの幅を引き伸ばし（上下2%を切り捨て）、濃さ 0〜1 に変換しておく
      const luminance = new Float32Array(cols * rows);
      for (let index = 0; index < luminance.length; index += 1) {
        const offset = index * 4;
        luminance[index] = (0.2126 * pixels[offset] + 0.7152 * pixels[offset + 1] + 0.0722 * pixels[offset + 2]) / 255;
      }
      const sorted = Float32Array.from(luminance).sort();
      const low = sorted[Math.floor(sorted.length * 0.02)];
      const high = sorted[Math.floor(sorted.length * 0.98)];
      const range = Math.max(high - low, 0.05);
      tones = luminance.map((value) => Math.min(1, Math.max(0, 1 - (value - low) / range)) ** 1.35);
      sampledCell = cellSize;
      dirty = true;
    };

    const draw = (now: number) => {
      const { ctx, width, height } = size;
      if (!ctx || !pixels) return;
      const { cell: cellSize, mode: currentMode } = settingsRef.current;
      if (cellSize !== sampledCell) sample();

      ctx.clearRect(0, 0, width, height);
      const base = new Path2D();
      const accent = new Path2D();
      const maxRadius = cellSize * 0.58;

      for (let j = 0; j < rows; j += 1) {
        for (let i = 0; i < cols; i += 1) {
          const offset = (j * cols + i) * 4;
          const r = pixels[offset];
          const g = pixels[offset + 1];
          const b = pixels[offset + 2];
          let radius = Math.sqrt(tones[j * cols + i]) * maxRadius;
          let x = (i + 0.5) * cellSize;
          let y = (j + 0.5) * cellSize;
          let influence = 0;

          if (pointer.strength > 0.01) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const distance = Math.hypot(dx, dy);
            if (distance < POINTER_RADIUS) {
              influence = (1 - distance / POINTER_RADIUS) ** 2 * pointer.strength;
              const push = influence * POINTER_PUSH;
              x += (dx / (distance || 1)) * push;
              y += (dy / (distance || 1)) * push;
              radius *= 1 + influence * 0.5;
            }
          }

          for (const ripple of ripples) {
            const age = now - ripple.start;
            const gap = Math.abs(Math.hypot(x - ripple.x, y - ripple.y) - age * RIPPLE_SPEED);
            if (gap < RIPPLE_BAND) {
              const wave = (1 - gap / RIPPLE_BAND) * (1 - age / RIPPLE_LIFE);
              radius = Math.max(radius, maxRadius * 0.25) * (1 + wave * 0.9);
              influence = Math.max(influence, wave);
            }
          }

          if (radius < 0.35) continue;

          if (currentMode === "color") {
            ctx.fillStyle = `rgb(${r},${g},${b})`;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const path = influence > 0.25 ? accent : base;
            path.moveTo(x + radius, y);
            path.arc(x, y, radius, 0, Math.PI * 2);
          }
        }
      }

      if (currentMode === "mono") {
        ctx.fillStyle = "#1f1e1c";
        ctx.fill(base);
        ctx.fillStyle = "#ec524b";
        ctx.fill(accent);
      }
    };

    const tick = (now: number) => {
      const previousX = pointer.x;
      const previousY = pointer.y;
      const previousStrength = pointer.strength;
      pointer.x += (pointer.targetX - pointer.x) * 0.18;
      pointer.y += (pointer.targetY - pointer.y) * 0.18;
      pointer.strength += ((pointer.inside ? 1 : 0) - pointer.strength) * 0.1;
      for (let index = ripples.length - 1; index >= 0; index -= 1) {
        if (now - ripples[index].start > RIPPLE_LIFE) ripples.splice(index, 1);
      }

      const moving = Math.abs(pointer.x - previousX) > 0.1
        || Math.abs(pointer.y - previousY) > 0.1
        || Math.abs(pointer.strength - previousStrength) > 0.001;
      if (dirty || moving || ripples.length > 0) {
        draw(now);
        dirty = false;
      }
      frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      size = fitCanvas(canvas);
      sample();
    };

    redrawRef.current = () => {
      dirty = true;
    };

    image.onload = () => {
      sample();
      if (frame === 0) frame = requestAnimationFrame(tick);
    };
    image.src = sources[sourceIndex].src;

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
      pointer.inside = !reduceMotion;
    };
    const handleLeave = () => {
      pointer.inside = false;
    };
    const handleDown = (event: PointerEvent) => {
      if (reduceMotion) return;
      ripples.push({ ...toLocal(event), start: performance.now() });
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener("pointermove", handleMove);
    canvas.addEventListener("pointerleave", handleLeave);
    canvas.addEventListener("pointerdown", handleDown);

    return () => {
      cancelAnimationFrame(frame);
      image.onload = null;
      redrawRef.current = () => {};
      observer.disconnect();
      canvas.removeEventListener("pointermove", handleMove);
      canvas.removeEventListener("pointerleave", handleLeave);
      canvas.removeEventListener("pointerdown", handleDown);
    };
  }, [sources, sourceIndex]);

  return (
    <div className="lab-stage">
      <canvas
        ref={canvasRef}
        className="lab-canvas lab-canvas-halftone"
        role="img"
        aria-label={`${sources[sourceIndex].alt}の写真を網点で表現したもの`}
      />
      <div className="lab-controls">
        <div className="lab-chips" role="group" aria-label="写真を選ぶ">
          {sources.map((source, index) => (
            <button
              key={source.slug}
              type="button"
              className="lab-chip"
              aria-pressed={index === sourceIndex}
              aria-label={`${source.label} ${source.alt}`}
              onClick={() => setSourceIndex(index)}
            >
              {source.label}
            </button>
          ))}
        </div>
        <label className="lab-range">
          <span>セル</span>
          <input type="range" min={6} max={22} value={cell} onChange={(event) => setCell(Number(event.target.value))} />
          <output>{cell}px</output>
        </label>
        <button
          className="lab-button"
          type="button"
          aria-pressed={mode === "color"}
          onClick={() => setMode((value) => (value === "mono" ? "color" : "mono"))}
        >
          {mode === "mono" ? "カラー" : "モノクロ"}
        </button>
      </div>
    </div>
  );
}
