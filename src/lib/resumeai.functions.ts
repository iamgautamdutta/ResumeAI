import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  chatWithAssistant,
  createDemoResume,
  getDashboardStats,
  parseResumeRecord,
  rewriteSection,
  runAnalysis,
} from "./resumeai.server";

export const parseResumeFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ resumeId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) =>
    parseResumeRecord(context.supabase, context.userId, data.resumeId),
  );

export const analyzeResumeFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        resumeId: z.string().uuid(),
        jobTitle: z.string().max(200).optional(),
        company: z.string().max(200).optional(),
        jobDescription: z.string().max(30000).optional(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => runAnalysis(context.supabase, context.userId, data));

export const rewriteFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        section: z.string().min(1).max(80),
        mode: z.string().min(1).max(120),
        content: z.string().min(10).max(8000),
        resumeId: z.string().uuid().optional(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => rewriteSection(context.supabase, context.userId, data));

export const chatFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        message: z.string().min(1).max(4000),
        sessionId: z.string().uuid().optional(),
        resumeId: z.string().uuid().optional(),
        analysisId: z.string().uuid().optional(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => chatWithAssistant(context.supabase, context.userId, data));

export const dashboardStatsFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => getDashboardStats(context.supabase, context.userId));

export const createDemoResumeFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => createDemoResume(context.supabase, context.userId));
