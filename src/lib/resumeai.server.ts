import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import type { AnalysisResult, ParsedResume } from "./analysis-types";
import { recordAudit } from "./audit.server";
import {
  AIUnavailableError,
  ASSISTANT_SYSTEM_PROMPT,
  SAFETY_RULES,
  chatCompletion,
  isAIConfigured,
} from "./llm.server";
import { ParseError, extractDocumentText, parseResume } from "./resume-parser.server";
import { analyzeResume } from "./scoring.server";
import { toTrustedChatHistory } from "./chat-history";

type Client = SupabaseClient<Database>;

export interface ParseInput {
  resumeId: string;
}

export async function parseResumeRecord(supabase: Client, userId: string, resumeId: string) {
  const { data: resume, error } = await supabase
    .from("resumes")
    .select("*")
    .eq("id", resumeId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !resume) throw new Error("Resume not found.");
  if (!resume.file_path) throw new Error("This resume has no stored file.");

  const download = await supabase.storage.from("resumes").download(resume.file_path);
  if (download.error || !download.data) {
    throw new Error("We couldn't read this document. Please upload another file.");
  }
  const buffer = await download.data.arrayBuffer();
  if (buffer.byteLength === 0) throw new Error("The uploaded file is empty.");

  let text: string;
  try {
    text = await extractDocumentText(buffer, resume.file_type ?? "");
  } catch (e) {
    throw new Error(
      e instanceof ParseError
        ? e.message
        : "We couldn't read this document. Please upload another file.",
    );
  }

  if (text.replace(/\s/g, "").length < 80) {
    throw new Error(
      "We couldn't extract readable text from this document. If it is a scanned PDF, upload a text-based PDF or DOCX instead.",
    );
  }

  const parsed = parseResume(text);
  const { error: updateError } = await supabase
    .from("resumes")
    .update({ parsed_text: text, parsed_data: parsed as never })
    .eq("id", resumeId)
    .eq("user_id", userId);
  if (updateError) throw new Error("Could not save the parsed resume.");

  return { resumeId, parsed, textPreview: text.slice(0, 4000) };
}

export interface AnalyzeInput {
  resumeId: string;
  jobTitle?: string | undefined;
  company?: string | undefined;
  jobDescription?: string | undefined;
}

export async function runAnalysis(supabase: Client, userId: string, input: AnalyzeInput) {
  const { data: resume, error } = await supabase
    .from("resumes")
    .select("*")
    .eq("id", input.resumeId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !resume) throw new Error("Resume not found.");

  let parsed = resume.parsed_data as ParsedResume | null;
  let text = resume.parsed_text ?? "";
  if (!parsed || !text) {
    const result = await parseResumeRecord(supabase, userId, input.resumeId);
    parsed = result.parsed;
    const { data: refreshed } = await supabase
      .from("resumes")
      .select("parsed_text")
      .eq("id", input.resumeId)
      .maybeSingle();
    text = refreshed?.parsed_text ?? "";
  }

  let jobId: string | null = null;
  let job: { title: string; company: string | null; description: string } | null = null;
  if (input.jobDescription && input.jobDescription.trim().length > 30) {
    job = {
      title: input.jobTitle?.trim() || "Untitled role",
      company: input.company?.trim() || null,
      description: input.jobDescription.trim(),
    };
    const { data: jobRow } = await supabase
      .from("job_descriptions")
      .insert({
        user_id: userId,
        title: job.title,
        company: job.company,
        description: job.description,
      })
      .select("id")
      .single();
    jobId = jobRow?.id ?? null;
  }

  const { scores, result } = analyzeResume({ parsed: parsed!, resumeText: text, job });

  let aiAvailable = isAIConfigured();
  if (aiAvailable) {
    try {
      const ai = await generateAIRecommendations(parsed!, job, scores.ats, result);
      result.aiSummary = ai.summary;
      result.aiRecommendations = ai.recommendations;
    } catch (e) {
      aiAvailable = false;
      result.aiError =
        e instanceof AIUnavailableError
          ? e.message
          : "AI analysis is temporarily unavailable. Basic resume analysis is still available.";
    }
  } else {
    result.aiError =
      "AI analysis is temporarily unavailable. Basic resume analysis is still available.";
  }

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: analysis, error: insertError } = await supabaseAdmin
    .from("analyses")
    .insert({
      user_id: userId,
      resume_id: input.resumeId,
      job_description_id: jobId,
      ats_score: scores.ats,
      keyword_score: scores.keyword,
      skills_score: scores.skills,
      experience_score: scores.experience,
      education_score: scores.education,
      project_score: scores.project,
      structure_score: scores.structure,
      achievement_score: scores.achievement,
      ai_available: aiAvailable,
      analysis_result: result as never,
    })
    .select("id")
    .single();
  if (insertError || !analysis) throw new Error("Could not save the analysis.");

  await recordAudit(supabase, userId, {
    action: "analysis_request",
    resumeId: input.resumeId,
    analysisId: analysis.id,
    details: {
      filename: resume.filename,
      jobTitle: job?.title ?? null,
      company: job?.company ?? null,
      atsScore: scores.ats,
      aiAvailable,
    },
  });

  return { analysisId: analysis.id, scores, result };
}

