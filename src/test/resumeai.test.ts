import { describe, expect, it } from "vitest";

import { fallbackCareerReply, makeGuestResumeContext } from "../lib/guest-chat";
import { deleteGuestAnalysis, emptyGuestWorkspace, parseGuestWorkspaceJson } from "../lib/guest-store";
import { buildOutreachDraft, compareAnalyses, computeResumeHealthStats } from "../lib/resume-insights";
import { cleanText, extractDocumentText } from "../lib/resume-parser";
import type { GuestAnalysisRecord, GuestResumeRecord } from "../lib/guest-types";

describe("resume-parser helpers", () => {
  it("normalizes line endings, NBSP, and excessive blank lines", () => {
    const cleaned = cleanText("  React\u00a0Engineer  \r\n\r\n\r\n  Built   APIs\tfast  ");
    expect(cleaned).toBe("React Engineer\n\nBuilt APIs fast");
  });

  it("rejects unsupported file types cleanly", async () => {
    await expect(extractDocumentText(new ArrayBuffer(8), "image/png")).rejects.toThrow(
      "Unsupported file type",
    );
  });
});

describe("guest workspace JSON import validation", () => {
  it("accepts a valid v1 workspace snapshot", () => {
    const ws = {
      ...emptyGuestWorkspace(),
      messages: [
        {
          id: "m1",
          role: "user" as const,
          content: "How do I improve my summary?",
          createdAt: "2026-12-27T00:00:00.000Z",
          aiAvailable: false,
        },
      ],
    };
    const parsed = parseGuestWorkspaceJson(JSON.stringify(ws));
    expect(parsed).not.toBeNull();
    expect(parsed?.messages).toHaveLength(1);
    expect(parsed?.messages[0]?.content).toContain("summary");
  });

  it("rejects invalid JSON or wrong schema version", () => {
    expect(parseGuestWorkspaceJson("{broken")).toBeNull();
    expect(parseGuestWorkspaceJson(JSON.stringify({ version: 2, resumes: [], analyses: [], messages: [] }))).toBeNull();
    expect(parseGuestWorkspaceJson(JSON.stringify({ version: 1, resumes: "bad" }))).toBeNull();
  });
});

describe("guest chat context & replies", () => {
  const sampleResume: GuestResumeRecord = {
    id: "r1",
    filename: "gautam-cv.pdf",
    createdAt: "2026-12-27T00:00:00.000Z",
    text: "Sample resume text",
    parsed: {
      personal: {
        name: "Test User",
        email: "secret@example.com",
        phone: "9876543210",
        location: "Bengaluru, IN",
        linkedin: null,
        github: null,
        portfolio: null,
      },
      summary: null,
      education: [],
      experience: [{ role: "Frontend Engineer", company: "Acme", dates: "2024 - Present", bullets: ["Cut load time by 40%"] }],
      projects: [],
      certifications: [],
      achievements: [],
      skills: [{ name: "TypeScript", category: "Programming" }],
      sectionsFound: ["experience", "skills"],
      wordCount: 50,
    },
  };

  const sampleAnalysis: GuestAnalysisRecord = {
    id: "a1",
    resumeId: "r1",
    filename: "gautam-cv.pdf",
    createdAt: "2026-12-27T00:00:00.000Z",
    jobTitle: "Senior Engineer",
    company: null,
    scores: {
      ats: 78,
      keyword: 75,
      skills: 72,
      experience: 80,
      education: 82,
      project: 76,
      structure: 84,
      achievement: 74,
    },
    result: {
      jobTitle: "Senior Engineer",
      company: null,
      hasJobDescription: true,
      matchedSkills: [{ name: "TypeScript", category: "Programming" }],
      missingSkills: [{ name: "PostgreSQL", category: "Database" }],
      extraSkills: [],
      skillGap: [
        {
          skill: "PostgreSQL",
          category: "Database",
          priority: "High",
          source: "job-description",
          requirement: "required",
          why: "Mentioned in JD",
          learningPath: ["Build a small schema migration project"],
        },
      ],
      keywords: { matched: ["typescript"], missing: ["postgresql"], overused: [], recommended: [] },
      strengths: [],
      weaknesses: [],
      recommendations: ["Quantify API latency improvements"],
      experienceAnalysis: { summary: "", points: [] },
      projectAnalysis: { summary: "", points: [] },
      educationAnalysis: { summary: "", points: [] },
      formattingAnalysis: { summary: "", points: [] },
      weakStatements: [],
      aiSummary: null,
      aiRecommendations: [],
      aiError: null,
    },
    aiAvailable: false,
  };

  it("strips contact details from chat context while keeping skills and gaps", () => {
    const context = makeGuestResumeContext(sampleResume, sampleAnalysis);
    expect(context).toContain("TypeScript");
    expect(context).toContain("PostgreSQL");
    expect(context).not.toContain("secret@example.com");
    expect(context).not.toContain("9876543210");
  });

  it("prioritizes flagged skill gaps when asked about skills", () => {
    const context = makeGuestResumeContext(sampleResume, sampleAnalysis);
    const reply = fallbackCareerReply("Which skill gaps should I prioritize?", context);
    expect(reply).toContain("PostgreSQL");
  });

  it("computes resume health stats, compares analyses, deletes single reports, and drafts outreach", () => {
    const stats = computeResumeHealthStats(sampleResume.text, sampleResume.parsed);
    expect(stats.bulletCount).toBe(1);
    expect(stats.actionVerbPct).toBe(100);
    expect(stats.quantifiedPct).toBe(100);

    const newer: GuestAnalysisRecord = {
      ...sampleAnalysis,
      id: "a2",
      createdAt: "2026-12-28T00:00:00.000Z",
      scores: { ...sampleAnalysis.scores, ats: 86, skills: 84 },
      result: {
        ...sampleAnalysis.result,
        matchedSkills: [
          { name: "TypeScript", category: "Programming" },
          { name: "PostgreSQL", category: "Database" },
        ],
      },
    };
    const diff = compareAnalyses(sampleAnalysis, newer);
    expect(diff.atsDelta).toBe(8);
    expect(diff.gainedSkills).toContain("PostgreSQL");

    const draft = buildOutreachDraft(sampleAnalysis, sampleResume);
    expect(draft).toContain("Senior Engineer");
    expect(draft).toContain("TypeScript");

    const ws = { ...emptyGuestWorkspace(), resumes: [sampleResume], analyses: [sampleAnalysis, newer] };
    const afterDelete = deleteGuestAnalysis(ws, "a1");
    expect(afterDelete.analyses).toHaveLength(1);
    expect(afterDelete.resumes).toHaveLength(1);
  });
});
