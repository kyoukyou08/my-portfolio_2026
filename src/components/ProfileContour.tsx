"use client";

import { useEffect, useRef, useState } from "react";
import { createNoise3D, fitCanvas, prefersReducedMotion } from "@/components/lab/canvas";
import { buildDistanceGrid, polygonDistance, roundedRectDistance, type DistanceGrid, type Point, type Rect } from "@/lib/sdf";
import { skillGroups } from "@/data/skills";
import osakaOutline from "@/data/osakaOutline.json";
import ShutterIris, { SHUTTER_TOTAL } from "@/components/ShutterIris";

type Mode = "hometown" | "job" | "photo";
/** 文字を並べるパネルを持つモード（等高線が角丸矩形に退いて余白ができる） */
type Panel = "job" | "photo";
/** chip:* は等高線の中に置いたボタン。地形の頂上として描き、押すと沈む */
type ShapeKey = Mode | `chip:${Mode}`;

const MODES: Mode[] = ["hometown", "job", "photo"];
const PANELS: Panel[] = ["job", "photo"];
/** ホバーで先に見せるのは PC サイズ（マウス操作）だけ。スマホ・タブレットはタップで切り替えるボタン。CSS の同名メディアクエリと揃える */
const PC_QUERY = "(min-width: 1024px) and (hover: hover) and (pointer: fine)";
const CELL = 7;
const LEVELS = 14;
const NOISE_SCALE = 1 / 170;
const TIME_SPEED = 0.00004;
/** 図形の外側に並ぶオフセット線の間隔(px) */
const SPACING = 8;
/** 図形の縁から何pxまで地形を図形に沿わせるか、既存の等高線を外へ押し出す量(px) */
const FIGURE = { reach: 80, push: 70 };
const CHIP = { reach: 48, push: 18, padding: 10 };
/** ボタンにカーソルを乗せたとき、頂上がふくらむ量(px) */
const SWELL = 7;
/** 頂上を計算する範囲（ボタンの外側 何pxまで） */
const CHIP_MARGIN = 170;
/** ボタンを置く山頂探し: 調べる間隔(px)、山頂とみなす近傍の半径(マス)、候補に残す数、ボタン同士の最小間隔(px) */
const PEAK_STEP = 12;
const PEAK_RADIUS = 3;
const PEAK_CANDIDATES = 6;
const CHIP_GAP = 150;
/** ボタンを置かない端の余白(px) */
const EDGE = { side: 22, bottom: 22 };
/** 図形が出入りする速さ（1フレームあたりの追従率） */
const EASE = 0.045;
/** パネルの文字と等高線の間にとる余白 */
const PANEL_PADDING = 28;

/** パネルに並べる中身（dt / dd の行） */
/** エンジニアのパネルから戻るときに打ち込む言葉と、1文字ごとの間隔・打ち終えてから戻るまで(ms) */
const EXIT = { word: "exit", lead: 140, char: 95, hold: 420 };
/** 写真のパネルから戻るとき、シャッターを切り終えてから地形を戻すまで(ms) */
const SHUTTER_AFTER = 90;

const PANEL_ROWS: Record<Panel, { title: string; items: string[] }[]> = {
  job: skillGroups,
  photo: [
    { title: "機材", items: ["Nikon zfc", "z5ii", "z8"] },
    { title: "編集", items: ["Lightroom", "Photoshop"] },
  ],
};

/** 出身地のピンを立てる位置（大阪府庁付近。写真マップの「大阪府」と同じ代表点） */
const OSAKA_PREF = { lon: 135.52, lat: 34.686 };

// マーチングスクエア: 4隅の状態(左上8 右上4 右下2 左下1) → 結ぶ辺(0上 1右 2下 3左)
const SEGMENTS: number[][][] = [
  [], [[3, 2]], [[2, 1]], [[3, 1]], [[0, 1]], [[0, 1], [3, 2]], [[0, 2]], [[0, 3]],
  [[0, 3]], [[0, 2]], [[0, 3], [2, 1]], [[0, 1]], [[3, 1]], [[2, 1]], [[3, 2]], [],
];