function resumeFactSheet(parsed: ParsedResume, limitBullets = 4): string {
  return [
    `Name: ${parsed.personal.name ?? "Not detected"}`,
    `Detected skills: ${parsed.skills.map((s) => s.name).join(", ") || "Not detected"}`,
    `Education: ${
      parsed.education
        .map((e) => [e.degree, e.institution, e.dates].filter(Boolean).join(" · "))
        .join(" | ") || "Not detected"
    }`,
    `Experience: ${
      parsed.experience
        .map(
          (e) =>
            `${e.role ?? "Role not detected"} at ${e.company ?? "Company not detected"} (${e.dates ?? "dates not detected"}): ${e.bullets.slice(0, limitBullets).join(" ; ")}`,
        )
        .join("\n") || "Not detected"
    }`,
    `Projects: ${
      parsed.projects
        .map((p) => `${p.name}: ${p.description ?? ""} [${p.technologies.join(", ")}]`)
        .join("\n") || "Not detected"
    }`,
    `Certifications: ${parsed.certifications.map((c) => c.name).join(", ") || "Not detected"}`,
    `Achievements: ${parsed.achievements.join(" ; ") || "Not detected"}`,
  ].join("\n");
}

async function generateAIRecommendations(
  parsed: ParsedResume,
  job: { title: string; company: string | null; description: string } | null,
  atsScore: number,
  result: AnalysisResult,
) {
  const prompt = `Resume facts:
${resumeFactSheet(parsed)}

${job ? `Target role: ${job.title}${job.company ? ` at ${job.company}` : ""}\nJob description:\n${job.description.slice(0, 4000)}` : "No job description was provided."}

Deterministic analysis:
- ATS compatibility score: ${atsScore}/100
- Matched skills: ${result.matchedSkills.map((s) => s.name).join(", ") || "none"}
- Missing skills: ${result.missingSkills.map((s) => s.name).join(", ") || "none"}
- Detected weaknesses: ${result.weaknesses.join(" | ") || "none"}

Return STRICT JSON only, no markdown fences, in this shape:
{"summary": "3-4 sentence plain-English assessment", "recommendations": ["6 to 8 specific, actionable recommendations"]}
${SAFETY_RULES}`;

  const raw = await chatCompletion(
    [
      { role: "system", content: ASSISTANT_SYSTEM_PROMPT },
      { role: "user", content: prompt },
    ],
    { temperature: 0.3, maxTokens: 1200 },
  );

  const json = raw.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  try {
    const parsedJson = JSON.parse(json) as { summary?: string; recommendations?: string[] };
    return {
      summary: parsedJson.summary ?? null,
      recommendations: Array.isArray(parsedJson.recommendations)
        ? parsedJson.recommendations.slice(0, 10)
        : [],
    };
  } catch {
    return { summary: raw.slice(0, 1200), recommendations: [] };
  }
}

export interface RewriteInput {
  section: string;
  mode: string;
  content: string;
  resumeId?: string | undefined;
}

