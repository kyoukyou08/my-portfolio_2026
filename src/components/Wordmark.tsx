"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";

/**
 * 左上のロゴ。トップでは「Kyosuke Tazawa」、他のページでは「KYOSUKE a(T+z+w)」。
 * 切り替わるときは、3つの a が先頭の1つにまとまり（共通因数でくくる）、かっこと + が後から入る。
 * トップに戻るときは逆に、a が元の位置へ配られる（式の展開）。
 */

const GIVEN_NAME = "Kyosuke";

/** 並び順。a1〜a3 は Tazawa の1〜3番目の a、それ以外は文字そのもの */
const EXPANDED = ["T", "a1", "z", "a2", "w", "a3"];
const FACTORED = ["a1", "(", "T", "+1", "z", "+2", "w", ")"];
const ALL_TOKENS = Array.from(new Set([...FACTORED, ...EXPANDED]));

const isCommonFactor = (key: string) => key.startsWith("a");
const isSymbol = (key: string) => "(+)".includes(key[0]);

const EASE = "cubic-bezier(.65, 0, .25, 1)";
const MOVE_MS = 620;
const SYMBOL_MS = 260;

export default function Wordmark({ factored }: { factored: boolean }) {
  // shown は画面に出ている状態。切り替え前の文字の位置を測ってから、新しい並びに描き直す
  const [shown, setShown] = useState(factored);
  const rootRef = useRef<HTMLSpanElement>(null);
  const before = useRef<Map<string, number> | null>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || shown === factored) return;
    before.current = measure(root, true);
    setShown(factored);
  }, [factored, shown]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const from = before.current;
    before.current = null;
    if (!root || !from) return;

    const tokens = tokenElements(root);
    // 途中で別のページへ移ったときは、動いている位置から続ける
    tokens.forEach((element) => element.getAnimations().forEach((animation) => animation.cancel()));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const home = measure(root);
    const factorX = home.get("a1") ?? 0;

    for (const element of tokens) {
      const key = element.dataset.token ?? "";
      const base = home.get(key) ?? 0;
      const start = (from.get(key) ?? base) - base;

      if (isSymbol(key)) {
        element.animate(
          shown
            ? [{ opacity: 0, transform: "scale(.2) rotate(-90deg)" }, { opacity: 1, transform: "none" }]
            : [{ opacity: 1, transform: `translateX(${start}px)` }, { opacity: 0, transform: `translateX(${start}px) scale(.2) rotate(90deg)` }],
          shown
            ? { duration: SYMBOL_MS, delay: MOVE_MS * 0.7 + FACTORED.indexOf(key) * 30, easing: "cubic-bezier(.3, 1.5, .6, 1)", fill: "backwards" }
            : { duration: SYMBOL_MS * 0.7, easing: "ease-in" },
        );
        continue;
      }

      if (!isCommonFactor(key)) {
        element.animate([{ transform: `translateX(${start}px)` }, { transform: "none" }], { duration: MOVE_MS, easing: EASE });
        continue;
      }

      // a は他の文字を飛び越えるように弧を描き、動いている間だけアクセント色になる
      const order = Number(key[1]);
      const end = shown ? factorX - base : 0;
      const lift = -0.5 - order * 0.14;
      element.animate(
        [
          { opacity: 1, color: "var(--ink)", transform: `translate(${start}px, 0)` },
          { opacity: 1, color: "var(--accent)", transform: `translate(${(start + end) / 2}px, ${lift}em)` },
          { opacity: 1, color: "var(--ink)", transform: `translate(${end}px, 0)` },
        ],
        { duration: MOVE_MS, delay: (order - 1) * 50, easing: EASE, fill: "backwards" },
      );
    }
  }, [shown]);

  const visible = shown ? FACTORED : EXPANDED;
  const hidden = ALL_TOKENS.filter((key) => !visible.includes(key));

  return (
    <span className="logo" data-factored={shown} ref={rootRef} aria-hidden="true">
      <span className="logo-given">
        {Array.from(GIVEN_NAME, (letter, index) => (
          <span className="logo-letter" key={index} data-token={`letter-${index}`} style={{ "--i": index } as CSSProperties}>
            <span className="logo-lower">{letter}</span>
            {index > 0 && <span className="logo-upper">{letter.toUpperCase()}</span>}
          </span>
        ))}
      </span>
      <span className="logo-family">
        {[...visible, ...hidden].map((key) => (
          <span className="logo-token" key={key} data-token={key} data-hidden={hidden.includes(key) || undefined}>
            {key[0]}
          </span>
        ))}
      </span>
    </span>
  );
}

function tokenElements(root: HTMLElement) {
  return Array.from(root.querySelectorAll<HTMLElement>("[data-token]"));
}

/**
 * 各文字の左端の位置（ロゴの左端から）。
 * atFactor を付けると、隠れて止まっている a を、まとまった先の a と同じ位置にあるとみなす
 */
function measure(root: HTMLElement, atFactor = false) {
  const origin = root.getBoundingClientRect().left;
  const lefts = new Map<string, number>();
  for (const element of tokenElements(root)) {
    const key = element.dataset.token ?? "";
    const resting = atFactor && isCommonFactor(key) && element.dataset.hidden && element.getAnimations().length === 0;
    lefts.set(key, resting ? lefts.get("a1") ?? 0 : element.getBoundingClientRect().left - origin);
  }
  return lefts;
}
