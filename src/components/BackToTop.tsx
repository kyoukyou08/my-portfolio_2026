"use client";

/** 今見ているページの先頭へ戻るボタン。なめらかに動かすかは CSS の scroll-behavior に任せる */
export default function BackToTop() {
  return (
    <button className="back-to-top" type="button" onClick={() => window.scrollTo({ top: 0 })}>
      <span>先頭へ戻る</span>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 13.5V2.5M3.5 7L8 2.5L12.5 7" />
      </svg>
    </button>
  );
}
