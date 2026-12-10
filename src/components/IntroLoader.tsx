"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { INTRO_STORAGE_KEY } from "@/lib/intro";
import { pencilPath } from "@/lib/pencil";

/*
 * 初回ロード時のイントロ。
 * 鉛筆で描いたような円を、読み込みの進み具合に合わせて一筆書きで描き、描き終えたら消える。
 * 文字や他の図形は置かない。クリック・タップ・Esc で飛ばせる。
 * 再生するかどうかは layout.tsx の head 内スクリプトが html[data-intro] で先に決める（ちらつき防止）
 */

const VIEW = 400;
const C = VIEW / 2;
const RADIUS = 130;

const TIMING = {
  minLoad: 1200,
  maxLoad: 6000,
  /** 描き終えてから消え始めるまで */
  hold: 280,
  exit: 700,
};

type Phase = "drawing" | "exit" | "done";

export default function IntroLoader() {
  const [phase, setPhase] = useState<Phase>("drawing");
  const phaseRef = useRef<Phase>("drawing");
  const lineRef = useRef<SVGPathElement>(null);
  const timers = useRef<number[]>([]);
  const path = useMemo(() => pencilPath(11, C, C, RADIUS), []);

  const finish = useCallback(() => {
    if (phaseRef.current === "done") return;
    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {
      // ストレージが使えなくても再生は終える
    }
    delete document.documentElement.dataset.intro;
    phaseRef.current = "done";
    setPhase("done");
  }, []);

  const exit = useCallback(() => {
    if (phaseRef.current !== "drawing") return;
    phaseRef.current = "exit";
    setPhase("exit");
    timers.current.push(window.setTimeout(finish, TIMING.exit));
  }, [finish]);

  useEffect(() => {
    if (document.documentElement.dataset.intro !== "play") {
      phaseRef.current = "done";
      setPhase("done");
      return;
    }

    let loaded = document.readyState === "complete";
    const handleLoad = () => {
      loaded = true;
    };
    window.addEventListener("load", handleLoad);

    const start = performance.now();
    let shown = 0;
    let frame = 0;
    const tick = (now: number) => {
      if (phaseRef.current !== "drawing") return;
      const t = now - start;
      const complete = (loaded && t > TIMING.minLoad) || t > TIMING.maxLoad;
      // 読み込み中は 86% に漸近し、読み込み完了後に描き切る
      const target = complete ? 1 : 0.86 * (1 - Math.exp(-t / 900));
      shown += (target - shown) * (complete ? 0.12 : 0.06);
      if (complete && shown > 0.996) shown = 1;
      if (lineRef.current) lineRef.current.style.strokeDashoffset = String(1 - shown);

      if (shown >= 1) {
        timers.current.push(window.setTimeout(exit, TIMING.hold));
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") exit();
    };
    window.addEventListener("keydown", handleKey);

    const pending = timers.current;
    return () => {
      cancelAnimationFrame(frame);
      pending.forEach(window.clearTimeout);
      window.removeEventListener("load", handleLoad);
      window.removeEventListener("keydown", handleKey);
    };
  }, [exit]);

  if (phase === "done") return null;

  return (
    <div className={`intro intro-${phase}`} role="status" aria-label="読み込み中" onPointerDown={exit}>
      <svg className="intro-stage" viewBox={`0 0 ${VIEW} ${VIEW}`} aria-hidden="true">
        <defs>
          {/* 鉛筆のかすれ */}
          <filter id="intro-pencil" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <path ref={lineRef} className="intro-line" d={path} pathLength={1} filter="url(#intro-pencil)" />
      </svg>
    </div>
  );
}
