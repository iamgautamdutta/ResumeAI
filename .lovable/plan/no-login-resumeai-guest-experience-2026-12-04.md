# No-login ResumeAI guest experience

## User experience
- Open directly into resume analysis; remove sign-in, registration, password-reset flows, and auth-gated navigation.
- Let visitors analyze a PDF without an account. Keep parsed resume details, reports, conversation, and history in that browser, with a clear way to erase them.
- Parse the selected file in the browser; do not upload resumes or reports to a shared public bucket or make existing account data public.
- Keep occupation-aware deterministic scoring available without private keys. AI suggestions and chat use the existing server-side provider only when configured and fall back cleanly when unavailable.

## Technical approach
- Replace the authenticated route subtree with public workspace routes and remove auth-provider dependencies from the guest path.
- Add a bounded public scoring function that accepts extracted text and job details, computes the existing ESCO-aware score server-side, and returns a report without writing to the database.
- Add browser-local persistence for guest resumes, analyses, and chat; adapt dashboard, resume list, history, report, chat, and settings to that store.
- Keep legacy account data private and untouched. Do not add anonymous database or Storage policies; public policies would expose sensitive resume data.
- Make Vercel builds and the guest workflow independent of `SUPABASE_SERVICE_ROLE_KEY`, `LOVABLE_API_KEY`, and Supabase URL/key configuration.

## Verification
- Add focused tests for guest input validation and local-history behavior.
- Run existing scoring tests and verify PDF upload through report, history, and assistant fallback in the preview.
- Check that login/register routes and sign-in redirects are absent and no missing-key error blocks analysis.

## Trade-offs
- Guest history stays on the current browser and device; it is not synchronized to the cloud or available on another device.
- The original PDF is not retained by the service; visitors must select it again to reprocess it.
