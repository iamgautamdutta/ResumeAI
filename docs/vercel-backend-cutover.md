# ResumeAI: Vercel database cutover

This project is already configured to build for Vercel and reads database settings from environment variables. The current analysis error occurs because the Vercel server is missing `SUPABASE_SERVICE_ROLE_KEY`. The app uses that private key only for trusted server-generated analysis and assistant records; it must not be exposed in browser code.

## 1. Export the current database

In Lovable, open **More → Database → Manage → Settings → Export project data** and start an export. The export contains the database schema, application data, user accounts, and password hashes. It does not contain resume files from storage, private keys, or sign-in provider settings.

Treat the export as sensitive: it contains account password hashes and resume-related records. Do not upload it to a public location or commit it to this repository.

## 2. Create and restore into a separate project

Create a new Supabase project that you own, then restore the Lovable database export into that empty project using the provider's supported restore process. Reconfigure email/password sign-in and any other sign-in providers there; those settings are not included in the export. Keep the existing Lovable project unchanged until the new deployment passes the checks below.

## 3. Transfer resume files separately

Lovable's database export does not include storage files. Download the files from **More → Storage**, create a **private** bucket named `resumes` in the new project, and upload each file while preserving its exact object path. Existing paths start with the owner's user ID; changing a path will break the corresponding resume record. Preserve the owner-only storage policies from the exported schema.

## 4. Set the destination's sign-in URLs

In the new project's authentication settings, allow the Vercel production origin `https://resume-ai-xi-sooty.vercel.app` and the registration/password-reset destinations used by the app. Add Vercel preview origins only if preview deployments need sign-in. Confirm email delivery and the email-confirmation behavior before switching users over.

## 5. Configure Vercel environment variables

Set these for the Vercel environments that should use the new project, then redeploy:

| Variable | Use | Visibility |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Browser connection to the new project | Public |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Browser sign-in and owner-scoped data access | Public |
| `SUPABASE_URL` | Server connection to the new project | Server only |
| `SUPABASE_PUBLISHABLE_KEY` | Authenticated server requests | Server only |
| `SUPABASE_SERVICE_ROLE_KEY` | Trusted server-only analysis and assistant writes | **Private; never prefix with `VITE_`** |
| `LOVABLE_API_KEY` | AI recommendations and career chat | **Private; never prefix with `VITE_`** |

Use the destination project's values. Lovable Cloud's private service key is not available for a Vercel deployment. Do not paste private keys into chat, source files, or this guide.

## 6. Verify before cutover

After the destination is restored, files are transferred, and Vercel is redeployed, verify:

1. An existing account can sign in and request a password reset.
2. Existing resume records can open and download their files.
3. A new PDF or DOCX can be uploaded, parsed, and analyzed; the report appears in history and the activity log.
4. The career assistant can read the user's own analysis and save its reply.
5. An authenticated user cannot write or alter analysis scores or create assistant messages directly.

Do not direct users to the new deployment until these checks pass. The existing Vercel URL remains the target; the app code alone cannot complete the cutover without the new project's credentials and the separately transferred files.