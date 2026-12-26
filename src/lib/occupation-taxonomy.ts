import { ESCO_OCCUPATIONS, ESCO_SKILLS } from "@/data/esco-taxonomy";

import type { Skill, SkillCategory } from "./analysis-types";
import { extractSkills, SKILL_DICTIONARY } from "./skills-taxonomy";

const MAX_ALIAS_WORDS = 12;
const AMBIGUOUS_LEGACY_SKILLS = new Set(["c", "r", "go"]);
const FINANCIAL_CONTEXT_SIGNAL = /\b(stocks?|bonds?|equit(?:y|ies)|trading|portfolio|brokerage?|finra|mutual funds?|derivatives?|wealth management|asset management|capital markets?|investment bank)\b/i;
const FINANCIAL_ONLY_TERMS = new Set(["securities", "security markets", "capital markets", "equity", "equities"]);
const NOISE_OCCUPATION_PHRASES = new Set([
  "think creatively",
  "adapt to change",
  "work in teams",
  "work independently",
  "show initiative",
  "meet deadlines",
  "manage time",
  "manage stress",
  "pay attention to detail",
  "listen actively",
  "use body language",
  "act reliably",
  "think analytically",
  "solve problems",
  "design principles",
  "provide technical documentation",
  "use precise language",
  "communicate clearly",
  "apply numeracy",
]);
const SENIORITY_WORDS = new Set([
  "associate",
  "entry",
  "graduate",
  "junior",
  "lead",
  "mid",
  "principal",
  "senior",
  "staff",
]);
const REQUIRED_SIGNAL = /\b(required|must[- ]have|must|required qualifications?|minimum qualifications?|essential)\b/i;
const REQUIRED_HEADING = /^\s*(?:requirements?|required(?:\s+(?:skills?|qualifications?))?|must[- ]have|minimum qualifications?)\s*[:\-]?\s*$/i;
const NON_REQUIRED_HEADING = /^\s*(?:responsibilities|what you(?:'|’)ll do|preferred qualifications?|nice to have|about the role|benefits)\s*[:\-]?\s*$/i;

export interface SkillMention {
  key: string;
  skill: Skill;
  occurrences: number;
  required: boolean;
}

export interface OccupationMatch {
  uri: string;
  name: string;
  code: string;
  matchScore: number;
}

export interface OccupationSkillProfile {
  essential: Skill[];
  optional: Skill[];
}

interface TaxonomyIndex {
  aliases: Map<string, number[]>;
  occupationByUri: Map<string, (typeof ESCO_OCCUPATIONS)[number]>;
  maxAliasWords: number;
}

let cachedIndex: TaxonomyIndex | undefined;

function normalizePhrase(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/c\s*\+\s*\+/g, "cplusplus")
    .replace(/c\s*#/g, "csharp")
    .replace(/f\s*#/g, "fsharp")
    .replace(/c\s+plus\s+plus/g, "cplusplus")
    .replace(/c\s+sharp/g, "csharp")
    .replace(/\.net\b/g, " dotnet ")
    .replace(/\bnode\s*\.\s*js\b|\bnode\s+js\b/g, "nodejs")
    .replace(/\bnext\s*\.\s*js\b/g, "nextjs")
    .replace(/\breact\s*\.\s*js\b/g, "reactjs")
    .replace(/\bci\s*\/\s*cd\b/g, "cicd")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function getTaxonomyIndex(): TaxonomyIndex {
  if (cachedIndex) return cachedIndex;

  const aliases = new Map<string, number[]>();
  let maxAliasWords = 1;

  ESCO_SKILLS.forEach((skill, index) => {
    for (const surface of [skill.name, ...skill.aliases]) {
      const normalized = normalizePhrase(surface);
      const words = normalized ? normalized.split(" ") : [];
      if (!normalized || words.length > MAX_ALIAS_WORDS) continue;
      if (words.length === 1 && (words[0]?.length ?? 0) <= 2) continue;
      maxAliasWords = Math.max(maxAliasWords, words.length);
      const ids = aliases.get(normalized) ?? [];
      if (!ids.includes(index)) ids.push(index);
      aliases.set(normalized, ids);
    }
  });

  const occupationByUri = new Map(
    ESCO_OCCUPATIONS.map((occupation) => [occupation.uri, occupation] as const),
  );
  cachedIndex = { aliases, occupationByUri, maxAliasWords };
  return cachedIndex;
}

function formattedLabel(label: string): string {
  if (!label) return label;
  return label.charAt(0).toLocaleUpperCase("en") + label.slice(1);
}

function categoryForSkill(index: number, name: string): SkillCategory {
  const normalizedName = normalizePhrase(name);
  const legacy = SKILL_DICTIONARY.find(
    (entry) => normalizePhrase(entry.name) === normalizedName,
  );
  if (legacy) return legacy.category;

  const entry = ESCO_SKILLS[index];
  if (entry?.type === "knowledge") return "Knowledge";
  if (entry?.reuseLevel === "transversal") return "Soft Skills";
  return "Professional Skills";
}

function taxonomySkill(index: number): Skill | undefined {
  const entry = ESCO_SKILLS[index];
  if (!entry) return undefined;
  const name = formattedLabel(entry.name);
  return {
    name,
    category: categoryForSkill(index, name),
    taxonomyUri: entry.uri,
  };
}

function skillKey(skill: Skill): string {
  return skill.taxonomyUri ?? `legacy:${normalizePhrase(skill.name)}`;
}

function scanTaxonomyMentions(text: string): Map<number, SkillMention> {
  const index = getTaxonomyIndex();
  const mentions = new Map<number, SkillMention>();
  let inRequiredSection = false;

  const scanSegment = (segment: string, isRequired: boolean) => {
    const tokens = normalizePhrase(segment).split(" ").filter(Boolean);
    const matchedAt = new Set<string>();
    for (let start = 0; start < tokens.length; start += 1) {
      const phraseParts: string[] = [];
      for (
        let offset = 0;
        offset < index.maxAliasWords && start + offset < tokens.length;
        offset += 1
      ) {
        const token = tokens[start + offset];
        if (!token) continue;
        phraseParts.push(token);
        const phrase = phraseParts.join(" ");
        const ids = index.aliases.get(phrase);
        if (!ids) continue;

        for (const skillIndex of ids) {
          const matchId = `${skillIndex}:${start}:${offset}`;
          if (matchedAt.has(matchId)) continue;
          matchedAt.add(matchId);
          const skill = taxonomySkill(skillIndex);
          if (!skill) continue;
          const normName = normalizePhrase(skill.name);
          if (NOISE_OCCUPATION_PHRASES.has(normName)) continue;
          if (FINANCIAL_ONLY_TERMS.has(normName) && !FINANCIAL_CONTEXT_SIGNAL.test(text)) continue;
          const current = mentions.get(skillIndex);
          mentions.set(skillIndex, {
            key: skillKey(skill),
            skill,
            occurrences: (current?.occurrences ?? 0) + 1,
            required: Boolean(current?.required || isRequired),
          });
        }
      }
    }
  };

  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) {
      inRequiredSection = false;
      continue;
    }
    if (REQUIRED_HEADING.test(trimmed)) {
      inRequiredSection = true;
      continue;
    }
    if (NON_REQUIRED_HEADING.test(trimmed)) {
      inRequiredSection = false;
      continue;
    }
    for (const segment of trimmed.split(/[.!?;]+/)) {
      if (segment.trim()) {
        scanSegment(segment, inRequiredSection || REQUIRED_SIGNAL.test(segment));
      }
    }
  }
  return mentions;
}

function legacySkillIndex(skill: Skill): number | undefined {
  const ids = getTaxonomyIndex().aliases.get(normalizePhrase(skill.name)) ?? [];
  if (ids.length === 1) return ids[0];
  const exact = ids.filter((id) => {
    const entry = ESCO_SKILLS[id];
    return entry ? normalizePhrase(entry.name) === normalizePhrase(skill.name) : false;
  });
  return exact.length === 1 ? exact[0] : undefined;
}

function isRequiredLegacyMention(text: string, skillName: string): boolean {
  const normalizedSkill = ` ${normalizePhrase(skillName)} `;
  if (normalizedSkill.trim().length === 0) return false;

  let inRequiredSection = false;
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) {
      inRequiredSection = false;
      continue;
    }
    if (REQUIRED_HEADING.test(trimmed)) {
      inRequiredSection = true;
      continue;
    }
    if (NON_REQUIRED_HEADING.test(trimmed)) {
      inRequiredSection = false;
      continue;
    }
    for (const segment of trimmed.split(/[.!?;]+/)) {
      const normalizedSegment = ` ${normalizePhrase(segment)} `;
      if (
        normalizedSegment.includes(normalizedSkill) &&
        (inRequiredSection || REQUIRED_SIGNAL.test(segment))
      ) {
        return true;
      }
    }
  }
  return false;
}

