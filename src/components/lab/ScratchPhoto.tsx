"use client";

import { useEffect, useRef, useState } from "react";
import { fitCanvas, prefersReducedMotion } from "@/components/lab/canvas";

/** alt: 写真の説明（読み上げ用） */
export type ScratchSource = { slug: string; alt: string; src: string };

/** こすった量を記録するマス目の横の数（縦はキャンバスの縦横比から決める） */
const GRID_COLS = 320;
/** ブラシ1回分で増える摩耗量。0→1 で次の写真が見えてくる（1往復ちょっとで見えきる） */
const STAMP = 0.07;
const MAX_WEAR = 1;
/** 次の写真が見えている面積がこの割合を超えたら、次の写真に切り替える */
const SWITCH_AT = 0.35;
const FADE_MS = 900;
/** ブラシの縁のぼかし幅（半径に対する割合）。内側は均一に削れる */
const BRUSH_EDGE = 0.3;

const smooth = (value: number) => value * value * (3 - 2 * value);

/** 表示領域を覆うように中央で切り抜いて描く */
function drawCover(ctx: CanvasRenderingContext2D, image: HTMLImageElement, width: number, height: number) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const sw = width / scale;
  const sh = height / scale;
  ctx.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) / 2, sw, sh, 0, 0, width, height);
}

