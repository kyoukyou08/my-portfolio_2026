"use client";

import { useEffect, useState } from "react";
import { withBasePath } from "@/lib/paths";

type LoaderPhase = "idle" | "drawing" | "focus" | "flash" | "done";

const imageSources = [
  withBasePath("/images/hero-photo.webp"),
  withBasePath("/images/hero-lines.png"),
];

function preloadImage(src: string) {
  return new Promise<boolean>((resolve) => {
    const image = new Image();
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
    image.src = src;
  });
}

export default function IntroLoader() {
  const [phase, setPhase] = useState<LoaderPhase>("idle");
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("portfolio-intro-seen")) return;
    } catch {
      // Continue with the intro when session storage is unavailable.
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      try {
        sessionStorage.setItem("portfolio-intro-seen", "1");
      } catch {
        // The intro remains disabled for this render even without storage.
      }
      return;
    }

    let active = true;
    const timers: number[] = [];
    const wait = (duration: number) =>
      new Promise<void>((resolve) => {
        timers.push(window.setTimeout(resolve, duration));
      });

    async function playIntro() {
      setPhase("drawing");
      const [imageResults] = await Promise.all([
        Promise.all(imageSources.map(preloadImage)),
        wait(1450),
      ]);
      if (!active) return;

      setImageError(imageResults.some((loaded) => !loaded));
      setPhase("focus");
      await wait(420);
      if (!active) return;

      setPhase("flash");
      await wait(520);
      if (!active) return;

      setPhase("done");
      try {
        sessionStorage.setItem("portfolio-intro-seen", "1");
      } catch {
        // The sequence still completes when session storage is unavailable.
      }
    }

    void playIntro();

    return () => {
      active = false;
      timers.forEach(window.clearTimeout);
    };
  }, []);

  if (phase === "idle" || phase === "done") return null;

  return (
    <div className={`camera-loader camera-loader-${phase}`} role="status" aria-label="サイトを読み込んでいます">
      <div className="camera-loader-grain" />
      <div className="camera-loader-center">
        <svg className="camera-outline" viewBox="0 0 360 230" aria-hidden="true">
          <path
            className="camera-draw"
            pathLength="1"
            d="M44 65 H103 L119 42 H222 L239 65 H316 Q330 65 330 80 V185 Q330 199 316 199 H44 Q30 199 30 185 V80 Q30 65 44 65 Z"
          />
          <path className="camera-draw camera-top-detail" pathLength="1" d="M137 42 V28 H204 V42 M62 65 V52 H91 V65" />
          <circle className="camera-draw camera-lens-outer" pathLength="1" cx="180" cy="130" r="48" />
          <circle className="camera-draw camera-lens-inner" pathLength="1" cx="180" cy="130" r="31" />
          <circle className="camera-draw camera-lens-core" pathLength="1" cx="180" cy="130" r="12" />
          <path className="camera-draw" pathLength="1" d="M281 91 H302 M281 101 H302" />
          <path className="camera-draw camera-flash-mark" pathLength="1" d="M260 25 L272 8 L269 24 L286 18 L269 42 L273 27 Z" />
        </svg>
        <div className="loader-copy">
          <span>{imageError ? "PHOTO ASSET UNAVAILABLE" : "OBSERVE THE LIGHT"}</span>
          <b>{phase === "drawing" ? "FRAMING" : phase === "focus" ? "FOCUSING" : "CAPTURE"}</b>
        </div>
      </div>
      <div className="loader-bottom"><span>YK / VISUAL ARCHIVE</span><span>01 — 03</span></div>
      <div className="camera-flash-screen" />
    </div>
  );
}
