"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import mapDots from "@/data/mapDots.json";
import PencilMark from "@/components/PencilMark";
import type { Photograph } from "@/data/photographs";
import type { Place } from "@/data/photoPlaces";

type ViewId = keyof typeof mapDots;

/** k: 拡大率 / cx, cy: 表示中心（SVG座標） */
type Camera = { k: number; cx: number; cy: number };

type Cluster = {
  key: string;
  label: string;
  lat: number;
  lon: number;
  x: number;
  y: number;
  places: Place[];
  photos: Photograph[];
};

type LabelBy = "area" | "country";

/** clusterDistance: 等倍時にピンをまとめる距離（SVG座標）。拡大率で割って使う */
const VIEWS: { id: ViewId; label: string; grid: number; clusterDistance: number; maxZoom: number; labelBy: LabelBy }[] = [
  { id: "japan", label: "JAPAN", grid: 5, clusterDistance: 30, maxZoom: 40, labelBy: "area" },
  { id: "world", label: "WORLD", grid: 30, clusterDistance: 40, maxZoom: 12, labelBy: "country" },
];

const ZOOM_STEP = 1.8;

const project = (view: ViewId, lat: number, lon: number) => {
  const { bounds, kx, scale } = mapDots[view];
  const [minLon, , , maxLat] = bounds;
  return { x: (lon - minLon) * kx * scale, y: (maxLat - lat) * scale };
};

const isInside = (view: ViewId, lat: number, lon: number) => {
  const [minLon, minLat, maxLon, maxLat] = mapDots[view].bounds;
  return lon >= minLon && lon <= maxLon && lat >= minLat && lat <= maxLat;
};

const unique = <T,>(items: T[]) => Array.from(new Set(items));
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** まとめたピンの名前。1撮影地なら市区町村名、複数なら写真の多い地域から2つ並べる */
const labelFor = (photos: Photograph[], labelBy: LabelBy) => {
  const placed = photos.flatMap((photo) => (photo.place ? [photo.place] : []));
  if (unique(placed.map((place) => place.id)).length === 1) return placed[0].label.split(" ").pop() ?? "";
  const counts = new Map<string, number>();
  for (const place of placed) {
    const key = labelBy === "country" ? place.country : place.area;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const names = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).map(([name]) => name);
  return names.length <= 2 ? names.join("・") : `${names.slice(0, 2).join("・")}ほか`;
};

/** 右の一覧でまとめる単位。国内は都道府県、海外は国 */
const regionOf = (place: Place) => (place.country === "日本" ? place.label.split(" ")[0] : place.country);

type Region = { key: string; places: Place[]; photos: Photograph[] };

function buildRegions(view: ViewId, photos: Photograph[]): Region[] {
  const byRegion = new Map<string, Region>();
  for (const photo of photos) {
    if (!photo.place || !isInside(view, photo.place.lat, photo.place.lon)) continue;
    const key = regionOf(photo.place);
    const region = byRegion.get(key) ?? { key, places: [], photos: [] };
    if (!region.places.some((place) => place.id === photo.place?.id)) region.places.push(photo.place);
    region.photos.push(photo);
    byRegion.set(key, region);
  }
  return Array.from(byRegion.values()).sort((a, b) => b.photos.length - a.photos.length);
}

function buildClusters(view: ViewId, photos: Photograph[], distance: number, labelBy: LabelBy): Cluster[] {
  const byPlace = new Map<string, { place: Place; photos: Photograph[] }>();
  for (const photo of photos) {
    if (!photo.place || !isInside(view, photo.place.lat, photo.place.lon)) continue;
    const entry = byPlace.get(photo.place.id) ?? { place: photo.place, photos: [] };
    entry.photos.push(photo);
    byPlace.set(photo.place.id, entry);
  }

  // 写真の多い撮影地から順に、近い撮影地を同じピンにまとめる
  const groups: { places: Place[]; photos: Photograph[]; x: number; y: number }[] = [];
  const entries = Array.from(byPlace.values()).sort((a, b) => b.photos.length - a.photos.length);
  for (const { place, photos: placePhotos } of entries) {
    const point = project(view, place.lat, place.lon);
    const group = groups.find((item) => Math.hypot(item.x - point.x, item.y - point.y) < distance);
    if (group) {
      const total = group.photos.length + placePhotos.length;
      group.x = (group.x * group.photos.length + point.x * placePhotos.length) / total;
      group.y = (group.y * group.photos.length + point.y * placePhotos.length) / total;
      group.places.push(place);
      group.photos.push(...placePhotos);
    } else {
      groups.push({ places: [place], photos: [...placePhotos], x: point.x, y: point.y });
    }
  }

  const { bounds, kx, scale } = mapDots[view];
  return groups
    .map((group) => ({
      key: group.places.map((place) => place.id).sort().join("+"),
      label: labelFor(group.photos, labelBy),
      lon: group.x / (kx * scale) + bounds[0],
      lat: bounds[3] - group.y / scale,
      x: group.x,
      y: group.y,
      places: group.places,
      photos: group.photos,
    }))
    .sort((a, b) => b.photos.length - a.photos.length);
}

