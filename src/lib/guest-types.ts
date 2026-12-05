import { z } from "zod";

import type { AnalysisResult, ParsedResume, Scores } from "./analysis-types";

export const guestAnalysisInputSchema = z.object({
  filename: z.string().trim().min(1).max(255),
  resumeText: z.string().trim().min(80).max(50_000),
  jobTitle: z.string().max(200).optional(),
  company: z.string().max(200).optional(),
  jobDescription: z.string().max(30_000).optional(),
});

export const guestChatInputSchema = z.object({
  message: z.string().trim().min(1).max(2_000),
  resumeContext: z.string().max(8_000).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(1_200),
      }),
    )
    .max(8),
});

export type GuestAnalysisInput = z.infer<typeof guestAnalysisInputSchema>;
export type GuestChatInput = z.infer<typeof guestChatInputSchema>;

export interface GuestResumeRecord {
  id: string;
  filename: string;
  createdAt: string;
  text: string;
  parsed: ParsedResume;
}

export interface GuestAnalysisRecord {
  id: string;
  resumeId: string;
  filename: string;
  createdAt: string;
  jobTitle: string | null;
  company: string | null;
  scores: Scores;
  result: AnalysisResult;
  aiAvailable: boolean;
}

export interface GuestChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  aiAvailable: boolean;
}

export interface GuestWorkspace {
  version: 1;
  resumes: GuestResumeRecord[];
  analyses: GuestAnalysisRecord[];
  messages: GuestChatMessage[];
}