export async function rewriteSection(supabase: Client, userId: string, input: RewriteInput) {
  let context = "";
  if (input.resumeId) {
    const { data } = await supabase
      .from("resumes")
      .select("parsed_data")
      .eq("id", input.resumeId)
      .eq("user_id", userId)
      .maybeSingle();
    const parsed = data?.parsed_data as ParsedResume | null;
    if (parsed) context = `\nResume facts for grounding (do not contradict or extend these):\n${resumeFactSheet(parsed, 3)}`;
  }

  const output = await chatCompletion(
    [
      { role: "system", content: ASSISTANT_SYSTEM_PROMPT },
      {
        role: "user",
        content: `Rewrite the following "${input.section}" content. Goal: ${input.mode}.
Return only the rewritten text, no preamble, no markdown fences.
${context}

Original content:
"""
${input.content.slice(0, 6000)}
"""`,
      },
    ],
    { temperature: 0.5, maxTokens: 900 },
  );
  return { output: output.trim() };
}

export interface ChatInput {
  message: string;
  sessionId?: string | undefined;
  resumeId?: string | undefined;
  analysisId?: string | undefined;
}

export async function chatWithAssistant(supabase: Client, userId: string, input: ChatInput) {
  let sessionId = input.sessionId;
  if (!sessionId) {
    const { data, error } = await supabase
      .from("chat_sessions")
      .insert({
        user_id: userId,
        title: input.message.slice(0, 60),
        resume_id: input.resumeId ?? null,
        analysis_id: input.analysisId ?? null,
      })
      .select("id")
      .single();
    if (error || !data) throw new Error("Could not start a chat session.");
    sessionId = data.id;
  }

  const { data: session } = await supabase
    .from("chat_sessions")
    .select("*")
    .eq("id", sessionId)
    .eq("user_id", userId)
    .maybeSingle();
  if (!session) throw new Error("Chat session not found.");

  await supabase.from("chat_messages").insert({
    session_id: sessionId,
    user_id: userId,
    role: "user",
    content: input.message,
  });

  const { data: history } = await supabase
    .from("chat_messages")
    .select("role, content, server_generated")
    .eq("session_id", sessionId)
    .eq("user_id", userId)
    .order("created_at", { ascending: true })
    .limit(40);

  const resumeId = input.resumeId ?? session.resume_id;
  const analysisId = input.analysisId ?? session.analysis_id;

  let contextBlock = "The user has not uploaded a resume yet.";
  if (resumeId) {
    const { data: resume } = await supabase
      .from("resumes")
      .select("filename, parsed_data")
      .eq("id", resumeId)
      .eq("user_id", userId)
      .maybeSingle();
    const parsed = resume?.parsed_data as ParsedResume | null;
    if (parsed) {
      contextBlock = `Resume file: ${resume?.filename}\n${resumeFactSheet(parsed)}`;
    }
  }

  if (analysisId) {
    const { data: analysis } = await supabase
      .from("analyses")
      .select("ats_score, keyword_score, skills_score, experience_score, education_score, project_score, structure_score, analysis_result")
      .eq("id", analysisId)
      .eq("user_id", userId)
      .maybeSingle();
    if (analysis) {
      const result = analysis.analysis_result as unknown as AnalysisResult;
      contextBlock += `\n\nLatest analysis:
ATS compatibility score: ${analysis.ats_score}/100 (keyword ${analysis.keyword_score}, skills ${analysis.skills_score}, experience ${analysis.experience_score}, education ${analysis.education_score}, projects ${analysis.project_score}, structure ${analysis.structure_score})
Target role: ${result?.jobTitle ?? "Not provided"}
Matched skills: ${result?.matchedSkills?.map((s) => s.name).join(", ") || "none"}
Missing skills: ${result?.missingSkills?.map((s) => s.name).join(", ") || "none"}
Strengths: ${result?.strengths?.join(" | ") || "none"}
Weaknesses: ${result?.weaknesses?.join(" | ") || "none"}`;
    }
  }

  let reply: string;
  try {
    reply = await chatCompletion([
      { role: "system", content: `${ASSISTANT_SYSTEM_PROMPT}\n\nUser context:\n${contextBlock}` },
      ...toTrustedChatHistory(history ?? []),
    ]);
  } catch (e) {
    const message =
      e instanceof AIUnavailableError
        ? e.message
        : "The AI career assistant is temporarily unavailable. Please try again shortly.";
    return { sessionId, reply: null, error: message };
  }

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  await supabaseAdmin.from("chat_messages").insert({
    session_id: sessionId,
    user_id: userId,
    role: "assistant",
    content: reply,
    server_generated: true,
  });
  await supabase.from("chat_sessions").update({ title: session.title }).eq("id", sessionId);

  return { sessionId, reply, error: null };
}

