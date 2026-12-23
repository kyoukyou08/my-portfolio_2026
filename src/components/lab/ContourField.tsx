"use client";

import { useEffect, useRef, useState } from "react";
import { createNoise3D, fitCanvas, prefersReducedMotion } from "@/components/lab/canvas";
import { traceContours } from "@/lib/contour";

const CELL = 7;
const NOISE_SCALE = 1 / 190;
const TIME_SPEED = 0.00005;
const CURSOR_PEAK = { height: 0.32, radius: 95 };
const MAX_PEAKS = 12;
/** 断面図: 横方向に標高を調べる点の数、縦軸の上端（隆起で 1 を超えても収まる高さ） */
const SECTION = { samples: 120, top: 1.3 };
const COLORS = { thin: "#a7a39a", index: "#2b2a28", summit: "#ec524b", muted: "#8a867d" };

type Peak = { x: number; y: number; height: number; radius: number };

type Props = {
  /** false にすると操作パネルを出さず、キャンバスとカーソル位置の断面図だけにする（トップのヒーロー用） */
  controls?: boolean;
};

export default function ContourField({ controls = true }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const sectionRef = useRef<HTMLCanvasElement>(null);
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
    const sectionCanvas = sectionRef.current;
    let sectionSize = sectionCanvas ? fitCanvas(sectionCanvas) : null;
    /** 断面を切る高さ(y)。カーソルが外れても最後の位置に残す。最初は中央 */
    let sectionY = -1;
    const monoFont = getComputedStyle(canvas).getPropertyValue("--font-mono").trim() || "ui-monospace, monospace";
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
      if (sectionCanvas) sectionSize = fitCanvas(sectionCanvas);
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
      ctx.strokeStyle = COLORS.thin;
      ctx.lineWidth = 0.7;
      ctx.stroke(thin);
      ctx.strokeStyle = COLORS.index;
      ctx.lineWidth = 1.4;
      ctx.stroke(indexLines);
      ctx.strokeStyle = COLORS.summit;
      ctx.lineWidth = 1.6;
      ctx.stroke(summit);

      if (sectionCanvas) {
        if (pointer.inside || sectionY < 0 || sectionY > height) sectionY = pointer.inside ? pointer.y : height / 2;
        drawSectionLine(ctx, width);
        drawSection(z, levelCount);
      }

      if (readoutRef.current) {
        const elevation = pointer.inside ? heightAt(pointer.targetX, pointer.targetY, z) : null;
        readoutRef.current.textContent = elevation === null
          ? `${levelCount} LEVELS / ${peaks.length} PEAKS`
          : `ELEV ${Math.round(elevation * 1000)}m  ·  X ${Math.round(pointer.targetX)}  Y ${Math.round(pointer.targetY)}`;
      }
    };

    /** 地図の上に断面を切る線（A—B）を引く */
    const drawSectionLine = (ctx: CanvasRenderingContext2D, width: number) => {
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.5 * pointer.strength;
      ctx.strokeStyle = COLORS.index;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, sectionY);
      ctx.lineTo(width, sectionY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = COLORS.index;
      ctx.font = `10px ${monoFont}`;
      ctx.textBaseline = "bottom";
      ctx.textAlign = "left";
      ctx.fillText("A", 4, sectionY - 3);
      ctx.textAlign = "right";
      ctx.fillText("B", width - 4, sectionY - 3);
      ctx.restore();
    };

    /**
     * A—B の線に沿った地形の断面図。横軸は地図の横位置、縦軸は標高。
     * 地図と同じ細い線だけで描き、頂上の高さに破線、カーソルの位置に印を付ける
     */
    const drawSection = (z: number, levelCount: number) => {
      if (!sectionSize?.ctx) return;
      const { ctx, width, height } = sectionSize;
      const pad = { left: 0, right: 0, top: 18, bottom: 16 };
      const plotWidth = width - pad.left - pad.right;
      const plotHeight = height - pad.top - pad.bottom;
      const toY = (value: number) => pad.top + (1 - Math.min(Math.max(value, 0), SECTION.top) / SECTION.top) * plotHeight;
      const baseline = pad.top + plotHeight;
      ctx.clearRect(0, 0, width, height);

      ctx.font = `9px ${monoFont}`;
      ctx.fillStyle = COLORS.muted;
      ctx.textBaseline = "top";
      ctx.textAlign = "left";
      ctx.fillText("SECTION A—B", pad.left, 0);

      // 頂上（赤い等高線）の高さ
      const summitY = Math.round(toY((levelCount - 1) / levelCount)) + 0.5;
      ctx.strokeStyle = COLORS.summit;
      ctx.globalAlpha = 0.6;
      ctx.lineWidth = 0.7;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(pad.left, summitY);
      ctx.lineTo(width - pad.right, summitY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      ctx.beginPath();
      for (let i = 0; i < SECTION.samples; i += 1) {
        const t = i / (SECTION.samples - 1);
        const x = pad.left + t * plotWidth;
        const y = toY(heightAt(t * size.width, sectionY, z));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = COLORS.index;
      ctx.lineWidth = 1;
      ctx.lineJoin = "round";
      ctx.stroke();

      // 地面の線と A / B
      ctx.strokeStyle = COLORS.thin;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(pad.left, baseline + 0.5);
      ctx.lineTo(width - pad.right, baseline + 0.5);
      ctx.stroke();
      ctx.fillStyle = COLORS.muted;
      ctx.textBaseline = "bottom";
      ctx.textAlign = "left";
      ctx.fillText("A", pad.left, height);
      ctx.textAlign = "right";
      ctx.fillText("B", width - pad.right, height);

      // カーソルの位置: 細い縦線と、断面上の小さな点
      if (pointer.strength > 0.02) {
        const t = Math.min(Math.max(pointer.x / size.width, 0), 1);
        const x = Math.round(pad.left + t * plotWidth) + 0.5;
        const y = toY(heightAt(pointer.x, sectionY, z));
        ctx.globalAlpha = Math.min(1, pointer.strength * 1.5);
        ctx.strokeStyle = COLORS.summit;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, baseline);
        ctx.stroke();
        ctx.fillStyle = COLORS.summit;
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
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
    if (sectionCanvas) observer.observe(sectionCanvas);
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
        <div className="contour-section" aria-hidden="true">
          <canvas ref={sectionRef} className="contour-section-canvas" />
        </div>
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
