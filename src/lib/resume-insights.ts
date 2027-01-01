import type { ParsedResume } from "./analysis-types";
import type { GuestAnalysisRecord, GuestResumeRecord } from "./guest-types";

const ACTION_VERBS = new Set([
  "built", "shipped", "led", "designed", "implemented", "architected", "reduced", "improved",
  "increased", "launched", "created", "automated", "optimized", "scaled", "migrated",
  "refactored", "streamlined", "engineered", "delivered", "developed", "spearheaded",
  "mentored", "collaborated", "analyzed", "deployed", "integrated", "resolved", "drove",
  "accelerated", "simplified", "cut", "saved", "established", "owned", "managed",
]);

export interface ResumeHealthStats {
  words: number;
  readingMinutes: number;
  bulletCount: number;
  actionVerbPct: number;
  quantifiedPct: number;
}

export function computeResumeHealthStats(text: string, parsed?: ParsedResume | null): ResumeHealthStats {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const readingMinutes = Math.max(1, Math.round(words / 200));

  const parsedBullets =
    parsed?.experience.flatMap((exp) => exp.bullets).map((b) => b.trim()).filter(Boolean) ?? [];
  const lineBullets = text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^[-•*–—]\s+/.test(line))
    .map((line) => line.replace(/^[-•*–—]\s+/, "").trim())
    .filter(Boolean);

  const bullets = parsedBullets.length > 0 ? parsedBullets : lineBullets;
  const bulletCount = bullets.length;

  if (bulletCount === 0) {
    return { words, readingMinutes, bulletCount: 0, actionVerbPct: 0, quantifiedPct: 0 };
  }

  let verbHits = 0;
  let quantHits = 0;
  for (const bullet of bullets) {
    const firstWord = bullet.toLowerCase().match(/^[a-z]+/)?.[0] ?? "";
    if (ACTION_VERBS.has(firstWord)) verbHits++;
    if (/\d+%|\$\d+|₹\d+|\b\d+[kKmMbBxX+]?\b/.test(bullet)) quantHits++;
  }

  return {
    words,
    readingMinutes,
    bulletCount,
    actionVerbPct: Math.round((verbHits / bulletCount) * 100),
    quantifiedPct: Math.round((quantHits / bulletCount) * 100),
  };
}

export interface AnalysisComparison {
  atsDelta: number;
  dimensions: { label: string; left: number; right: number; delta: number }[];
  gainedSkills: string[];
  droppedSkills: string[];
}

export function compareAnalyses(
  older: GuestAnalysisRecord,
  newer: GuestAnalysisRecord,
): AnalysisComparison {
  const dims: { key: keyof GuestAnalysisRecord["scores"]; label: string }[] = [
    { key: "keyword", label: "Keywords" },
    { key: "skills", label: "Skills" },
    { key: "experience", label: "Experience" },
    { key: "project", label: "Projects" },
    { key: "education", label: "Education" },
    { key: "achievement", label: "Achievements" },
    { key: "structure", label: "Structure" },
  ];

  const oldSet = new Set(older.result.matchedSkills.map((s) => s.name));
  const newSet = new Set(newer.result.matchedSkills.map((s) => s.name));

  return {
    atsDelta: newer.scores.ats - older.scores.ats,
    dimensions: dims.map((d) => ({
      label: d.label,
      left: Math.round(older.scores[d.key]),
      right: Math.round(newer.scores[d.key]),
      delta: Math.round(newer.scores[d.key] - older.scores[d.key]),
    })),
    gainedSkills: [...newSet].filter((name) => !oldSet.has(name)),
    droppedSkills: [...oldSet].filter((name) => !newSet.has(name)),
  };
}

export function buildOutreachDraft(
  analysis: GuestAnalysisRecord,
  resume: GuestResumeRecord | null,
): string {
  const role = analysis.jobTitle || "this role";
  const company = analysis.company ? ` at ${analysis.company}` : "";
  const candidateName = resume?.parsed.personal.name || "[Your Name]";
  const matched = analysis.result.matchedSkills.slice(0, 4).map((s) => s.name);
  const topExp = resume?.parsed.experience[0];
  const topProject = resume?.parsed.projects[0];
  const highlight = topExp?.role
    ? `Most recently, I worked as ${topExp.role}${topExp.company ? ` at ${topExp.company}` : ""}${
        topExp.bullets[0] ? ` — for example: ${topExp.bullets[0].replace(/\.$/, "")}.` : "."
      }`
    : topProject?.name
      ? `One relevant project I built is ${topProject.name}${
          topProject.description ? `: ${topProject.description.replace(/\.$/, "")}.` : "."
        }`
      : "";

  const skillsLine = matched.length
    ? `My background lines up well with the skills you're looking for, including ${matched.join(", ")}.`
    : "My recent work aligns closely with the practical responsibilities of this position.";

  return [
    `Subject: Application for ${role}${company}`,
    "",
    `Hi [Hiring Manager],`,
    "",
    `I'm reaching out regarding the ${role} opening${company}. ${skillsLine}`,
    highlight ? `\n${highlight}` : "",
    "",
    `I've attached my resume and would welcome a brief conversation about how I could contribute to the team.`,
    "",
    `Best regards,`,
    candidateName,
  ]
    .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
    .join("\n");
}
