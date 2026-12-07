"use client";

import { useEffect, useRef, useState } from "react";

type Motion = "idle" | "jump" | "stretch" | "run";

const skillWeapons = [
  "AWS",
  "NETWORK",
  "TCP/IP",
  "PYTHON",
  "GIT",
  "WINDOWS",
  "DNS",
  "TYPESCRIPT",
  "HTTP",
  "DOCKER",
  "CLOUD",
  "SECURITY",
  "AUTOMATION",
];

const motions: Exclude<Motion, "idle">[] = ["jump", "stretch", "run"];
const motionLabels: Record<Exclude<Motion, "idle">, string> = {
  jump: "JUMP",
  stretch: "STRETCH",
  run: "RUN",
};

export default function SkillFigure({ seated = false }: { seated?: boolean }) {
  const [motion, setMotion] = useState<Motion>("idle");
  const [sequence, setSequence] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
  }, []);

  function moveFigure() {
    const nextMotion = motions[Math.floor(Math.random() * motions.length)];
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);

    setMotion(nextMotion);
    setSequence((current) => current + 1);
    setAnnouncement(motionLabels[nextMotion]);
    timeoutRef.current = window.setTimeout(() => {
      setMotion("idle");
      timeoutRef.current = null;
    }, nextMotion === "run" ? 1250 : 1050);
  }

  return (
    <div className={`skill-figure-wrap${seated ? " is-seated" : ""}`}>
      <div className="skill-figure-stage">
        <div className={`skill-figure motion-${motion}`} key={sequence}>
          <svg
            className="figure-line-art"
            viewBox="0 0 260 400"
            role="img"
            aria-label="Line drawing of a person"
          >
            {seated ? (
              <g>
                <circle cx="130" cy="48" r="22" />
                <path d="M130 70v116" />
                <g className="figure-arms">
                  <path d="M130 100 91 122 73 175 100 206M130 100l39 22 18 53-27 31" />
                </g>
                <g className="figure-legs">
                  <path d="M130 186 98 210 72 250l58 22M130 186l32 24 26 40-58 22M72 250l-15 13 73 9m58-22 15 13-73 9" />
                </g>
                <circle cx="91" cy="120" r="4" />
                <circle cx="169" cy="120" r="4" />
                <circle cx="73" cy="175" r="4" />
                <circle cx="187" cy="175" r="4" />
              </g>
            ) : (
              <g>
                <circle cx="130" cy="48" r="22" />
                <path d="M130 70v210" />
                <g className="figure-arms">
                  {motion === "stretch" ? (
                    <path d="M130 102 103 74 78 24M130 102l27-28 25-50" />
                  ) : (
                    <path d="M130 102 91 124 57 196M130 102l39 22 34 72" />
                  )}
                </g>
                <g className="figure-legs">
                  <path d="M130 280 98 308 80 372 57 399h52m21-119 32 28 18 64 23 27h-52" />
                </g>
                {motion === "stretch" ? (
                  <>
                    <circle cx="103" cy="74" r="4" />
                    <circle cx="157" cy="74" r="4" />
                  </>
                ) : (
                  <>
                    <circle cx="91" cy="124" r="4" />
                    <circle cx="169" cy="124" r="4" />
                  </>
                )}
                <circle cx={motion === "stretch" ? "78" : "57"} cy={motion === "stretch" ? "24" : "196"} r="4" />
                <circle cx={motion === "stretch" ? "182" : "203"} cy={motion === "stretch" ? "24" : "196"} r="4" />
                <circle cx="98" cy="308" r="4" />
                <circle cx="162" cy="308" r="4" />
                <circle cx="80" cy="372" r="4" />
                <circle cx="180" cy="372" r="4" />
              </g>
            )}
          </svg>
          <div className="linux-heart" role="img" aria-label="Linux">
            <svg viewBox="0 0 64 58" aria-hidden="true">
              <path d="M32 54S6 38 6 20C6 3 26 1 32 17 38 1 58 3 58 20c0 18-26 34-26 34Z" />
            </svg>
            <span>LINUX</span>
          </div>
        </div>
        <span className="figure-floor" aria-hidden="true" />
        <div className="weapon-rack" role="list" aria-label="Other skills">
          {skillWeapons.map((skill, index) => (
            <span className={`skill-weapon weapon-${index % 4}`} role="listitem" key={skill}>
              <span className="weapon-shape" aria-hidden="true">
                <i className="weapon-hilt" />
                <i className="weapon-guard" />
                <i className="weapon-blade" />
              </span>
              <span className="weapon-label">{skill}</span>
            </span>
          ))}
        </div>
        {!seated && <span className="figure-index">LINUX / 13 SKILLS</span>}
      </div>
      {!seated && (
        <div className="figure-controls">
          <span className="figure-status" aria-live="polite">{announcement}</span>
          <button type="button" onClick={moveFigure} className="figure-action" aria-label="Move the figure randomly">
            MOVE <span aria-hidden="true">↗</span>
          </button>
        </div>
      )}
    </div>
  );
}