/** Extract ESCO concepts and the project's precise legacy technical aliases. */
export function extractSkillMentions(text: string): SkillMention[] {
  const mentions = scanTaxonomyMentions(text);
  const byKey = new Map<string, SkillMention>();

  for (const mention of mentions.values()) byKey.set(mention.key, mention);

  for (const skill of extractSkills(text)) {
    if (AMBIGUOUS_LEGACY_SKILLS.has(skill.name.toLowerCase())) continue;
    const taxonomyIndex = legacySkillIndex(skill);
    const taxonomyEntry = taxonomyIndex === undefined ? undefined : ESCO_SKILLS[taxonomyIndex];
    const resolvedSkill = taxonomyEntry
      ? { ...skill, taxonomyUri: taxonomyEntry.uri }
      : skill;
    const key = skillKey(resolvedSkill);
    const current = byKey.get(key);
    byKey.set(key, {
      key,
      skill: resolvedSkill,
      occurrences: current?.occurrences ?? 1,
      required: current?.required ?? isRequiredLegacyMention(text, skill.name),
    });
  }

  return [...byKey.values()];
}

function titleTokens(value: string): string[] {
  return normalizePhrase(value)
    .split(" ")
    .filter((word) => word && !SENIORITY_WORDS.has(word));
}

function titleSimilarity(query: string[], candidate: string[]): number {
  if (!query.length || !candidate.length) return 0;
  if (query.join(" ") === candidate.join(" ")) return 1;
  if (query.length === 1 || candidate.length === 1) return 0;
  const candidateSet = new Set(candidate);
  const overlap = query.filter((word) => candidateSet.has(word)).length;
  if (!overlap) return 0;
  return (2 * overlap) / (query.length + candidate.length);
}