type Shape = {
  /** basin: 内側が低い空白（縁が最下段の等高線） / summit: 内側が高い頂上（縁が最上段の等高線） */
  kind: "basin" | "summit";
  grid: DistanceGrid | null;
  /** 0〜1。図形がどれだけ現れているか */
  progress: number;
  /** 0〜1。ホバーで余白がふくらむ度合い */
  swell: number;
  reach: number;
  push: number;
  /** summit のみ: ボタンの基準位置（漂う前）と動きの位相。位置は地形の山頂からランダムに選ぶ */
  base?: Rect;
  phase?: number;
};

/** 角丸矩形の Path2D（roundRect が使えない古いブラウザでも描けるよう arcTo で組む） */
function roundedRectPath({ x, y, width, height }: Rect, radius: number) {
  const r = Math.min(radius, width / 2, height / 2);
  const path = new Path2D();
  path.moveTo(x + r, y);
  path.arcTo(x + width, y, x + width, y + height, r);
  path.arcTo(x + width, y + height, x, y + height, r);
  path.arcTo(x, y + height, x, y, r);
  path.arcTo(x, y, x + width, y, r);
  path.closePath();
  return path;
}

type ViewState = { active: Mode | null; pinned: Mode | null; hoverChip: Mode | null };

/**
 * about の出身地・エンジニア・写真。ボタン自体が等高線の空白として地形に埋め込まれていて、
 * 押すとボタンは地形に沈み、出身地では大阪府の輪郭の空白、エンジニア・写真では中身を置く余白ができる。
 * 戻すときはステージの余白をタップする（Esc でも戻る）。
 */
