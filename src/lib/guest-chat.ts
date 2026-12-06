import type { GuestAnalysisRecord, GuestResumeRecord } from "./guest-types";

export function makeGuestResumeContext(
  resume: GuestResumeRecord | null,
  analysis: GuestAnalysisRecord | null,
): string {
  if (!resume) return "";

  const skills = resume.parsed.skills.slice(0, 25).map((skill) => skill.name);
  const experience = resume.parsed.experience
    .slice(0, 3)
    .map((item) => `${item.role ?? "Role not detected"}: ${item.bullets.slice(0, 2).join("; ")}`);
  const projects = resume.parsed.projects
    .slice(0, 3)
    .map((project) => `${project.name ?? "Project"}: ${project.description ?? ""}`);
  const gaps = analysis?.result.skillGap.slice(0, 8).map((gap) => gap.skill) ?? [];
  const suggestions = analysis?.result.recommendations.slice(0, 4) ?? [];

  return [
    skills.length ? `Skills: ${skills.join(", ")}` : "Skills: none detected",
    experience.length ? `Experience: ${experience.join(" | ")}` : "Experience: none detected",
    projects.length ? `Projects: ${projects.join(" | ")}` : "Projects: none detected",
    gaps.length ? `Missing role skills: ${gaps.join(", ")}` : "Missing role skills: none identified",
    suggestions.length ? `Improvement ideas: ${suggestions.join(" | ")}` : "",
  ]
    .filter(Boolean)
    .join("\n")
    .slice(0, 8_000);
}

export function fallbackCareerReply(message: string, resumeContext: string): string {
  const question = message.toLowerCase();
  const missingSkills = resumeContext.match(/Missing role skills: ([^\n]+)/)?.[1];
  const improvements = resumeContext.match(/Improvement ideas: ([^\n]+)/)?.[1];

  if (/interview|question|practice/.test(question)) {
    return [
      "Here are practical prompts to prepare for:",
      "- Describe a project you owned, the problem it solved, and the result.",
      "- Explain a difficult decision you made and what you learned.",
      "- Give an example of how you worked through a technical or team challenge.",
      resumeContext ? "Use examples from your own projects and experience; avoid adding results that are not in your resume." : "Analyze a resume first for more tailored practice.",
    ].join("\n\n");
  }

  if (/skill|gap|missing|learn/.test(question)) {
    return missingSkills && missingSkills !== "none identified"
      ? `Your latest analysis flagged these role skills: ${missingSkills}. Prioritize the ones explicitly required by the job, and add them to your resume only when you have real evidence for them.`
      : "Compare the job description with your experience, then prioritize skills that are both required and supported by work you have actually done. Your latest analysis did not identify a missing role skill.";
  }

  if (/rewrite|summary|bullet|improve|resume/.test(question)) {
    return improvements
      ? `Start with these improvements from your latest analysis:\n\n${improvements.split(" | ").map((item) => `- ${item}`).join("\n")}\n\nKeep every statement accurate; add numbers only when you can verify them.`
      : "Use a clear action verb, explain the scope of the work, and state a measurable outcome when you can verify one. Keep each bullet focused on one contribution.";
  }

  return resumeContext
    ? "I can still help with practical guidance: tailor your summary to the role, place the most relevant experience early, and make each achievement specific and verifiable. Ask about interview practice, skill gaps, or a particular resume section."
    : "I can help with interview preparation, skill planning, and resume writing. Analyze a resume first for guidance based on its experience and skills.";
}