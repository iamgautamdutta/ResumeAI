import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createResumeDownload, listAudit, recordAudit } from "./audit.server";

export const listAuditFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => listAudit(context.supabase, context.userId));

export const recordUploadAuditFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        resumeId: z.string().uuid(),
        filename: z.string().max(300),
        fileSize: z.number().int().nonnegative().optional(),
        fileType: z.string().max(50).optional(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) =>
    recordAudit(context.supabase, context.userId, {
      action: "resume_upload",
      resumeId: data.resumeId,
      details: {
        filename: data.filename,
        fileSize: data.fileSize ?? null,
        fileType: data.fileType ?? null,
      },
    }),
  );

export const resumeDownloadUrlFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ resumeId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) =>
    createResumeDownload(context.supabase, context.userId, data.resumeId),
  );
