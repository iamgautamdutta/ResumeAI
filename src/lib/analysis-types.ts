export type SkillCategory =
  | "Programming"
  | "Frontend"
  | "Backend"
  | "Database"
  | "Cloud"
  | "AI/ML"
  | "Data Science"
  | "DevOps"
  | "Tools"
  | "Soft Skills"
  | "Knowledge"
  | "Professional Skills";

export interface Skill {
  name: string;
  category: SkillCategory;
  taxonomyUri?: string;
}

export interface ParsedPersonal {
  name: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  linkedin: string | null;
  github: string | null;
  portfolio: string | null;
}

export interface ParsedEducation {
  degree: string | null;
  institution: string | null;
  dates: string | null;
  gpa: string | null;
}

export interface ParsedExperience {
  role: string | null;
  company: string | null;
  dates: string | null;
  bullets: string[];
}

export interface ParsedProject {
  name: string | null;
  description: string | null;
  technologies: string[];
}

export interface ParsedCertification {
  name: string;
  organization: string | null;
  date: string | null;
}

export interface ParsedResume {
  personal: ParsedPersonal;
  summary: string | null;
  education: ParsedEducation[];
  experience: ParsedExperience[];
  projects: ParsedProject[];
  certifications: ParsedCertification[];
  achievements: string[];
  skills: Skill[];
  sectionsFound: string[];
  wordCount: number;
}

export interface SkillGapItem {
  skill: string;
  category: SkillCategory;
  priority: "High" | "Medium" | "Low";
  source: "job-description" | "occupation-profile";
  requirement: "required" | "mentioned" | "essential";
  why: string;
  learningPath: string[];
}

export interface WeakStatement {
  original: string;
  suggestion: string;
}

export interface AnalysisResult {
  jobTitle: string | null;
  company: string | null;
  hasJobDescription: boolean;
  occupationMatch?: {
    name: string;
    code: string;
    titleSimilarity: number;
    essentialSkillsMatched: number;
    essentialSkillsTotal: number;
    taxonomyVersion: string;
  } | null;
  matchedSkills: Skill[];
  missingSkills: Skill[];
  extraSkills: Skill[];
  skillGap: SkillGapItem[];
  keywords: {
    matched: string[];
    missing: string[];
    overused: { word: string; count: number }[];
    recommended: string[];
  };
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  experienceAnalysis: { summary: string; points: string[] };
  projectAnalysis: { summary: string; points: string[] };
  educationAnalysis: { summary: string; points: string[] };
  formattingAnalysis: { summary: string; points: string[] };
  weakStatements: WeakStatement[];
  aiSummary: string | null;
  aiRecommendations: string[];
  aiError: string | null;
}

export interface Scores {
  ats: number;
  keyword: number;
  skills: number;
  experience: number;
  education: number;
  project: number;
  structure: number;
  achievement: number;
}

export function scoreBand(score: number) {
  if (score >= 80) return { label: "Excellent", tone: "excellent" as const };
  if (score >= 60) return { label: "Good", tone: "good" as const };
  if (score >= 40) return { label: "Needs Improvement", tone: "warn" as const };
  return { label: "Poor Match", tone: "poor" as const };
}