/** Find a conservative ESCO occupation match from a job title. */
export function findOccupation(title: string): OccupationMatch | null {
  const query = titleTokens(title);
  if (!query.length) return null;

  let best: { occupation: (typeof ESCO_OCCUPATIONS)[number]; score: number; specificity: number } | null = null;
  for (const occupation of ESCO_OCCUPATIONS) {
    let score = 0;
    let specificity = 0;
    for (const surface of [occupation.name, ...occupation.aliases]) {
      const candidate = titleTokens(surface);
      const candidateScore = titleSimilarity(query, candidate);
      if (
        candidateScore > score ||
        (candidateScore === score && candidate.length > specificity)
      ) {
        score = candidateScore;
        specificity = candidate.length;
      }
    }
    if (
      !best ||
      score > best.score ||
      (score === best.score && specificity > best.specificity)
    ) {
      best = { occupation, score, specificity };
    }
  }

  if (!best || best.score < 0.58) return null;
  return {
    uri: best.occupation.uri,
    name: formattedLabel(best.occupation.name),
    code: best.occupation.code,
    matchScore: best.score,
  };
}

/** Return the role's essential and optional ESCO skills by canonical identifier. */
export function occupationSkillProfile(
  occupation: OccupationMatch | null,
): OccupationSkillProfile {
  if (!occupation) return { essential: [], optional: [] };
  const row = getTaxonomyIndex().occupationByUri.get(occupation.uri);
  if (!row) return { essential: [], optional: [] };
  return {
    essential: row.essential.flatMap((id) => {
      const skill = taxonomySkill(id);
      if (!skill) return [];
      const normName = normalizePhrase(skill.name);
      if (NOISE_OCCUPATION_PHRASES.has(normName)) return [];
      if (skill.category === "Soft Skills") return [];
      return [skill];
    }),
    optional: row.optional.flatMap((id) => {
      const skill = taxonomySkill(id);
      if (!skill) return [];
      if (NOISE_OCCUPATION_PHRASES.has(normalizePhrase(skill.name))) return [];
      return [skill];
    }),
  };
}

export function getSkillKey(skill: Skill): string {
  if (skill.taxonomyUri) return skill.taxonomyUri;
  const ids = getTaxonomyIndex().aliases.get(normalizePhrase(skill.name)) ?? [];
  const exact = ids.filter((id) => {
    const entry = ESCO_SKILLS[id];
    return entry ? normalizePhrase(entry.name) === normalizePhrase(skill.name) : false;
  });
  const resolved = exact.length === 1 ? exact[0] : ids.length === 1 ? ids[0] : undefined;
  const entry = resolved === undefined ? undefined : ESCO_SKILLS[resolved];
  if (entry) return entry.uri;
  return `legacy:${normalizePhrase(skill.name)}`;
}