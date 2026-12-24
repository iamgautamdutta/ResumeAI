import JSZip from "jszip";
import { extractText, getDocumentProxy } from "unpdf";

import type {
  ParsedCertification,
  ParsedEducation,
  ParsedExperience,
  ParsedProject,
  ParsedResume,
} from "./analysis-types";
import { extractSkills } from "./skills-taxonomy";

export class ParseError extends Error {}

/** Extract raw text from a PDF or DOCX buffer. */
export async function extractDocumentText(
  buffer: ArrayBuffer,
  fileType: string,
): Promise<string> {
  try {
    if (fileType.includes("pdf")) {
      const pdf = await getDocumentProxy(new Uint8Array(buffer));
      const { text } = await extractText(pdf, { mergePages: true });
      return cleanText(Array.isArray(text) ? text.join("\n") : String(text));
    }
    if (fileType.includes("docx") || fileType.includes("word") || fileType.includes("officedocument")) {
      const zip = await JSZip.loadAsync(buffer);
      const doc = zip.file("word/document.xml");
      if (!doc) throw new ParseError("Missing document body");
      const xml = await doc.async("string");
      const withBreaks = xml
        .replace(/<\/w:p>/g, "\n")
        .replace(/<w:tab[^>]*\/>/g, "  ")
        .replace(/<w:br[^>]*\/>/g, "\n");
      const text = withBreaks
        .replace(/<[^>]+>/g, "")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");
      return cleanText(text);
    }
    throw new ParseError("Unsupported file type");
  } catch (error) {
    if (error instanceof ParseError) throw error;
    throw new ParseError("We couldn't read this document. Please upload another file.");
  }
}

export function cleanText(raw: string): string {
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .split("\n")
    .map((line) => line.trim())
    .join("\n")
    .trim();
}

const SECTION_PATTERNS: Record<string, RegExp> = {
  summary: /^(professional\s+)?(summary|profile|objective|about\s*me)\b/i,
  experience: /^(work\s+|professional\s+|employment\s+)?(experience|history)\b/i,
  education: /^education(al background)?\b/i,
  skills: /^(technical\s+)?skills?( &.*)?\b/i,
  projects: /^(academic\s+|personal\s+)?projects?\b/i,
  certifications: /^(certifications?|licenses?|courses)\b/i,
  achievements: /^(achievements?|awards?|honou?rs|publications?|competitions?)\b/i,
};

function splitSections(text: string): Record<string, string[]> {
  const lines = text.split("\n");
  const out: Record<string, string[]> = { header: [] };
  let current = "header";
  for (const line of lines) {
    const candidate = line.replace(/[:•\-–—]+$/g, "").trim();
    const isHeadingLike = candidate.length > 0 && candidate.length <= 45;
    let matched: string | null = null;
    if (isHeadingLike) {
      for (const [key, re] of Object.entries(SECTION_PATTERNS)) {
        if (re.test(candidate)) {
          matched = key;
          break;
        }
      }
    }
    if (matched) {
      current = matched;
      out[current] ??= [];
      continue;
    }
    const bucket = (out[current] ??= []);
    bucket.push(line);
  }
  return out;
}

const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
const PHONE_RE = /(\+?\d{1,3}[\s-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/;
const LINKEDIN_RE = /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/[^\s,)]+/i;
const GITHUB_RE = /(?:https?:\/\/)?(?:www\.)?github\.com\/[^\s,)]+/i;
const URL_RE = /(?:https?:\/\/)[^\s,)]+/i;
const LOCATION_RE =
  /\b([A-Z][a-zA-Z.-]+(?:\s[A-Z][a-zA-Z.-]+)*),\s*([A-Z]{2}|[A-Z][a-zA-Z]+)\b/;

