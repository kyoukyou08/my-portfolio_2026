"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { skills, skillGroups } from "@/data/skills";

type SkillNode = (typeof skills)[number] & {
  x: number;
  y: number;
  width: number;
  groupIndex: number;
  accentColor: string;
  textColor: string;
};

const categoryStyles: Record<string, { accentColor: string; textColor: string }> = {
  INFRA: { accentColor: "#9AD3BC", textColor: "#315d4a" },
  NETWORK: { accentColor: "#9AD3BC", textColor: "#315d4a" },
  DEVELOPMENT: { accentColor: "#EC524B", textColor: "#b3322d" },
  DESIGN: { accentColor: "#F5B461", textColor: "#80501e" },
  PHOTOGRAPHY: { accentColor: "#F5B461", textColor: "#80501e" },
};

const skillPositions: Record<string, { x: number; y: number }> = {
  AWS: { x: 0.3, y: 0.2 },
  Networking: { x: 0.68, y: 0.32 },
  "Next.js": { x: 0.2, y: 0.42 },
  React: { x: 0.34, y: 0.55 },
  TypeScript: { x: 0.6, y: 0.47 },
  Python: { x: 0.52, y: 0.18 },
  Java: { x: 0.8, y: 0.67 },
  SQL: { x: 0.48, y: 0.64 },
  Git: { x: 0.86, y: 0.42 },
  Figma: { x: 0.2, y: 0.76 },
  Lightroom: { x: 0.45, y: 0.88 },
  Photoshop: { x: 0.76, y: 0.88 },
};

const skillLinks = [
  ["AWS", "Networking"],
  ["AWS", "Next.js"],
  ["Networking", "Git"],
  ["Next.js", "React"],
  ["React", "TypeScript"],
  ["TypeScript", "Python"],
  ["Python", "SQL"],
  ["Java", "SQL"],
  ["Git", "Java"],
  ["React", "Figma"],
  ["Figma", "Lightroom"],
  ["Lightroom", "Photoshop"],
  ["TypeScript", "Git"],
  ["AWS", "Python"],
];

export default function SkillMap() {
  const graphContainerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 400 });
  const [selectedSkillName, setSelectedSkillName] = useState("");
  const [hoveredSkillName, setHoveredSkillName] = useState("");

  const selectedSkill = skillGroups
    .flatMap((group) => group.items)
    .find((skill) => skill.name === selectedSkillName);
  const selectedGroupIndex = skillGroups.findIndex((group) =>
    group.items.some((skill) => skill.name === selectedSkillName),
  );

  const nodes: SkillNode[] = skills.map((skill) => {
    const position = skillPositions[skill.name];
    const groupIndex = skillGroups.findIndex((group) =>
      group.items.some((groupSkill) => groupSkill.name === skill.name),
    );

    return {
      ...skill,
      x: dimensions.width * position.x,
      y: dimensions.height * position.y,
      width: skill.name.length * 7 + 20,
      groupIndex,
      ...categoryStyles[skill.category],
    };
  });
  const nodesByName = new Map(nodes.map((node) => [node.name, node]));

  useEffect(() => {
    const container = graphContainerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(([entry]) => {
      const width = Math.floor(entry.contentRect.width);
      setDimensions({
        width,
        height: Math.min(500, Math.max(360, Math.round(width * 0.48))),
      });
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const handleNodeKeyDown = (event: KeyboardEvent<SVGGElement>, node: SkillNode) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    setSelectedSkillName(node.name);
  };

  return (
    <div className="skill-map">
      <div
        className="skill-map-graph"
        ref={graphContainerRef}
      >
        {dimensions.width > 0 && (
          <svg
            className="skill-map-svg"
            width={dimensions.width}
            height={dimensions.height}
            viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
            role="group"
            aria-label="スキル同士の関連性を示すネットワーク図"
          >
            <title>スキル同士の関連性を示すネットワーク図</title>
            {skillLinks.map(([source, target]) => {
              const from = nodesByName.get(source);
              const to = nodesByName.get(target);
              if (!from || !to) return null;
              const isMuted =
                selectedGroupIndex >= 0 &&
                (from.groupIndex !== selectedGroupIndex || to.groupIndex !== selectedGroupIndex);

              return (
                <line
                  className={`skill-map-link${isMuted ? " is-muted" : ""}`}
                  key={`${source}-${target}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                />
              );
            })}
            {nodes.map((node) => {
              const isActive = node.name === hoveredSkillName || node.name === selectedSkillName;
              const isSelected = node.name === selectedSkillName;
              const isMuted = selectedGroupIndex >= 0 && node.groupIndex !== selectedGroupIndex;
              const isCoral = node.accentColor === "#EC524B";

              return (
                <g
                  className={[
                    "skill-map-node",
                    isActive && "is-active",
                    isSelected && "is-selected",
                    isMuted && "is-muted",
                  ].filter(Boolean).join(" ")}
                  key={node.name}
                  role="button"
                  tabIndex={0}
                  aria-label={`${node.name}の説明を表示`}
                  aria-pressed={selectedSkillName === node.name}
                  onClick={() => setSelectedSkillName(node.name)}
                  onKeyDown={(event) => handleNodeKeyDown(event, node)}
                  onMouseEnter={() => setHoveredSkillName(node.name)}
                  onMouseLeave={() => setHoveredSkillName("")}
                  onFocus={() => setHoveredSkillName(node.name)}
                  onBlur={() => setHoveredSkillName("")}
                >
                  <rect
                    x={node.x - node.width / 2}
                    y={node.y - 14}
                    width={node.width}
                    height={28}
                    rx={3}
                    fill={isActive ? node.accentColor : "#fff"}
                    stroke={node.accentColor}
                  />
                  <text
                    x={node.x}
                    y={node.y}
                    fill={isActive && isCoral ? "#fff" : node.textColor}
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {node.name}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>
      <div className="skill-map-description" aria-live="polite">
        {selectedSkill ? (
          <>
            <h3>{selectedSkill.name}</h3>
            <p>{selectedSkill.description}</p>
          </>
        ) : (
          <p>スキルを選択すると、ここに説明が表示されます。</p>
        )}
      </div>
    </div>
  );
}
