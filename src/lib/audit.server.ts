import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

type Client = SupabaseClient<Database>;

export type AuditAction = Database["public"]["Enums"]["audit_action"];

export interface AuditEntry {
  action: AuditAction;
  resumeId?: string | null | undefined;
  analysisId?: string | null | undefined;
  details?: Record<string, unknown> | undefined;
}

/**
 * Append-only activity log. Never throws: a failed log must not break the
 * user-facing action it describes.
 */
export async function recordAudit(supabase: Client, userId: string, entry: AuditEntry) {
  const { error } = await supabase.from("audit_logs").insert({
    user_id: userId,
    action: entry.action,
    resume_id: entry.resumeId ?? null,
    analysis_id: entry.analysisId ?? null,
    details: (entry.details ?? {}) as never,
  });
  if (error) console.error("audit log failed", entry.action, error.message);
  return { ok: !error };
}

export async function listAudit(supabase: Client, userId: string, limit = 100) {
  const { data, error } = await supabase
    .from("audit_logs")
    .select("id, action, resume_id, analysis_id, details, created_at, user_id")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error("Could not load the activity log.");
  return data ?? [];
}

export async function createResumeDownload(supabase: Client, userId: string, resumeId: string) {
  const { data: resume, error } = await supabase
    .from("resumes")
    .select("id, filename, file_path")
    .eq("id", resumeId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !resume) throw new Error("Resume not found.");
  if (!resume.file_path) throw new Error("This resume has no stored file to download.");

  const signed = await supabase.storage.from("resumes").createSignedUrl(resume.file_path, 60);
  if (signed.error || !signed.data) throw new Error("Could not create a download link.");

  await recordAudit(supabase, userId, {
    action: "resume_download",
    resumeId: resume.id,
    details: { filename: resume.filename },
  });

  return { url: signed.data.signedUrl, filename: resume.filename };
}