export async function getDashboardStats(supabase: Client, userId: string) {
  const [resumes, analyses] = await Promise.all([
    supabase.from("resumes").select("id, parsed_data").eq("user_id", userId),
    supabase
      .from("analyses")
      .select("id, ats_score, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
  ]);

  const skillSet = new Set<string>();
  for (const r of resumes.data ?? []) {
    const parsed = r.parsed_data as ParsedResume | null;
    parsed?.skills?.forEach((s) => skillSet.add(s.name));
  }
  const scores = (analyses.data ?? []).map((a) => a.ats_score);
  const average = scores.length
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : 0;

  return {
    totalResumes: resumes.data?.length ?? 0,
    totalAnalyses: analyses.data?.length ?? 0,
    averageScore: average,
    skillsIdentified: skillSet.size,
    trend: (analyses.data ?? [])
      .slice(0, 8)
      .reverse()
      .map((a) => ({ date: a.created_at, score: a.ats_score })),
  };
}

export const DEMO_RESUME_TEXT = `Alex Morgan
alex.morgan@example.com | +1 415 555 0134 | San Francisco, CA
linkedin.com/in/alexmorgan-demo | github.com/alexmorgan-demo

Professional Summary
Machine learning engineer with 3 years of experience building data-driven products, focused on NLP and production model deployment.

Skills
Python, SQL, TensorFlow, scikit-learn, Pandas, NumPy, React, Git, Linux, Docker

Experience
Machine Learning Engineer | Northwind Analytics | Jan 2023 - Present
- Built a text classification pipeline in Python and TensorFlow, reducing manual triage time by 40%
- Developed feature engineering workflows with Pandas and SQL across 12M records
- Worked on internal dashboards used by the analytics team

Data Analyst | Bluepeak Labs | Jun 2021 - Dec 2022
- Responsible for weekly reporting and SQL data quality checks
- Automated recurring reports, saving roughly 6 hours per week

Projects
Resume Ranking Engine - Built a semantic search prototype ranking candidate resumes using scikit-learn and TF-IDF
Sentiment Dashboard - React dashboard visualising customer sentiment from a Python NLP service

Education
B.Sc. Computer Science, University of California, 2017 - 2021, GPA: 3.7/4.0

Certifications
TensorFlow Developer Certificate, Google, 2023

Achievements
Winner, Bluepeak internal hackathon 2022`;

export const DEMO_JOB_DESCRIPTION = `Machine Learning Engineer

We are looking for a Machine Learning Engineer to build and deploy production ML systems.

Requirements:
- Strong Python programming skills
- Experience with Machine Learning and Deep Learning
- PyTorch or TensorFlow
- SQL and data pipelines
- AWS (EC2, S3, IAM)
- Docker and Kubernetes
- MLOps and CI/CD practices
- Bachelor's degree in Computer Science or related field
- Excellent communication and collaboration skills`;

export async function createDemoResume(supabase: Client, userId: string) {
  const parsed = parseResume(DEMO_RESUME_TEXT);
  const { data, error } = await supabase
    .from("resumes")
    .insert({
      user_id: userId,
      filename: "Demo Resume - Alex Morgan.pdf",
      file_type: "application/pdf",
      file_size: DEMO_RESUME_TEXT.length,
      parsed_text: DEMO_RESUME_TEXT,
      parsed_data: parsed as never,
      is_demo: true,
    })
    .select("id")
    .single();
  if (error || !data) throw new Error("Could not create the demo resume.");
  return { resumeId: data.id };
}
