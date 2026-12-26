import type {
  AnalysisResult,
  ParsedResume,
  Scores,
  Skill,
  SkillGapItem,
  WeakStatement,
} from "./analysis-types";
import { ESCO_TAXONOMY_VERSION } from "@/data/esco-taxonomy";
import {
  extractSkillMentions,
  findOccupation,
  getSkillKey,
  occupationSkillProfile,
} from "./occupation-taxonomy";
import { learningPathFor } from "./skills-taxonomy";

const STOPWORDS = new Set(
  `a an the and or but if then else for to of in on at by with from as is are was were be been being this that these those you your we our they their it its will shall can may must should would could not no nor so than too very just about into over under more most other some such own same up down out off again further once here there all any both each few own only own`.split(
    /\s+/,
  ),
);

const ACTION_VERBS = [
  "built","designed","developed","led","implemented","improved","launched","optimized","reduced","increased","created","automated","architected","migrated","delivered","scaled","mentored","shipped","analyzed","deployed","engineered","streamlined",
];

const WEAK_PHRASES = [
  "worked on","responsible for","helped with","involved in","participated in","assisted with","handled","took part in","was part of",
];

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[-.]+|[-.]+$/g, ""))
    .filter((t) => t.length > 2 && !STOPWORDS.has(t) && !/^\d+$/.test(t));
}

function termFreq(tokens: string[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const t of tokens) map.set(t, (map.get(t) ?? 0) + 1);
  return map;
}

/** Cosine similarity over TF vectors — a deterministic, explainable stand-in for embeddings. */
export function cosineSimilarity(a: string, b: string): number {
  const ta = termFreq(tokenize(a));
  const tb = termFreq(tokenize(b));
  let dot = 0;
  for (const [term, count] of ta) dot += count * (tb.get(term) ?? 0);
  const na = Math.sqrt([...ta.values()].reduce((s, v) => s + v * v, 0));
  const nb = Math.sqrt([...tb.values()].reduce((s, v) => s + v * v, 0));
  if (!na || !nb) return 0;
  return dot / (na * nb);
}

const pct = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

interface Input {
  parsed: ParsedResume;
  resumeText: string;
  job: { title: string; company: string | null; description: string } | null;
}