export default function ProfileContour() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const panelRefs = useRef<Record<Panel, HTMLDivElement | null>>({ job: null, photo: null });
  const pinRef = useRef<HTMLSpanElement>(null);
  const chipRefs = useRef<Record<Mode, HTMLButtonElement | null>>({ hometown: null, job: null, photo: null });
  const [pinned, setPinned] = useState<Mode | null>(null);
  const [hoverChip, setHoverChip] = useState<Mode | null>(null);
  const [canHover, setCanHover] = useState(false);
  /** 戻る演出の途中（この間はもう一度押しても受け付けない） */
  const [closing, setClosing] = useState(false);
  /** エンジニアから戻るとき「exit」を何文字まで打ったか。null は非表示 */
  const [exitTyped, setExitTyped] = useState<number | null>(null);
  /** 写真から戻るたびに増やし、シャッターを切り直す */
  const [shutter, setShutter] = useState(0);
  const timersRef = useRef<number[]>([]);
  // PC ではカーソルを乗せるだけで先に見せる（押すと固定）
  const active = pinned ?? hoverChip;
  const viewRef = useRef<ViewState>({ active, pinned, hoverChip });
  const lastPinnedRef = useRef<Mode | null>(null);

  useEffect(() => {
    viewRef.current = { active, pinned, hoverChip };
  }, [active, pinned, hoverChip]);

  useEffect(() => {
    const query = window.matchMedia(PC_QUERY);
    const update = () => {
      setCanHover(query.matches);
      if (!query.matches) setHoverChip(null);
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // 押したらステージにフォーカスを移し（Esc で戻れるように）、戻したら押したボタンにフォーカスを返す
  useEffect(() => {
    if (pinned) {
      lastPinnedRef.current = pinned;
      stageRef.current?.focus({ preventScroll: true });
    } else if (lastPinnedRef.current) {
      chipRefs.current[lastPinnedRef.current]?.focus({ preventScroll: true });
      lastPinnedRef.current = null;
    }
  }, [pinned]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const panels = PANELS.map((panel) => [panel, panelRefs.current[panel]] as const);
    if (!stage || !canvas || panels.some(([, element]) => !element)) return;

    const reduced = prefersReducedMotion();
    const accent = getComputedStyle(stage).getPropertyValue("--accent").trim() || "#ec524b";
    // 訪れるたびに違う地形にする
    const noise = createNoise3D(Math.floor(Math.random() * 2 ** 31));
    const shapes: Record<ShapeKey, Shape> = {
      hometown: { kind: "basin", grid: null, progress: 0, swell: 0, ...FIGURE },
      job: { kind: "basin", grid: null, progress: 0, swell: 0, ...FIGURE },
      photo: { kind: "basin", grid: null, progress: 0, swell: 0, ...FIGURE },
      // 0 から始めて、置いた山頂が地形から盛り上がるように現れる
      "chip:hometown": { kind: "summit", grid: null, progress: 0, swell: 0, ...CHIP, phase: 0 },
      "chip:job": { kind: "summit", grid: null, progress: 0, swell: 0, ...CHIP, phase: 2.4 },
      "chip:photo": { kind: "summit", grid: null, progress: 0, swell: 0, ...CHIP, phase: 4.1 },
    };
    const keys = Object.keys(shapes) as ShapeKey[];
    let size = fitCanvas(canvas);
    let cols = 0;
    let rows = 0;
    let field = new Float32Array(0);
    let osakaPath = new Path2D();
    const panelPaths: Record<Panel, Path2D> = { job: new Path2D(), photo: new Path2D() };
    let osakaPolygon: Point[] = [];
    let placedSize = { width: 0, height: 0 };
    let panelAreas: Rect[] = [];
    let time = 0;
    /** 頂上の揺らぎ用の時計（秒） */
    let clock = 0;
    let last = performance.now();
    let frame = 0;
    let visible = true;

    /** 大阪府の輪郭を、ステージの高さに合わせて右寄り（狭い画面では中央）に置く */
    const layoutOsaka = (width: number, height: number) => {
      const wide = width >= 720;
      const scale = Math.min(height * (wide ? 0.82 : 0.86), (width * 0.78) / osakaOutline.width);
      const shapeWidth = osakaOutline.width * scale;
      const left = (wide ? width * 0.7 : width / 2) - shapeWidth / 2;
      const top = (height - osakaOutline.height * scale) / 2;
      const polygon = osakaOutline.points.map(([x, y]) => [left + x * scale, top + y * scale] as Point);

      const [minLon, minLat, maxLon, maxLat] = osakaOutline.bounds;
      const pinX = left + ((OSAKA_PREF.lon - minLon) / (maxLon - minLon)) * shapeWidth;
      const pinY = top + ((maxLat - OSAKA_PREF.lat) / (maxLat - minLat)) * osakaOutline.height * scale;
      if (pinRef.current) {
        pinRef.current.style.left = `${pinX}px`;
        pinRef.current.style.top = `${pinY}px`;
      }
      return polygon;
    };

    const layout = () => {
      size = fitCanvas(canvas);
      cols = Math.ceil(size.width / CELL) + 1;
      rows = Math.ceil(size.height / CELL) + 1;
      field = new Float32Array(cols * rows);

      // DOM の実寸を測り、ステージ内の座標にして余白付きの矩形にする
      const stageRect = stage.getBoundingClientRect();
      const measure = (element: HTMLElement, padding: number): Rect => {
        const rect = element.getBoundingClientRect();
        return {
          x: rect.left - stageRect.left - padding,
          y: rect.top - stageRect.top - padding,
          width: rect.width + padding * 2,
          height: rect.height + padding * 2,
        };
      };

      const polygon = layoutOsaka(size.width, size.height);
      osakaPolygon = polygon;
      osakaPath = new Path2D();
      polygon.forEach(([x, y], index) => (index === 0 ? osakaPath.moveTo(x, y) : osakaPath.lineTo(x, y)));
      osakaPath.closePath();
      shapes.hometown.grid = buildDistanceGrid(cols, rows, CELL, (x, y) => polygonDistance(x, y, polygon));

      panelAreas = panels.map(([panel, element]) => {
        const rect = measure(element!, PANEL_PADDING);
        panelPaths[panel] = roundedRectPath(rect, 28);
        shapes[panel].grid = buildDistanceGrid(cols, rows, CELL, (x, y) => roundedRectDistance(x, y, rect, 28));
        return rect;
      });

      for (const mode of MODES) {
        shapes[`chip:${mode}`].grid = { distance: new Float32Array(cols * rows), gx: new Float32Array(cols * rows), gy: new Float32Array(cols * rows) };
      }
      // ステージの大きさが変わったときだけ置き直す（パネルの大きさの変化では動かさない）
      if (size.width !== placedSize.width || size.height !== placedSize.height) placeChips();
    };

    /**
     * ボタンの頂上を今の時刻で計算し直す。少し漂い、輪郭が揺らぎ、呼吸するように伸び縮みする。
     * 計算はボタンの周り CHIP_MARGIN px だけ。それより外は距離を大きくして影響させない
     */
    const updateSummit = (mode: Mode) => {
      const shape = shapes[`chip:${mode}`];
      const { base, grid } = shape;
      const element = chipRefs.current[mode];
      if (!base || !grid) return;
      const phase = shape.phase ?? 0;
      const dx = reduced ? 0 : 3.5 * Math.sin(clock * 0.55 + phase);
      const dy = reduced ? 0 : 2.5 * Math.sin(clock * 0.72 + phase * 1.7);
      if (element) element.style.translate = `${dx.toFixed(2)}px ${dy.toFixed(2)}px`;

      const rect = { ...base, x: base.x + dx, y: base.y + dy };
      const cx = rect.x + rect.width / 2;
      const cy = rect.y + rect.height / 2;
      const radius = Math.min(rect.width, rect.height) / 2;
      const grow = shape.swell * SWELL + (reduced ? 0 : 1.5 * Math.sin(clock * 0.9 + phase));
      const distanceAt = (x: number, y: number) => {
        const angle = Math.atan2(y - cy, (x - cx) * 0.6);
        const wobble = reduced ? 0 : 2.6 * Math.sin(3 * angle + clock * 1.1 + phase) + 1.6 * Math.sin(5 * angle - clock * 0.8 + phase * 2);
        return roundedRectDistance(x, y, rect, radius) - grow - wobble;
      };

      grid.distance.fill(1e4);
      grid.gx.fill(0);
      grid.gy.fill(0);
      const i0 = Math.max(0, Math.floor((rect.x - CHIP_MARGIN) / CELL));
      const i1 = Math.min(cols - 1, Math.ceil((rect.x + rect.width + CHIP_MARGIN) / CELL));
      const j0 = Math.max(0, Math.floor((rect.y - CHIP_MARGIN) / CELL));
      const j1 = Math.min(rows - 1, Math.ceil((rect.y + rect.height + CHIP_MARGIN) / CELL));
      for (let j = j0; j <= j1; j += 1) {
        for (let i = i0; i <= i1; i += 1) {
          const x = i * CELL;
          const y = j * CELL;
          const index = j * cols + i;
          const gx = distanceAt(x + 1, y) - distanceAt(x - 1, y);
          const gy = distanceAt(x, y + 1) - distanceAt(x, y - 1);
          const length = Math.hypot(gx, gy) || 1;
          grid.distance[index] = distanceAt(x, y);
          grid.gx[index] = gx / length;
          grid.gy[index] = gy / length;
        }
      }
    };

    const terrainAt = (x: number, y: number, z: number) => {
      const nx = x * NOISE_SCALE;
      const ny = y * NOISE_SCALE;
      const value = noise(nx, ny, z) * 0.6 + noise(nx * 2.1, ny * 2.1, z * 1.4) * 0.28 + noise(nx * 4.3, ny * 4.3, z * 1.9) * 0.12;
      return (value - 0.5) * 1.7 + 0.5;
    };

    /**
     * ボタンを地形の山頂に置く。今の地形の局所最大を探し、高い候補の中からランダムに選ぶ。
     * 端を避け、ボタン同士は CHIP_GAP 以上離す。PC ではホバーで先に見せる
     * 大阪の輪郭・パネルの範囲にも置かない（ホバー中のボタンと重ならないように）。
     * 条件に合う山頂がなければ、条件を満たすランダムな位置にする
     */
    const placeChips = () => {
      const { width, height } = size;
      const hoverable = window.matchMedia(PC_QUERY).matches;
      const fits = (mode: Mode, x: number, y: number) => {
        const chip = chipRefs.current[mode];
        if (!chip) return false;
        const halfW = chip.offsetWidth / 2 + CHIP.padding + EDGE.side;
        const halfH = chip.offsetHeight / 2 + CHIP.padding + EDGE.side;
        const bottom = height - EDGE.bottom - chip.offsetHeight / 2 - CHIP.padding;
        if (x < halfW || x > width - halfW || y < halfH || y > bottom) return false;
        if (!hoverable) return true;
        const clear = chip.offsetWidth / 2 + 40;
        const inPanel = panelAreas.some((area) => roundedRectDistance(x, y, area, 28) < clear);
        return !inPanel && polygonDistance(x, y, osakaPolygon) > clear + 20;
      };

      const cols2 = Math.floor(width / PEAK_STEP) + 1;
      const rows2 = Math.floor(height / PEAK_STEP) + 1;
      const heights = new Float32Array(cols2 * rows2);
      for (let j = 0; j < rows2; j += 1) {
        for (let i = 0; i < cols2; i += 1) heights[j * cols2 + i] = terrainAt(i * PEAK_STEP, j * PEAK_STEP, time);
      }
      const peaks: { x: number; y: number; height: number }[] = [];
      for (let j = 0; j < rows2; j += 1) {
        for (let i = 0; i < cols2; i += 1) {
          const value = heights[j * cols2 + i];
          let isPeak = true;
          for (let dj = -PEAK_RADIUS; dj <= PEAK_RADIUS && isPeak; dj += 1) {
            for (let di = -PEAK_RADIUS; di <= PEAK_RADIUS; di += 1) {
              const ni = i + di;
              const nj = j + dj;
              if ((di || dj) && ni >= 0 && nj >= 0 && ni < cols2 && nj < rows2 && heights[nj * cols2 + ni] > value) {
                isPeak = false;
                break;
              }
            }
          }
          if (isPeak) peaks.push({ x: i * PEAK_STEP, y: j * PEAK_STEP, height: value });
        }
      }
      peaks.sort((a, b) => b.height - a.height);

      const taken: { x: number; y: number }[] = [];
      const farEnough = (x: number, y: number) => taken.every((spot) => Math.hypot(spot.x - x, spot.y - y) >= CHIP_GAP);
      for (const mode of [...MODES].sort(() => Math.random() - 0.5)) {
        const candidates = peaks.filter((peak) => fits(mode, peak.x, peak.y) && farEnough(peak.x, peak.y)).slice(0, PEAK_CANDIDATES);
        let spot = candidates[Math.floor(Math.random() * candidates.length)];
        for (let attempt = 0; !spot && attempt < 300; attempt += 1) {
          const x = Math.random() * width;
          const y = Math.random() * height;
          if (fits(mode, x, y) && farEnough(x, y)) spot = { x, y, height: 0 };
        }
        spot ??= { x: width * { hometown: 0.2, job: 0.45, photo: 0.7 }[mode], y: height * 0.3, height: 0 };
        taken.push(spot);

        const chip = chipRefs.current[mode];
        const shape = shapes[`chip:${mode}`];
        if (!chip) continue;
        chip.style.left = `${spot.x}px`;
        chip.style.top = `${spot.y}px`;
        shape.base = {
          x: spot.x - chip.offsetWidth / 2 - CHIP.padding,
          y: spot.y - chip.offsetHeight / 2 - CHIP.padding,
          width: chip.offsetWidth + CHIP.padding * 2,
          height: chip.offsetHeight + CHIP.padding * 2,
        };
      }
      placedSize = { width, height };
    };
    layout();

    const draw = () => {
      const { ctx, width, height } = size;
      if (!ctx) return;
      const present = keys.filter((key) => shapes[key].progress > 0.002 && shapes[key].grid);

      for (let j = 0; j < rows; j += 1) {
        for (let i = 0; i < cols; i += 1) {
          const index = j * cols + i;
          let sx = i * CELL;
          let sy = j * CELL;

          // 1) 既存の地形を図形の外へ押し出す（図形側の地形を参照する）
          for (const key of present) {
            const { grid, progress, swell, push: amount, reach } = shapes[key];
            const distance = grid!.distance[index];
            const push = progress * (amount + swell * SWELL) * Math.exp(-Math.max(distance, 0) / (reach * 1.4));
            sx -= grid!.gx[index] * push;
            sy -= grid!.gy[index] * push;
          }
          let value = terrainAt(sx, sy, time);

          // 2) 縁の近くでは「縁からの距離」を高さにする。内側は等高線のない空白になり、
          //    basin は縁が最下段、summit は縁が最上段（頂上の色で描かれる）の等高線になる
          for (const key of present) {
            const { kind, grid, progress, reach } = shapes[key];
            const distance = grid!.distance[index];
            const step = distance / SPACING;
            const shaped = kind === "basin" ? (step + 1) / LEVELS : (LEVELS - 1 - step) / LEVELS;
            const t = distance <= 0 ? 1 : Math.max(0, 1 - distance / reach);
            value += (shaped - value) * progress * t * t * (3 - 2 * t);
          }
          field[index] = value;
        }
      }

      ctx.clearRect(0, 0, width, height);
      const thin = new Path2D();
      const indexLines = new Path2D();
      const summit = new Path2D();

      for (let k = 1; k < LEVELS; k += 1) {
        const threshold = k / LEVELS;
        const path = k === LEVELS - 1 ? summit : k % 5 === 0 ? indexLines : thin;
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
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#a7a39a";
      ctx.lineWidth = 0.7;
      ctx.stroke(thin);
      ctx.strokeStyle = "#2b2a28";
      ctx.lineWidth = 1.3;
      ctx.stroke(indexLines);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.6;
      ctx.stroke(summit);

      // 大阪府の輪郭・パネルの枠（どれも地形の1本目の等高線と重なる）をアクセント色でなぞる
      for (const [mode, path] of [["hometown", osakaPath], ...PANELS.map((panel) => [panel, panelPaths[panel]] as const)] as const) {
        const outline = shapes[mode].progress ** 3;
        if (outline < 0.01) continue;
        ctx.globalAlpha = outline;
        ctx.stroke(path);
      }
      ctx.globalAlpha = 1;
    };

    const approach = (current: number, target: number, follow: number) => {
      const next = current + (target - current) * follow;
      return Math.abs(target - next) < 0.001 ? target : next;
    };

    let wasPinned = false;
    const tick = (now: number) => {
      const delta = Math.min(now - last, 64);
      last = now;
      frame = requestAnimationFrame(tick);
      if (!visible) return;

      if (!reduced) {
        time += delta * TIME_SPEED;
        clock += delta / 1000;
      }
      const follow = reduced ? 1 : 1 - (1 - EASE) ** (delta / 16.7);
      const view = viewRef.current;
      // 余白をタップして戻したら、新しい山頂にボタンを出し直す（ボタンはまだ沈んでいて見えない）
      if (wasPinned && !view.pinned) placeChips();
      wasPinned = Boolean(view.pinned);
      for (const mode of MODES) {
        const figure = shapes[mode];
        const chip = shapes[`chip:${mode}`];
        figure.progress = approach(figure.progress, view.active === mode ? 1 : 0, follow);
        // 押したらボタンの余白は閉じ、等高線がその跡を埋める
        chip.progress = approach(chip.progress, view.pinned ? 0 : 1, follow);
        chip.swell = approach(chip.swell, !view.pinned && view.hoverChip === mode ? 1 : 0, Math.min(1, follow * 2));
        if (chip.progress > 0.002) updateSummit(mode);
      }
      draw();
    };
    frame = requestAnimationFrame(tick);

    const resizeObserver = new ResizeObserver(layout);
    resizeObserver.observe(stage);
    for (const [, element] of panels) resizeObserver.observe(element!);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    intersectionObserver.observe(stage);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, []);

  const open = (mode: Mode) => (event: React.MouseEvent) => {
    event.stopPropagation();
    setHoverChip(null);
    setExitTyped(null);
    setPinned(mode);
  };
  const hover = (mode: Mode, on: boolean) => (event: React.PointerEvent) => {
    if (canHover && event.pointerType === "mouse") setHoverChip(on ? mode : null);
  };
  useEffect(() => () => timersRef.current.forEach((timer) => clearTimeout(timer)), []);
  const later = (callback: () => void, delay: number) => {
    timersRef.current.push(window.setTimeout(callback, delay));
  };
  const finishClose = () => {
    setPinned(null);
    setClosing(false);
    // パネルが消えきってから「exit」を片付ける
    later(() => setExitTyped(null), 400);
  };

  /** 余白のタップ・Esc で戻る。写真はシャッターを切り、エンジニアは「exit」を打ち込んでから戻す */
  const close = () => {
    if (!pinned || closing) return;
    const reduced = prefersReducedMotion();
    setClosing(true);
    if (pinned === "photo") {
      // 詳細を撮るように、パネルの中で AF を合わせてシャッターを切ってから戻す。動きを減らす設定ではすぐ戻す
      if (reduced) return finishClose();
      setShutter((count) => count + 1);
      later(finishClose, SHUTTER_TOTAL + SHUTTER_AFTER);
    } else if (pinned === "job") {
      const length = EXIT.word.length;
      if (reduced) {
        setExitTyped(length);
        later(finishClose, EXIT.hold + 300);
        return;
      }
      setExitTyped(0);
      for (let count = 1; count <= length; count += 1) later(() => setExitTyped(count), EXIT.lead + count * EXIT.char);
      later(finishClose, EXIT.lead + length * EXIT.char + EXIT.hold);
    } else {
      finishClose();
    }
  };

  // left / top は JS が山頂を選ぶまでの仮の位置（JS が動かなくてもボタンは見える）
  const chips: { mode: Mode; label: string; left: string; top: string }[] = [
    { mode: "hometown", label: "出身地", left: "22%", top: "62%" },
    { mode: "job", label: "エンジニア", left: "46%", top: "28%" },
    { mode: "photo", label: "写真", left: "72%", top: "56%" },
  ];

  return (
    <div
      ref={stageRef}
      className="profile-contour-stage"
      data-mode={active ?? "none"}
      data-pinned={pinned ? "true" : undefined}
      tabIndex={-1}
      onClick={pinned ? close : undefined}
      onKeyDown={(event) => {
        if (pinned && event.key === "Escape") close();
      }}
    >
      <canvas ref={canvasRef} className="profile-contour-canvas" aria-hidden="true" />

      <div className="profile-contour-controls" aria-hidden={pinned ? true : undefined}>
        {chips.map(({ mode, label, left, top }) => (
          <button
            key={mode}
            ref={(element) => {
              chipRefs.current[mode] = element;
            }}
            type="button"
            className="profile-contour-chip"
            style={{ left, top }}
            tabIndex={pinned ? -1 : undefined}
            onPointerEnter={hover(mode, true)}
            onPointerLeave={hover(mode, false)}
            onClick={open(mode)}
          >
            {label}
          </button>
        ))}
      </div>

      <span ref={pinRef} className="profile-contour-pin" aria-hidden="true">
        <i />
        大阪府
      </span>

      {PANELS.map((panel) => (
        <div
          key={panel}
          ref={(element) => {
            panelRefs.current[panel] = element;
          }}
          className="profile-contour-panel"
          data-panel={panel}
          data-exiting={panel === "job" && exitTyped !== null ? "true" : undefined}
          aria-hidden={active !== panel}
        >
          <dl className="profile-contour-stack">
            {PANEL_ROWS[panel].map((row) => (
              <div key={row.title}>
                <dt>{row.title}</dt>
                <dd>{row.items.join(" / ")}</dd>
              </div>
            ))}
          </dl>
          {panel === "photo" && shutter > 0 && (
            <ShutterIris key={shutter} />
          )}
          {panel === "job" && (
            <p className="profile-contour-exit" aria-hidden="true">
              <span className="profile-contour-exit-prompt">$</span>
              <span>{EXIT.word.slice(0, exitTyped ?? 0)}</span>
              <i className="profile-contour-exit-caret" />
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
