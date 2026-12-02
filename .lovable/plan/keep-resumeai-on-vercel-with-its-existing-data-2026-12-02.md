# Keep ResumeAI on Vercel with its existing data

## Outcome

ResumeAI remains hosted on Vercel and uses a separately managed Supabase project. Existing user accounts, passwords, resumes, analyses, and activity history are preserved, with the analysis and chat protections kept intact.

## Work

1. Prepare a migration and cutover guide based on the app's current schema and Vercel-compatible environment variable names. Preserve the existing owner-only access rules, server-generated analysis/chat records, and private resume bucket.
2. Move the database export into the new project using the supported export/restore workflow. Recreate the private resume bucket and transfer its files separately, preserving each existing file path.
3. Configure the new project's sign-in email settings and Vercel production/preview origins. Keep public keys limited to browser settings and private keys server-only.
4. Verify sign-in, password reset, resume upload, parsing, analysis save/report/history, activity logging, and chat after Vercel has the new configuration.

## Required account actions

- Create the separate database project and configure its sign-in provider.
- Export the current database from **More → Database → Manage → Settings → Export project data**. The export includes account records and password hashes, but not stored resume files, secrets, or sign-in provider settings.
- Download and transfer resume files separately from **More → Storage**; preserve the user-folder paths so existing resume records still locate their files.
- Enter the new project's URL, publishable key, and private server key in Vercel's environment settings. Never put the private key in a `VITE_` variable or paste it into chat. Lovable Cloud does not expose its private server key for Vercel.
- Provide the new database credentials through Vercel settings before the end-to-end verification can run.

## Technical notes

- The app already reads the standard Supabase URL and publishable-key variables in browser and server code; the current failure is the missing server-only service key on Vercel.
- The export and storage transfer are user-account operations. No production data will be read, copied, or deleted by code changes in this project.
- The existing Vercel deployment remains the target; the final flow cannot be verified until the external project is created, imported, and configured.