export function analyzeResume({ parsed, resumeText, job }: Input): {
  scores: Scores;
  result: AnalysisResult;
} {
  const resumeSkillMentions = extractSkillMentions(resumeText);
  const jobSkillMentions = job ? extractSkillMentions(job.description) : [];
  const resumeSkills = resumeSkillMentions.map((mention) => mention.skill);
  const resumeSkillKeys = new Set(resumeSkillMentions.map((mention) => mention.key));
  const occupation = job ? findOccupation(job.title) : null;
  const occupationProfile = occupationSkillProfile(occupation);

  const expectedSkills = new Map<
    string,
    {
      skill: Skill;
      source: "job-description" | "occupation-profile";
      requirement: "required" | "mentioned" | "essential" | "optional";
      weight: number;
      occurrences: number;
    }
  >();
  for (const mention of jobSkillMentions) {
    const isTechnical = mention.skill.category !== "Soft Skills";
    expectedSkills.set(mention.key, {
      skill: mention.skill,
      source: "job-description",
      requirement: mention.required ? "required" : "mentioned",
      weight: mention.required ? (isTechnical ? 3.2 : 1.2) : (isTechnical ? 2.2 : 0.8),
      occurrences: mention.occurrences,
    });
  }
  const hasExplicitJobTechSkills = jobSkillMentions.some(
    (m) => m.skill.category !== "Soft Skills",
  );
  for (const skill of occupationProfile.essential) {
    const key = getSkillKey(skill);
    if (!expectedSkills.has(key)) {
      expectedSkills.set(key, {
        skill,
        source: "occupation-profile",
        requirement: "essential",
        weight: hasExplicitJobTechSkills ? 0.25 : 0.9,
        occurrences: 0,
      });
    }
  }
  for (const skill of occupationProfile.optional) {
    const key = getSkillKey(skill);
    if (!expectedSkills.has(key)) {
      expectedSkills.set(key, {
        skill,
        source: "occupation-profile",
        requirement: "optional",
        weight: 0.1,
        occurrences: 0,
      });
    }
  }

  const expectedSkillKeys = new Set(expectedSkills.keys());
  const matchedTargets = [...expectedSkills.entries()].filter(([key]) =>
    resumeSkillKeys.has(key),
  );
  const missingTargets = [...expectedSkills.entries()].filter(
    ([key, target]) =>
      !resumeSkillKeys.has(key) && target.requirement !== "optional",
  );
  const matchedSkills = matchedTargets.map(([, target]) => target.skill);
  const missingSkills = missingTargets.map(([, target]) => target.skill);
  const extraSkills = resumeSkills.filter((skill) => !expectedSkillKeys.has(getSkillKey(skill)));

  // --- Keyword analysis -----------------------------------------------------
  const resumeTokens = tokenize(resumeText);
  const resumeTf = termFreq(resumeTokens);
  const jobTokens = job ? tokenize(job.description) : [];
  const jobTf = termFreq(jobTokens);
  const jobKeywords = [...jobTf.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([w]) => w)
    .slice(0, 40);

  const matchedKeywords = jobKeywords.filter((k) => resumeTf.has(k));
  const missingKeywords = jobKeywords.filter((k) => !resumeTf.has(k));
  const overused = [...resumeTf.entries()]
    .filter(([w, c]) => c >= 6 && !jobTf.has(w) && w.length > 4)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([word, count]) => ({ word, count }));

  const keywordScore = job
    ? pct(
        (jobKeywords.length ? (matchedKeywords.length / jobKeywords.length) * 70 : 0) +
          cosineSimilarity(resumeText, job.description) * 30 * 2,
      )
    : pct(Math.min(100, resumeSkills.length * 5 + 30));

  const skillsScore = job
    ? expectedSkills.size
      ? pct(
          ([...expectedSkills.entries()].reduce(
            (sum, [key, target]) => sum + (resumeSkillKeys.has(key) ? target.weight : 0),
            0,
          ) /
            [...expectedSkills.values()].reduce((sum, target) => sum + target.weight, 0)) *
            100,
        )
      : 60
    : pct(Math.min(100, resumeSkills.length * 6));

  // --- Experience -----------------------------------------------------------
  const expText = parsed.experience
    .map((e) => [e.role, e.company, ...e.bullets].filter(Boolean).join(" "))
    .join("\n");
  const expBullets = parsed.experience.flatMap((e) => e.bullets);
  const expRelevance = job && expText ? cosineSimilarity(expText, job.description) : 0;
  const hasExperience = parsed.experience.length > 0;
  const experienceScore = pct(
    (hasExperience ? 40 : 0) +
      Math.min(20, expBullets.length * 2) +
      (job ? expRelevance * 200 : 30),
  );

  // --- Education ------------------------------------------------------------
  const eduText = parsed.education
    .map((e) => [e.degree, e.institution].filter(Boolean).join(" "))
    .join(" ");
  const jobEduRequirement = job
    ? /(bachelor|master|b\.?tech|m\.?tech|degree|phd|b\.?sc|m\.?sc)/i.test(job.description)
    : false;
  const educationScore = pct(
    parsed.education.length === 0
      ? 20
      : jobEduRequirement
        ? 70 + cosineSimilarity(eduText, job!.description) * 120
        : 90,
  );

  // --- Projects -------------------------------------------------------------
  const projectText = parsed.projects
    .map((p) => [p.name, p.description, p.technologies.join(" ")].filter(Boolean).join(" "))
    .join("\n");
  const projectScore = pct(
    parsed.projects.length === 0
      ? 15
      : 45 +
        Math.min(25, parsed.projects.length * 8) +
        (job ? cosineSimilarity(projectText, job.description) * 150 : 25),
  );

  // --- Structure ------------------------------------------------------------
  const expectedSections = ["summary", "experience", "education", "skills", "projects"];
  const presentSections = expectedSections.filter((s) => parsed.sectionsFound.includes(s));
  const contactFields = [
    parsed.personal.email,
    parsed.personal.phone,
    parsed.personal.linkedin ?? parsed.personal.github,
  ].filter(Boolean).length;
  const lengthOk = parsed.wordCount >= 250 && parsed.wordCount <= 1100;
  const structureScore = pct(
    (presentSections.length / expectedSections.length) * 55 +
      (contactFields / 3) * 30 +
      (lengthOk ? 15 : 5),
  );

  // --- Achievements / impact -------------------------------------------------
  const allBullets = [...expBullets, ...parsed.achievements];
  const quantified = allBullets.filter((b) => /\d+\s*(%|percent|x|k\b|m\b|\+)|\$\s?\d/.test(b));
  const actionStarts = allBullets.filter((b) =>
    ACTION_VERBS.some((v) => new RegExp(`^${v}`, "i").test(b.trim())),
  );
  const weakStatements: WeakStatement[] = allBullets
    .filter((b) => WEAK_PHRASES.some((p) => b.toLowerCase().includes(p)))
    .slice(0, 6)
    .map((original) => ({
      original,
      suggestion: rewriteWeak(original),
    }));
  const achievementScore = pct(
    allBullets.length === 0
      ? 10
      : (quantified.length / Math.max(4, allBullets.length)) * 120 +
        (actionStarts.length / Math.max(4, allBullets.length)) * 60,
  );

  const ats = pct(
    keywordScore * 0.2 +
      skillsScore * 0.35 +
      experienceScore * 0.15 +
      educationScore * 0.1 +
      projectScore * 0.1 +
      structureScore * 0.05 +
      achievementScore * 0.05,
  );

  // --- Skill gap ------------------------------------------------------------
  const isCoreTechCategory = (cat: Skill["category"]) =>
    cat !== "Soft Skills" && cat !== "Knowledge" && cat !== "Professional Skills";

  const skillGap: SkillGapItem[] = missingTargets
    .filter(([, target]) => target.skill.category !== "Soft Skills")
    .map(([, target]) => {
      const { skill, source, requirement, occurrences } = target;
      const priority: SkillGapItem["priority"] =
        source === "job-description" && (requirement === "required" || occurrences >= 2)
          ? "High"
          : source === "job-description"
            ? "Medium"
            : "Low";
      const why =
        source === "job-description"
          ? requirement === "required"
            ? `${skill.name} is marked as required in the job description but was not detected in your resume.`
            : `${skill.name} is listed in the job description but was not detected in your resume.`
          : `${skill.name} is common for ${occupation?.name ?? "this role"} profiles (ESCO taxonomy) and wasn't detected in your resume.`;
      return {
        skill: skill.name,
        category: skill.category,
        priority,
        source,
        requirement: requirement === "optional" ? "essential" : requirement,
        why,
        learningPath: learningPathFor(skill.name),
      };
    })
    .sort((a, b) => {
      if (a.source !== b.source) return a.source === "job-description" ? -1 : 1;
      const techDiff = Number(isCoreTechCategory(b.category)) - Number(isCoreTechCategory(a.category));
      if (techDiff !== 0) return techDiff;
      const order = { High: 0, Medium: 1, Low: 2 } as const;
      return order[a.priority] - order[b.priority];
    })
    .slice(0, 12);

  // --- Qualitative ----------------------------------------------------------
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const recommendations: string[] = [];

  if (contactFields === 3) strengths.push("Complete contact information detected (email, phone and a professional profile link).");
  else weaknesses.push("Contact details are incomplete — recruiters may not be able to reach you.");

  if (parsed.sectionsFound.includes("skills")) strengths.push("A dedicated skills section is present and machine-readable.");
  else {
    weaknesses.push("No dedicated skills section was detected.");
    recommendations.push("Add a clearly labelled 'Skills' section grouping your technical stack.");
  }

  if (parsed.sectionsFound.includes("summary")) strengths.push("A professional summary gives reviewers immediate context.");
  else recommendations.push("Add a 3-line professional summary at the top tailored to the target role.");

  if (quantified.length >= 3) strengths.push(`${quantified.length} bullet points include measurable impact.`);
  else {
    weaknesses.push("Very few bullet points contain quantifiable results.");
    recommendations.push("Rewrite achievements to include measurable impact — use [Add measurable impact if available] as a placeholder until you have the number.");
  }

  if (weakStatements.length) {
    weaknesses.push(`${weakStatements.length} statements start with weak phrasing such as "worked on" or "responsible for".`);
    recommendations.push("Start each bullet with a strong action verb (Built, Designed, Reduced, Automated).");
  }

  if (!lengthOk) {
    weaknesses.push(
      parsed.wordCount < 250
        ? `Your resume is quite short (${parsed.wordCount} words) — add more detail on projects and impact.`
        : `Your resume is long (${parsed.wordCount} words) — tighten it toward one to two pages.`,
    );
  } else strengths.push(`Resume length is appropriate (${parsed.wordCount} words).`);

  if (job && missingSkills.length) {
    recommendations.push(
      `Prioritise the high-impact gaps: ${skillGap.filter((g) => g.priority === "High").slice(0, 4).map((g) => g.skill).join(", ") || skillGap.slice(0, 3).map((g) => g.skill).join(", ")}.`,
    );
  }
  if (job && missingKeywords.length) {
    recommendations.push(
      `Naturally weave in relevant terminology you genuinely have experience with: ${missingKeywords.slice(0, 8).join(", ")}. Never keyword-stuff.`,
    );
  }
  if (overused.length) {
    recommendations.push(`Reduce repetition of: ${overused.map((o) => o.word).join(", ")}.`);
  }

  const result: AnalysisResult = {
    jobTitle: job?.title ?? null,
    company: job?.company ?? null,
    hasJobDescription: Boolean(job),
    occupationMatch: occupation
      ? {
          name: occupation.name,
          code: occupation.code,
          titleSimilarity: Math.round(occupation.matchScore * 100),
          essentialSkillsMatched: occupationProfile.essential.filter((skill) =>
            resumeSkillKeys.has(getSkillKey(skill)),
          ).length,
          essentialSkillsTotal: occupationProfile.essential.length,
          taxonomyVersion: ESCO_TAXONOMY_VERSION,
        }
      : null,
    matchedSkills,
    missingSkills,
    extraSkills,
    skillGap,
    keywords: {
      matched: matchedKeywords.slice(0, 30),
      missing: missingKeywords.slice(0, 30),
      overused,
      recommended: missingKeywords.slice(0, 12),
    },
    strengths,
    weaknesses,
    recommendations,
    experienceAnalysis: {
      summary: hasExperience
        ? `${parsed.experience.length} experience ${parsed.experience.length === 1 ? "entry" : "entries"} detected with ${expBullets.length} descriptive bullet points.`
        : "No work experience section detected in the uploaded resume.",
      points: hasExperience
        ? [
            job
              ? `Semantic relevance to the job description: ${Math.round(expRelevance * 100)}%.`
              : "Add a job description to measure relevance to a specific role.",
            `${actionStarts.length} of ${allBullets.length || 0} bullets start with a strong action verb.`,
            `${quantified.length} bullets include a measurable result.`,
          ]
        : ["Add an Experience section with role, company, dates and 3-5 impact bullets each."],
    },
    projectAnalysis: {
      summary: parsed.projects.length
        ? `${parsed.projects.length} projects detected.`
        : "No projects section detected in the uploaded resume.",
      points: parsed.projects.length
        ? parsed.projects.slice(0, 5).map(
            (p) =>
              `${p.name}: ${p.technologies.length ? `technologies detected — ${p.technologies.join(", ")}` : "no specific technologies detected; list the stack you used"}.`,
          )
        : ["Projects are a strong signal for early-career candidates. Add 2-3 with stack and outcome."],
    },
    educationAnalysis: {
      summary: parsed.education.length
        ? `${parsed.education.length} education ${parsed.education.length === 1 ? "entry" : "entries"} detected.`
        : "No education section detected in the uploaded resume.",
      points: parsed.education.length
        ? parsed.education.map(
            (e) =>
              `${e.degree ?? "Degree not detected"} — ${e.institution ?? "Institution not detected"}${e.dates ? ` (${e.dates})` : ""}${e.gpa ? `, ${e.gpa}` : ""}`,
          )
        : ["Add your highest qualification with institution and graduation year."],
    },
    formattingAnalysis: {
      summary: `${presentSections.length} of ${expectedSections.length} expected sections detected.`,
      points: [
        `Sections detected: ${parsed.sectionsFound.length ? parsed.sectionsFound.join(", ") : "none"}.`,
        `Missing sections: ${expectedSections.filter((s) => !presentSections.includes(s)).join(", ") || "none"}.`,
        "Keep a single-column layout, standard headings and no tables or images so parsers read your resume reliably.",
      ],
    },
    weakStatements,
    aiSummary: null,
    aiRecommendations: [],
    aiError: null,
  };

  return {
    scores: {
      ats,
      keyword: keywordScore,
      skills: skillsScore,
      experience: experienceScore,
      education: educationScore,
      project: projectScore,
      structure: structureScore,
      achievement: achievementScore,
    },
    result,
  };
}

function rewriteWeak(original: string): string {
  let text = original.trim().replace(/^[-•*]\s*/, "");
  for (const phrase of WEAK_PHRASES) {
    const re = new RegExp(`^${phrase}\\s+`, "i");
    if (re.test(text)) {
      text = text.replace(re, "");
      break;
    }
  }
  const clean = text.replace(/\.+$/, "");
  const lower = clean.charAt(0).toLowerCase() + clean.slice(1);
  return `Led ${lower}, improving [key metric] by [X%].`;
}
