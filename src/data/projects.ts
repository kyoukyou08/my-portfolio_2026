export type Project = {
  name: string;
  period: string;
  role: string;
  summary: string;
  stack: string[];
  href?: string;
};

export const projects: Project[] = [
  {
    name: "Infrastructure",
    period: "2026 — PRESENT",
    role: "INFRASTRUCTURE ENGINEER",
    summary: "",
    stack: ["AWS", "Linux", "Networking"],
  },
  {
    name: "Development",
    period: "2026",
    role: "PERSONAL PROJECT",
    summary: "",
    stack: ["TypeScript", "Next.js", "GitHub"],
  },
];