const formatCoordinate = (lat: number, lon: number) =>
  `${lat >= 0 ? "N" : "S"} ${Math.abs(lat).toFixed(2)}° / ${lon >= 0 ? "E" : "W"} ${Math.abs(lon).toFixed(2)}°`;

/** 地図の高さ（画面の高さに対する割合）。横幅は地図の縦横比から決まる */
const MAP_HEIGHT = "72vh";

const pad = (value: number) => String(value).padStart(2, "0");

const initialCamera = (view: ViewId): Camera => ({
  k: 1,
  cx: mapDots[view].width / 2,
  cy: mapDots[view].height / 2,
});

export default function PhotoMap({ photos }: { photos: Photograph[] }) {
  const [viewId, setViewId] = useState<ViewId>("japan");
  const [camera, setCameraState] = useState<Camera>(() => initialCamera("japan"));
  const [selectedIds, setSelectedIds] = useState<string[] | null>(null);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);
  /** 一覧から都道府県・国を選んだときの見出し。ピンから選んだときは null */
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [interacted, setInteracted] = useState(false);
  const [wheelHint, setWheelHint] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const canvasRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef(camera);
  const animationRef = useRef(0);
  const draggedRef = useRef(false);

  const view = VIEWS.find((item) => item.id === viewId) ?? VIEWS[0];
  const map = mapDots[viewId];

  /** 表示範囲が地図の外に出ないよう中心と拡大率を補正する */
  const constrain = useCallback(
    (next: Camera): Camera => {
      const k = clamp(next.k, 1, view.maxZoom);
      const halfW = map.width / k / 2;
      const halfH = map.height / k / 2;
      return { k, cx: clamp(next.cx, halfW, map.width - halfW), cy: clamp(next.cy, halfH, map.height - halfH) };
    },
    [map.width, map.height, view.maxZoom],
  );

  const setCamera = useCallback(
    (next: Camera) => {
      const constrained = constrain(next);
      cameraRef.current = constrained;
      setCameraState(constrained);
    },
    [constrain],
  );

  const animateTo = useCallback(
    (target: Camera) => {
      cancelAnimationFrame(animationRef.current);
      const from = cameraRef.current;
      const to = constrain(target);
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduceMotion) {
        setCamera(to);
        return;
      }
      const start = performance.now();
      const duration = 420;
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const ease = 1 - (1 - t) ** 3;
        // 拡大率は対数で補間すると、ズームの速さが一定に見える
        const k = Math.exp(Math.log(from.k) + (Math.log(to.k) - Math.log(from.k)) * ease);
        setCamera({ k, cx: from.cx + (to.cx - from.cx) * ease, cy: from.cy + (to.cy - from.cy) * ease });
        if (t < 1) animationRef.current = requestAnimationFrame(step);
      };
      animationRef.current = requestAnimationFrame(step);
    },
    [constrain, setCamera],
  );

  /** 画面上の点（キャンバス内の割合）を固定したまま拡大率を変える */
  const zoomAt = useCallback(
    (factor: number, fx = 0.5, fy = 0.5, animate = false) => {
      const current = cameraRef.current;
      const k = clamp(current.k * factor, 1, view.maxZoom);
      const vw = map.width / current.k;
      const vh = map.height / current.k;
      const px = current.cx - vw / 2 + fx * vw;
      const py = current.cy - vh / 2 + fy * vh;
      const next = {
        k,
        cx: px - fx * (map.width / k) + map.width / k / 2,
        cy: py - fy * (map.height / k) + map.height / k / 2,
      };
      setInteracted(true);
      if (animate) animateTo(next);
      else setCamera(next);
    },
    [animateTo, setCamera, map.width, map.height, view.maxZoom],
  );

  // 拡大率を半段ごとに丸めてからまとめ直す（ズーム中にピンが細かく出入りしないように）
  const clusterZoom = 2 ** (Math.round(Math.log2(camera.k) * 2) / 2);
  const clusters = useMemo(
    () => buildClusters(viewId, photos, view.clusterDistance / clusterZoom, view.labelBy),
    [viewId, photos, view.clusterDistance, clusterZoom, view.labelBy],
  );

  const regions = useMemo(() => buildRegions(viewId, photos), [viewId, photos]);
  const hoveredCluster = clusters.find((cluster) => cluster.key === hoveredKey) ?? null;
  const isClusterHovered = (cluster: Cluster) =>
    cluster.key === hoveredKey || Boolean(hoveredRegion && cluster.places.some((place) => regionOf(place) === hoveredRegion));
  const isRegionHovered = (region: Region) =>
    region.key === hoveredRegion || Boolean(hoveredCluster?.places.some((place) => regionOf(place) === region.key));

  const outsideCount = photos.filter(
    (photo) => photo.place && !isInside(viewId, photo.place.lat, photo.place.lon),
  ).length;

  const selectedPlaces = useMemo(() => {
    if (!selectedIds) return [];
    return unique(photos.flatMap((photo) => (photo.place && selectedIds.includes(photo.place.id) ? [photo.place] : [])));
  }, [photos, selectedIds]);
  const selectedPhotos = selectedIds
    ? photos.filter((photo) => photo.place && selectedIds.includes(photo.place.id))
    : [];
  const focused = hoveredCluster;

  const vw = map.width / camera.k;
  const vh = map.height / camera.k;
  const vx = camera.cx - vw / 2;
  const vy = camera.cy - vh / 2;

  const fineGrid = camera.k >= 4;
  const gridLines = useMemo(() => {
    const grid = fineGrid ? view.grid / 5 : view.grid;
    const [minLon, minLat, maxLon, maxLat] = map.bounds;
    const lons: number[] = [];
    const lats: number[] = [];
    for (let lon = Math.ceil(minLon / grid) * grid; lon <= maxLon; lon += grid) lons.push(lon);
    for (let lat = Math.ceil(minLat / grid) * grid; lat <= maxLat; lat += grid) lats.push(lat);
    return { lons, lats };
  }, [map.bounds, view.grid, fineGrid]);

  const changeView = (next: ViewId) => {
    cancelAnimationFrame(animationRef.current);
    setViewId(next);
    const reset = initialCamera(next);
    cameraRef.current = reset;
    setCameraState(reset);
    setSelectedIds(null);
    setHoveredKey(null);
    setHoveredRegion(null);
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const nextIndex = (index + (event.key === "ArrowRight" ? 1 : -1) + VIEWS.length) % VIEWS.length;
    changeView(VIEWS[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  /** ピン・一覧の地域を選ぶ。複数の撮影地をまとめたものなら、分かれる倍率まで寄る */
  const selectCluster = (cluster: Pick<Cluster, "places">, title: string | null = null) => {
    if (draggedRef.current) return;
    setSelectedIds(cluster.places.map((place) => place.id));
    setSelectedRegion(title);
    setInteracted(true);
    if (cluster.places.length < 2 || camera.k >= view.maxZoom) return;

    const points = cluster.places.map((place) => project(viewId, place.lat, place.lon));
    let farthest = 0;
    for (const a of points) for (const b of points) farthest = Math.max(farthest, Math.hypot(a.x - b.x, a.y - b.y));
    const xs = points.map((point) => point.x);
    const ys = points.map((point) => point.y);
    const spanX = Math.max(...xs) - Math.min(...xs);
    const spanY = Math.max(...ys) - Math.min(...ys);
    const fit = Math.min(map.width / (spanX * 1.8 || 1), map.height / (spanY * 1.8 || 1));
    const split = (view.clusterDistance / Math.max(farthest, 0.01)) * 1.5;
    const k = clamp(Math.min(Math.max(camera.k * 2, split), fit), camera.k, view.maxZoom);
    animateTo({ k, cx: (Math.min(...xs) + Math.max(...xs)) / 2, cy: (Math.min(...ys) + Math.max(...ys)) / 2 });
  };

  // ホイール（Ctrl/⌘ 併用・トラックパッドのピンチ）、ドラッグ、2本指ピンチ、ダブルクリック
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pointers = new Map<number, { x: number; y: number }>();
    let start: { x: number; y: number; camera: Camera; distance: number; midX: number; midY: number } | null = null;
    let hintTimer = 0;

    const fraction = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      return { fx: (clientX - rect.left) / rect.width, fy: (clientY - rect.top) / rect.height, rect };
    };

    const handleWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) {
        setWheelHint(true);
        window.clearTimeout(hintTimer);
        hintTimer = window.setTimeout(() => setWheelHint(false), 1200);
        return;
      }
      event.preventDefault();
      cancelAnimationFrame(animationRef.current);
      const { fx, fy } = fraction(event.clientX, event.clientY);
      zoomAt(Math.exp(-event.deltaY * 0.01), fx, fy);
    };

    const resetGesture = () => {
      const values = Array.from(pointers.values());
      if (values.length === 0) {
        start = null;
        return;
      }
      const midX = values.reduce((sum, point) => sum + point.x, 0) / values.length;
      const midY = values.reduce((sum, point) => sum + point.y, 0) / values.length;
      const distance = values.length > 1 ? Math.hypot(values[0].x - values[1].x, values[0].y - values[1].y) : 0;
      start = { x: midX, y: midY, camera: cameraRef.current, distance, midX, midY };
    };

    const handleDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      cancelAnimationFrame(animationRef.current);
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      draggedRef.current = false;
      resetGesture();
    };

    const handleMove = (event: PointerEvent) => {
      if (!pointers.has(event.pointerId) || !start) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const values = Array.from(pointers.values());
      const midX = values.reduce((sum, point) => sum + point.x, 0) / values.length;
      const midY = values.reduce((sum, point) => sum + point.y, 0) / values.length;
      if (!draggedRef.current && Math.hypot(midX - start.x, midY - start.y) < 4 && values.length < 2) return;
      if (!draggedRef.current) {
        draggedRef.current = true;
        canvas.setPointerCapture(event.pointerId);
      }

      const { rect } = fraction(midX, midY);
      const base = start.camera;
      let k = base.k;
      if (values.length > 1 && start.distance > 0) {
        const distance = Math.hypot(values[0].x - values[1].x, values[0].y - values[1].y);
        k = clamp(base.k * (distance / start.distance), 1, view.maxZoom);
      }
      // 開始時に指の下にあった地点が、今の指の位置に来るようにする
      const startFx = (start.midX - rect.left) / rect.width;
      const startFy = (start.midY - rect.top) / rect.height;
      const anchorX = base.cx - map.width / base.k / 2 + startFx * (map.width / base.k);
      const anchorY = base.cy - map.height / base.k / 2 + startFy * (map.height / base.k);
      const fx = (midX - rect.left) / rect.width;
      const fy = (midY - rect.top) / rect.height;
      setInteracted(true);
      setCamera({
        k,
        cx: anchorX - fx * (map.width / k) + map.width / k / 2,
        cy: anchorY - fy * (map.height / k) + map.height / k / 2,
      });
    };

    const handleUp = (event: PointerEvent) => {
      pointers.delete(event.pointerId);
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      resetGesture();
      // ドラッグ直後の click でピンが選ばれないよう、次のフレームで解除する
      if (pointers.size === 0) requestAnimationFrame(() => {
        draggedRef.current = false;
      });
    };

    const handleDoubleClick = (event: MouseEvent) => {
      if ((event.target as HTMLElement).closest("button")) return;
      const { fx, fy } = fraction(event.clientX, event.clientY);
      zoomAt(event.shiftKey ? 1 / ZOOM_STEP : ZOOM_STEP, fx, fy, true);
    };

    canvas.addEventListener("wheel", handleWheel, { passive: false });
    canvas.addEventListener("pointerdown", handleDown);
    canvas.addEventListener("pointermove", handleMove);
    canvas.addEventListener("pointerup", handleUp);
    canvas.addEventListener("pointercancel", handleUp);
    canvas.addEventListener("dblclick", handleDoubleClick);
    return () => {
      window.clearTimeout(hintTimer);
      canvas.removeEventListener("wheel", handleWheel);
      canvas.removeEventListener("pointerdown", handleDown);
      canvas.removeEventListener("pointermove", handleMove);
      canvas.removeEventListener("pointerup", handleUp);
      canvas.removeEventListener("pointercancel", handleUp);
      canvas.removeEventListener("dblclick", handleDoubleClick);
    };
  }, [viewId, map.width, map.height, view.maxZoom, setCamera, zoomAt]);

  useEffect(() => () => cancelAnimationFrame(animationRef.current), []);

  const maxCount = Math.max(1, ...clusters.map((cluster) => cluster.photos.length));
  // 拡大するほどドットは相対的に小さく・薄くし、代わりに海岸線を見せる
  const dotWidth = (map.dotSize * camera.k ** 0.45) / camera.k;
  const dotOpacity = map.outline ? clamp(1 - (camera.k - 1.4) / 2.6, 0, 1) : 1;
  const outlineOpacity = clamp((camera.k - 1.4) / 2.2, 0, 1);
  const canvasStyle = {
    "--map-ratio": `${map.width} / ${map.height}`,
    "--map-width": `min(100%, calc(${MAP_HEIGHT} * ${(map.width / map.height).toFixed(3)}))`,
    touchAction: camera.k > 1.01 ? "none" : "pan-y",
  } as CSSProperties;

  const panelLabel = selectedRegion ?? labelFor(selectedPhotos, view.labelBy);

  return (
    <section className="photo-map" aria-labelledby="photo-map-title">
      <header className="photo-map-heading">
        <div>
          <h2 id="photo-map-title">撮影地</h2>
        </div>
        <div className="home-filter-tabs photo-map-tabs" role="tablist" aria-label="地図の範囲">
          {VIEWS.map((item, index) => (
            <button
              key={item.id}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              className="home-filter-tab"
              type="button"
              role="tab"
              aria-selected={viewId === item.id}
              tabIndex={viewId === item.id ? 0 : -1}
              onClick={() => changeView(item.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              {item.label}
              {viewId === item.id && <PencilMark seed={index * 5 + 2} />}
            </button>
          ))}
        </div>
      </header>

      {/* 枠を地図の大きさに合わせるため、表示中の地図の縦横比を渡す */}
      <div
        className={`photo-map-layout photo-map-layout-${viewId}`}
        style={{ "--map-fit": `calc(${MAP_HEIGHT} * ${(map.width / map.height).toFixed(3)})` } as CSSProperties}
      >
        <div className="photo-map-stage">
          <div
            ref={canvasRef}
            className={`photo-map-canvas${interacted ? " is-interacted" : ""}${camera.k > 1.01 ? " is-zoomed" : ""}`}
            style={canvasStyle}
            key={viewId}
          >
            <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} aria-hidden="true" preserveAspectRatio="xMidYMid meet">
              <g className="photo-map-grid">
                {gridLines.lons.map((lon) => {
                  const { x } = project(viewId, 0, lon);
                  return <line key={`lon-${lon}`} x1={x} x2={x} y1={0} y2={map.height} />;
                })}
                {gridLines.lats.map((lat) => {
                  const { y } = project(viewId, lat, 0);
                  return <line key={`lat-${lat}`} x1={0} x2={map.width} y1={y} y2={y} />;
                })}
              </g>
              {map.land && <path className="photo-map-land" d={map.land} strokeWidth={dotWidth} />}
              {dotOpacity > 0 && <path className="photo-map-home" d={map.home} strokeWidth={dotWidth} opacity={dotOpacity} />}
              {map.outline && outlineOpacity > 0 && (
                <path className="photo-map-outline" d={map.outline} opacity={outlineOpacity} />
              )}
            </svg>

            {clusters.map((cluster, index) => {
              const left = ((cluster.x - vx) / vw) * 100;
              const top = ((cluster.y - vy) / vh) * 100;
              if (left < -4 || left > 104 || top < -4 || top > 104) return null;
              const size = 10 + Math.sqrt(cluster.photos.length / maxCount) * 18;
              const isActive = Boolean(selectedIds && cluster.places.some((place) => selectedIds.includes(place.id)));
              return (
                <button
                  key={cluster.key}
                  type="button"
                  className={`photo-map-marker${isActive ? " is-active" : ""}${isClusterHovered(cluster) ? " is-hovered" : ""}`}
                  style={{
                    left: `${left}%`,
                    top: `${top}%`,
                    "--marker-size": `${size}px`,
                    "--marker-delay": `${index * 70}ms`,
                  } as CSSProperties}
                  aria-label={`${cluster.label}、${cluster.photos.length}枚の写真${cluster.places.length > 1 ? "（押すと拡大）" : ""}`}
                  aria-pressed={isActive}
                  onClick={() => selectCluster(cluster)}
                  onMouseEnter={() => setHoveredKey(cluster.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  onFocus={() => setHoveredKey(cluster.key)}
                  onBlur={() => setHoveredKey(null)}
                >
                  <span className="photo-map-marker-dot" />
                  <span className="photo-map-marker-label">
                    {cluster.label}
                    <small>{pad(cluster.photos.length)}</small>
                  </span>
                </button>
              );
            })}

            <div className="photo-map-zoom" role="group" aria-label="地図の拡大・縮小">
              <button type="button" onClick={() => zoomAt(ZOOM_STEP, 0.5, 0.5, true)} disabled={camera.k >= view.maxZoom} aria-label="拡大">
                +
              </button>
              <button type="button" onClick={() => zoomAt(1 / ZOOM_STEP, 0.5, 0.5, true)} disabled={camera.k <= 1} aria-label="縮小">
                −
              </button>
              <button type="button" onClick={() => animateTo(initialCamera(viewId))} disabled={camera.k <= 1} aria-label="全体を表示">
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" />
                </svg>
              </button>
            </div>
            <p className={`photo-map-hint${wheelHint ? " is-visible" : ""}`} aria-hidden="true">
              Ctrl / ⌘ + スクロールで拡大・縮小
            </p>
          </div>
          <div className="photo-map-readout" aria-hidden="true">
            <span>
              {focused ? formatCoordinate(focused.lat, focused.lon) : `${view.label} / ${clusters.length} PLACES`}
            </span>
            <span>×{camera.k.toFixed(1)} ・ 座標は市区町村単位</span>
          </div>
        </div>

        <aside className="photo-map-panel" aria-live="polite">
          {selectedIds ? (
            <>
              <button className="photo-map-back" type="button" onClick={() => setSelectedIds(null)}>
                <span aria-hidden="true">←</span> すべての撮影地
              </button>
              <h3>{panelLabel}</h3>
              <p className="photo-map-panel-meta">
                {selectedPlaces.map((place) => place.label).join(" ・ ")}
              </p>
              <ul className="photo-map-thumbs">
                {selectedPhotos.map((photo) => (
                  <li key={photo.slug}>
                    <Link href={`/photography/${photo.slug}/`} aria-label={`${photo.alt}の詳細を見る`}>
                      {photo.src && <Image src={photo.src} alt="" fill sizes="(max-width: 900px) 33vw, 140px" />}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <p className="photo-map-mobile-hint">ピンをタップすると写真が表示されます</p>
              <ol className="photo-map-list">
                {regions.map((region) => (
                  <li key={region.key}>
                    <button
                      type="button"
                      className={isRegionHovered(region) ? "is-hovered" : undefined}
                      onClick={() => selectCluster(region, region.key)}
                      onMouseEnter={() => setHoveredRegion(region.key)}
                      onMouseLeave={() => setHoveredRegion(null)}
                    >
                      <span className="photo-map-list-name">{region.key}</span>
                      <span className="photo-map-list-count">{region.photos.length}枚</span>
                    </button>
                  </li>
                ))}
              </ol>
              {outsideCount > 0 && viewId === "japan" && (
                <button className="photo-map-switch" type="button" onClick={() => changeView("world")}>
                  海外の写真 {outsideCount}枚を見る <span aria-hidden="true">→</span>
                </button>
              )}
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
