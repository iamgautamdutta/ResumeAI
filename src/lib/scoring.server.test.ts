import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ParsedResume } from "./analysis-types";
import { analyzeResume } from "./scoring.server";
import {
  extractSkillMentions,
  findOccupation,
  occupationSkillProfile,
} from "./occupation-taxonomy";

const emptyResume: ParsedResume = {
  personal: {
    name: "Morgan Lee",
    email: "morgan@example.com",
    phone: null,
    location: null,
    linkedin: null,
    github: null,
    portfolio: null,
  },
  summary: null,
  education: [],
  experience: [],
  projects: [],
  certifications: [],
  achievements: [],
  skills: [],
  sectionsFound: [],
  wordCount: 300,
};

describe("occupation-aware skills analysis", () => {
  it("normalizes common technical aliases to canonical skills", () => {
    const mentions = extractSkillMentions("Built services with Node.js and Postgres.");
    const names = new Set(mentions.map((mention) => mention.skill.name.toLowerCase()));

    assert.ok(names.has("node.js"));
    assert.ok(names.has("postgresql"));
  });

  it("does not treat the ordinary verb 'go' as the Go programming language", () => {
    const mentions = extractSkillMentions("I go to market with the team each quarter.");

    assert.equal(mentions.some((mention) => mention.skill.name === "Go"), false);
  });

  it("finds an ESCO occupation profile from a specific job title", () => {
    const occupation = findOccupation("Senior Software Developer");

    assert.ok(occupation);
    assert.equal(occupation.name.toLowerCase(), "software developer");
    assert.ok(occupationSkillProfile(occupation).essential.length > 0);
  });

  it("marks skills in a required section and reports them as missing when absent", () => {
    const requiredMentions = extractSkillMentions("Requirements:\nPython\nSQL\nResponsibilities:\nShip reliable software.");
    const sqlMention = requiredMentions.find(
      (mention) => mention.skill.name.toLowerCase() === "sql",
    );
    const analysis = analyzeResume({
      parsed: emptyResume,
      resumeText: "Morgan Lee\nExperience\nBuilt a software product for customers.",
      job: {
        title: "Software Developer",
        company: null,
        description: "Requirements:\nPython\nSQL\nResponsibilities:\nShip reliable software.",
      },
    });

    assert.equal(sqlMention?.required, true);
    assert.ok(analysis.result.missingSkills.some((skill) => skill.name.toLowerCase() === "sql"));
    assert.ok(
      analysis.result.skillGap.some(
        (gap) => gap.skill.toLowerCase() === "sql" && gap.requirement === "required",
      ),
    );
    const expectedAts = Math.round(
      analysis.scores.keyword * 0.2 +
        analysis.scores.skills * 0.35 +
        analysis.scores.experience * 0.15 +
        analysis.scores.education * 0.1 +
        analysis.scores.project * 0.1 +
        analysis.scores.structure * 0.05 +
        analysis.scores.achievement * 0.05,
    );
    assert.equal(analysis.scores.ats, expectedAts);
  });

  it("raises skill coverage when the resume shows an essential skill for the matched occupation", () => {
    const occupation = findOccupation("Software Developer");
    assert.ok(occupation);
    const essential = occupationSkillProfile(occupation).essential.find(
      (skill) => skill.name.length > 3,
    );
    assert.ok(essential);
    const job = {
      title: "Software Developer",
      company: null,
      description: "Build software products, maintain code quality, and collaborate with engineers.",
    };
    const withoutEvidence = analyzeResume({
      parsed: emptyResume,
      resumeText: "Morgan Lee\nExperience\nWorked on several projects with a team.",
      job,
    });
    const withEvidence = analyzeResume({
      parsed: emptyResume,
      resumeText: `Morgan Lee\nSkills\n${essential.name}\nExperience\nBuilt software products.`,
      job,
    });

    assert.ok(withEvidence.scores.skills > withoutEvidence.scores.skills);
    assert.ok(withEvidence.result.occupationMatch);
  });

  it("leaves occupation context empty when a title is too vague", () => {
    assert.equal(findOccupation("Something"), null);
  });
});