const BULLET_RE = /^[\u2022\u25cf\u25aa*\-–—]\s*/;
const DATE_RANGE_RE =
  /((jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*\d{4}|\d{1,2}\/\d{4}|\d{4})\s*(-|–|—|to)\s*((jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*\d{4}|\d{1,2}\/\d{4}|\d{4}|present|current)/i;

function firstMatch(text: string, re: RegExp): string | null {
  const m = text.match(re);
  return m ? m[0].trim() : null;
}

function guessName(headerLines: string[], email: string | null): string | null {
  for (const line of headerLines.slice(0, 6)) {
    const t = line.trim();
    if (!t || t.length > 45) continue;
    if (EMAIL_RE.test(t) || PHONE_RE.test(t) || /https?:|@|\d{4}/.test(t)) continue;
    const words = t.split(/\s+/);
    if (words.length >= 2 && words.length <= 5 && /^[A-Za-z][A-Za-z.'-]*$/.test(words[0] ?? "")) {
      return t.replace(/\s{2,}/g, " ");
    }
  }
  if (email) {
    const local = (email.split("@")[0] ?? "").replace(/[._-]+/g, " ");
    if (/^[a-z ]+$/i.test(local) && local.includes(" ")) {
      return local.replace(/\b\w/g, (c) => c.toUpperCase());
    }
  }
  return null;
}

function parseExperience(lines: string[]): ParsedExperience[] {
  const entries: ParsedExperience[] = [];
  let current: ParsedExperience | null = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const isBullet = BULLET_RE.test(line);
    if (isBullet && current) {
      current.bullets.push(line.replace(BULLET_RE, "").trim());
      continue;
    }
    const dates = firstMatch(line, DATE_RANGE_RE);
    const looksLikeHeading = !isBullet && line.length <= 120 && (dates !== null || /[|@,]|\u2013/.test(line));
    if (looksLikeHeading) {
      if (current) entries.push(current);
      const withoutDates = dates ? line.replace(dates, "").trim() : line;
      const parts = withoutDates
        .split(/\s*(?:\||\u2013|–|—|,| at | @ )\s*/i)
        .map((p) => p.trim())
        .filter(Boolean);
      current = {
        role: parts[0] ?? null,
        company: parts[1] ?? null,
        dates,
        bullets: [],
      };
      continue;
    }
    if (current) current.bullets.push(line);
  }
  if (current) entries.push(current);
  return entries.filter((e) => e.role || e.bullets.length).slice(0, 12);
}

function parseEducation(lines: string[]): ParsedEducation[] {
  const entries: ParsedEducation[] = [];
  const degreeRe =
    /(b\.?\s?tech|b\.?\s?e\b|b\.?\s?sc|bachelor|m\.?\s?tech|m\.?\s?sc|master|mba|ph\.?d|diploma|associate|high school)/i;
  let pending: ParsedEducation | null = null;
  for (const raw of lines) {
    const line = raw.replace(BULLET_RE, "").trim();
    if (!line) continue;
    const gpa = firstMatch(line, /(gpa|cgpa|percentage)\s*[:\-]?\s*[\d.]+\s*(\/\s*[\d.]+)?/i);
    const dates = firstMatch(line, DATE_RANGE_RE) ?? firstMatch(line, /\b(19|20)\d{2}\b/);
    if (degreeRe.test(line)) {
      if (pending) entries.push(pending);
      const institution = firstMatch(line, /(university|college|institute|school|academy)[^,|]*/i);
      pending = {
        degree: (line.split(/[,|]/)[0] ?? line).trim(),
        institution: institution ? institution.trim() : null,
        dates,
        gpa,
      };
      continue;
    }
    if (pending) {
      if (!pending.institution && /(university|college|institute|school)/i.test(line)) {
        pending.institution = (line.split(/[,|]/)[0] ?? line).trim();
      }
      if (!pending.gpa && gpa) pending.gpa = gpa;
      if (!pending.dates && dates) pending.dates = dates;
    }
  }
  if (pending) entries.push(pending);
  return entries.slice(0, 8);
}

function parseProjects(lines: string[]): ParsedProject[] {
  const projects: ParsedProject[] = [];
  let current: ParsedProject | null = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const isBullet = BULLET_RE.test(line);
    const body = line.replace(BULLET_RE, "").trim();
    const isHeading = !isBullet && body.length <= 90 && !/\.$/.test(body);
    if (isHeading) {
      if (current) projects.push(current);
      const [namePart, ...rest] = body.split(/\s*(?:\||–|—|:|-)\s*/);
      current = {
        name: (namePart ?? body).trim() || null,
        description: rest.join(" - ").trim() || null,
        technologies: extractSkills(body).map((s) => s.name),
      };
      continue;
    }
    if (current) {
      current.description = [current.description, body].filter(Boolean).join(" ");
      const techs = extractSkills(body).map((s) => s.name);
      current.technologies = Array.from(new Set([...current.technologies, ...techs]));
    }
  }
  if (current) projects.push(current);
  return projects.filter((p) => p.name).slice(0, 12);
}

function parseCertifications(lines: string[]): ParsedCertification[] {
  return lines
    .map((l) => l.replace(BULLET_RE, "").trim())
    .filter((l) => l.length > 3)
    .slice(0, 12)
    .map((l) => {
      const date = firstMatch(l, /\b(19|20)\d{2}\b/);
      const parts = l.split(/\s*(?:\||–|—|,|-)\s*/).filter(Boolean);
      return {
        name: parts[0]?.trim() ?? l,
        organization: parts[1]?.replace(/\b(19|20)\d{2}\b/, "").trim() || null,
        date,
      };
    });
}

export function parseResume(text: string): ParsedResume {
  const sections = splitSections(text);
  const header = (sections['header'] ?? []).join("\n");
  const top = `${header}\n${(sections['summary'] ?? []).join("\n")}`;

  const email = firstMatch(text, EMAIL_RE);
  const linkedin = firstMatch(text, LINKEDIN_RE);
  const github = firstMatch(text, GITHUB_RE);
  const allUrls = text.match(new RegExp(URL_RE, "gi")) ?? [];
  const portfolio =
    allUrls.find((u) => !/linkedin|github/i.test(u))?.trim() ?? null;

  const sectionsFound = Object.keys(sections).filter(
    (k) => k !== "header" && (sections[k]?.join("").trim().length ?? 0) > 0,
  );

  const skills = extractSkills(text);

  return {
    personal: {
      name: guessName(sections['header'] ?? [], email),
      email,
      phone: firstMatch(text, PHONE_RE),
      location: firstMatch(top, LOCATION_RE),
      linkedin,
      github,
      portfolio,
    },
    summary: (sections['summary'] ?? []).join(" ").trim() || null,
    education: parseEducation(sections['education'] ?? []),
    experience: parseExperience(sections['experience'] ?? []),
    projects: parseProjects(sections['projects'] ?? []),
    certifications: parseCertifications(sections['certifications'] ?? []),
    achievements: (sections['achievements'] ?? [])
      .map((l) => l.replace(BULLET_RE, "").trim())
      .filter((l) => l.length > 3)
      .slice(0, 15),
    skills,
    sectionsFound,
    wordCount: text.split(/\s+/).filter(Boolean).length,
  };
}
