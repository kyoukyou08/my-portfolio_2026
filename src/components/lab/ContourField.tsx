"use client";

import { useEffect, useRef, useState } from "react";
import { createNoise3D, fitCanvas, prefersReducedMotion } from "@/components/lab/canvas";
import { traceContours } from "@/lib/contour";

const CELL = 7;
const NOISE_SCALE = 1 / 190;
const TIME_SPEED = 0.00005;
const CURSOR_PEAK = { height: 0.32, radius: 95 };
const MAX_PEAKS = 12;

type Peak = { x: number; y: number; height: number; radius: number };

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
    let visible = true;
    /** 前回描いたときから地形が変わったか。止まっているときは描き直さない */
    let dirty = true;
    let drawnLevels = 0;

    const resize = () => {
      dirty = true;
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
      const { thin, indexLines, summit } = traceContours(field, cols, rows, CELL, levelCount);

      ctx.lineCap = "round";
      ctx.strokeStyle = "#a7a39a";
      ctx.lineWidth = 0.7;
      ctx.stroke(thin);
      ctx.strokeStyle = "#2b2a28";
      ctx.lineWidth = 1.4;
      ctx.stroke(indexLines);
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
      // 画面外では描かず、ループごと止める（戻ってきたら IntersectionObserver が再開する）
      if (!visible) {
        frame = 0;
        return;
      }
      const delta = Math.min(now - last, 64);
      last = now;
      const playing = playingRef.current;
      if (playing) time += delta * TIME_SPEED;

      const { x, y, strength } = pointer;
      pointer.x += (pointer.targetX - pointer.x) * 0.12;
      pointer.y += (pointer.targetY - pointer.y) * 0.12;
      pointer.strength += ((pointer.inside ? 1 : 0) - pointer.strength) * 0.06;
      for (let p = peaks.length - 1; p >= 0; p -= 1) {
        if (playing) peaks[p].height *= 0.9985;
        if (peaks[p].height < 0.02) peaks.splice(p, 1);
      }

      const pointerMoved = Math.abs(pointer.x - x) + Math.abs(pointer.y - y) > 0.05 || Math.abs(pointer.strength - strength) > 0.0005;
      if (dirty || playing || pointerMoved || drawnLevels !== levelsRef.current) {
        draw();
        dirty = false;
        drawnLevels = levelsRef.current;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && frame === 0) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    visibility.observe(canvas);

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
      dirty = true;
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener("pointermove", handleMove);
    canvas.addEventListener("pointerleave", handleLeave);
    canvas.addEventListener("pointerdown", handleDown);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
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