export default function ScratchPhoto({ sources }: { sources: ScratchSource[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const resetRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || sources.length === 0) return;

    const reduceMotion = prefersReducedMotion();
    const count = sources.length;
    const images = new Map<number, HTMLImageElement>();
    const layers = new Map<number, HTMLCanvasElement>();
    const mask = document.createElement("canvas");
    const maskCtx = mask.getContext("2d");
    const work = document.createElement("canvas");
    const workCtx = work.getContext("2d");
    const fade = document.createElement("canvas");
    const fadeCtx = fade.getContext("2d");
    const pointer = { down: false, id: -1, x: 0, y: 0, hover: false };

    let size = fitCanvas(canvas);
    let rows = 0;
    let wear = new Float32Array(0);
    let maskData: ImageData | null = null;
    let revealed = 0;
    let current = 0;
    let fadeStart = -1;
    let dirty = true;
    let frame = 0;
    let lastProgress = -1;

    const nextOf = (value: number) => (value + 1) % count;

    const loadImage = (target: number) => {
      if (images.has(target)) return;
      const image = new Image();
      image.decoding = "async";
      image.onload = () => {
        dirty = true;
      };
      image.src = sources[target].src;
      images.set(target, image);
    };

    /** 写真をキャンバスの実ピクセルサイズに切り抜いて用意しておく */
    const getLayer = (target: number) => {
      const cached = layers.get(target);
      if (cached) return cached;
      const image = images.get(target);
      if (!image || !image.complete || image.naturalWidth === 0) return null;
      const layer = document.createElement("canvas");
      layer.width = canvas.width;
      layer.height = canvas.height;
      const layerCtx = layer.getContext("2d");
      if (!layerCtx) return null;
      drawCover(layerCtx, image, layer.width, layer.height);
      layers.set(target, layer);
      return layer;
    };

    const setupGrid = () => {
      const nextRows = Math.max(1, Math.round((GRID_COLS * size.height) / size.width));
      if (nextRows === rows) return;
      // 縦のマス数が変わったら、これまでのこすった跡を新しいマス目に写し替える
      const previous = wear;
      const previousRows = rows;
      rows = nextRows;
      wear = new Float32Array(GRID_COLS * rows);
      revealed = 0;
      for (let j = 0; j < rows && previousRows > 0; j += 1) {
        const source = Math.min(previousRows - 1, Math.floor(((j + 0.5) * previousRows) / rows)) * GRID_COLS;
        for (let i = 0; i < GRID_COLS; i += 1) {
          const value = previous[source + i];
          wear[j * GRID_COLS + i] = value;
          if (value >= MAX_WEAR) revealed += 1;
        }
      }
      mask.width = GRID_COLS;
      mask.height = rows;
      maskData = maskCtx?.createImageData(GRID_COLS, rows) ?? null;
    };

    const brushRadius = () => Math.min(84, Math.max(38, size.width * 0.07));

    /** (x, y) を中心に、ブラシの範囲のマスを削る。縁だけ少し弱くして輪郭をはっきりさせる */
    const stamp = (x: number, y: number) => {
      const radius = brushRadius();
      const cellW = size.width / GRID_COLS;
      const cellH = size.height / rows;
      const i0 = Math.max(0, Math.floor((x - radius) / cellW));
      const i1 = Math.min(GRID_COLS - 1, Math.ceil((x + radius) / cellW));
      const j0 = Math.max(0, Math.floor((y - radius) / cellH));
      const j1 = Math.min(rows - 1, Math.ceil((y + radius) / cellH));
      for (let j = j0; j <= j1; j += 1) {
        for (let i = i0; i <= i1; i += 1) {
          const distance = Math.hypot((i + 0.5) * cellW - x, (j + 0.5) * cellH - y);
          if (distance >= radius) continue;
          const cell = j * GRID_COLS + i;
          const before = wear[cell];
          if (before >= MAX_WEAR) continue;
          const after = Math.min(MAX_WEAR, before + STAMP * smooth(Math.min(1, (1 - distance / radius) / BRUSH_EDGE)));
          wear[cell] = after;
          if (after >= MAX_WEAR) revealed += 1;
        }
      }
    };

    /** 前回の位置から今の位置まで、一定間隔でブラシを置く（動かした距離に比例して削れる） */
    const stroke = (x: number, y: number) => {
      const step = brushRadius() * 0.3;
      const distance = Math.hypot(x - pointer.x, y - pointer.y);
      const steps = Math.max(1, Math.ceil(distance / step));
      for (let k = 1; k <= steps; k += 1) {
        stamp(pointer.x + ((x - pointer.x) * k) / steps, pointer.y + ((y - pointer.y) * k) / steps);
      }
    };

    const advance = () => {
      if (fadeCtx && !reduceMotion) {
        fadeCtx.clearRect(0, 0, fade.width, fade.height);
        fadeCtx.drawImage(canvas, 0, 0);
        fadeStart = performance.now();
      }
      current = nextOf(current);
      wear.fill(0);
      revealed = 0;
      for (const key of [...layers.keys()]) {
        if (key !== current && key !== nextOf(current)) layers.delete(key);
      }
      loadImage(nextOf(current));
      setIndex(current);
      dirty = true;
    };

    /** こすった量をマスクにして、src（次の写真）を重ねる */
    const drawMasked = (ctx: CanvasRenderingContext2D, src: HTMLCanvasElement) => {
      if (!maskCtx || !workCtx || !maskData) return;
      const data = maskData.data;
      let visible = false;
      for (let cell = 0; cell < wear.length; cell += 1) {
        const value = wear[cell];
        // 少し削っただけで見え始め、途中の半透明を短くして跡の境目をくっきりさせる
        data[cell * 4 + 3] = smooth(Math.min(1, Math.max(0, (value - 0.08) / 0.55))) * 255;
        if (value > 0) visible = true;
      }
      if (!visible) return;
      maskCtx.putImageData(maskData, 0, 0);
      workCtx.globalCompositeOperation = "source-over";
      workCtx.clearRect(0, 0, work.width, work.height);
      workCtx.drawImage(src, 0, 0);
      workCtx.globalCompositeOperation = "destination-in";
      workCtx.imageSmoothingEnabled = true;
      workCtx.imageSmoothingQuality = "high";
      workCtx.drawImage(mask, 0, 0, work.width, work.height);
      workCtx.globalCompositeOperation = "source-over";
      ctx.drawImage(work, 0, 0);
    };

    /** 描けたら true。写真の読み込み待ちなら false */
    const draw = (now: number) => {
      const { ctx, width } = size;
      if (!ctx) return true;
      const base = getLayer(current);
      if (!base) return false;
      const next = count > 1 ? getLayer(nextOf(current)) : null;

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(base, 0, 0);
      if (next) drawMasked(ctx, next);
      if (fadeStart >= 0) {
        ctx.globalAlpha = 1 - smooth(Math.min(1, (now - fadeStart) / FADE_MS));
        ctx.drawImage(fade, 0, 0);
        ctx.globalAlpha = 1;
      }
      ctx.restore();

      // マウスのときはブラシの大きさを輪で見せる
      // 明るい写真でも暗い写真でも見えるよう、黒の縁取りの上に白（押している間は赤）の輪を重ねる
      if (pointer.hover) {
        const radius = brushRadius();
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, radius, 0, Math.PI * 2);
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(0,0,0,.45)";
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.strokeStyle = pointer.down ? "#ec524b" : "#ffffff";
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = pointer.down ? "#ec524b" : "#ffffff";
        ctx.fill();
      }
      return next !== null || count === 1 || width === 0;
    };

    const tick = (now: number) => {
      if (fadeStart >= 0) {
        if (now - fadeStart >= FADE_MS) fadeStart = -1;
        dirty = true;
      }
      if (dirty) dirty = !draw(now);

      const total = wear.length || 1;
      const percent = Math.min(100, Math.round((revealed / total / SWITCH_AT) * 100));
      if (percent !== lastProgress) {
        lastProgress = percent;
        setProgress(percent);
      }
      frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      size = fitCanvas(canvas);
      for (const target of [work, fade]) {
        target.width = canvas.width;
        target.height = canvas.height;
      }
      layers.clear();
      setupGrid();
      dirty = true;
    };

    resetRef.current = () => {
      wear.fill(0);
      revealed = 0;
      dirty = true;
    };

    const toLocal = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };
    const handleDown = (event: PointerEvent) => {
      if (event.button > 0) return;
      canvas.setPointerCapture(event.pointerId);
      const { x, y } = toLocal(event);
      pointer.down = true;
      pointer.id = event.pointerId;
      pointer.x = x;
      pointer.y = y;
      if (fadeStart < 0) stamp(x, y);
      dirty = true;
    };
    const handleMove = (event: PointerEvent) => {
      const { x, y } = toLocal(event);
      pointer.hover = event.pointerType === "mouse";
      if (pointer.down && event.pointerId === pointer.id && fadeStart < 0) {
        stroke(x, y);
        if (count > 1 && revealed / wear.length >= SWITCH_AT) advance();
      }
      pointer.x = x;
      pointer.y = y;
      dirty = true;
    };
    const handleUp = (event: PointerEvent) => {
      if (event.pointerId !== pointer.id) return;
      pointer.down = false;
      pointer.id = -1;
      dirty = true;
    };
    const handleLeave = () => {
      pointer.hover = false;
      dirty = true;
    };

    resize();
    loadImage(current);
    if (count > 1) loadImage(nextOf(current));
    frame = requestAnimationFrame(tick);

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener("pointerdown", handleDown);
    canvas.addEventListener("pointermove", handleMove);
    canvas.addEventListener("pointerup", handleUp);
    canvas.addEventListener("pointercancel", handleUp);
    canvas.addEventListener("pointerleave", handleLeave);

    return () => {
      cancelAnimationFrame(frame);
      for (const image of images.values()) image.onload = null;
      resetRef.current = () => {};
      observer.disconnect();
      canvas.removeEventListener("pointerdown", handleDown);
      canvas.removeEventListener("pointermove", handleMove);
      canvas.removeEventListener("pointerup", handleUp);
      canvas.removeEventListener("pointercancel", handleUp);
      canvas.removeEventListener("pointerleave", handleLeave);
    };
  }, [sources]);

  const total = sources.length;
  const label = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;

  return (
    <div className="lab-stage">
      <canvas
        ref={canvasRef}
        className="lab-canvas lab-canvas-scratch"
        role="img"
        aria-label={total > 0 ? `${sources[index].alt}の写真。こすると次の写真が現れる` : "写真がありません"}
      />
      <div className="lab-controls">
        <span className="lab-readout">
          {`${label}    NEXT ${String(progress).padStart(3, " ")}%`}
        </span>
        <span className="lab-hint">ドラッグしてこする</span>
        <button className="lab-button" type="button" onClick={() => resetRef.current()}>
          リセット
        </button>
      </div>
    </div>
  );
}
