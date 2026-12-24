import { analyzeResume } from "./scoring.server";
import { parseResume } from "./resume-parser";
import { fallbackCareerReply } from "./guest-chat";
import {
  guestAnalysisInputSchema,
  guestChatInputSchema,
  type GuestAnalysisInput,
  type GuestAnalysisRecord,
  type GuestChatInput,
  type GuestResumeRecord,
} from "./guest-types";

export function analyzeGuestResumeClient(rawInput: GuestAnalysisInput): {
  resume: GuestResumeRecord;
  analysis: GuestAnalysisRecord;
} {
  const input = guestAnalysisInputSchema.parse(rawInput);
  const parsed = parseResume(input.resumeText);
  const title = input.jobTitle?.trim() || "Untitled role";
  const company = input.company?.trim() || null;
  const description = input.jobDescription?.trim() ?? "";
  const job = description.length > 30 ? { title, company, description } : null;
  const scored = analyzeResume({ parsed, resumeText: input.resumeText, job });
  const createdAt = new Date().toISOString();
  const resumeId = crypto.randomUUID();

  return {
    resume: {
      id: resumeId,
      filename: input.filename,
      createdAt,
      text: input.resumeText,
      parsed,
    },
    analysis: {
      id: crypto.randomUUID(),
      resumeId,
      filename: input.filename,
      createdAt,
      jobTitle: job?.title ?? null,
      company: job?.company ?? null,
      scores: scored.scores,
      result: scored.result,
      aiAvailable: false,
    },
  };
}

export function answerGuestChatClient(rawInput: GuestChatInput): {
  reply: string;
  aiAvailable: boolean;
} {
  const input = guestChatInputSchema.parse(rawInput);
  return {
    reply: fallbackCareerReply(input.message, input.resumeContext ?? ""),
    aiAvailable: false,
  };
}
