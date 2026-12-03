# Roadmap

- [ ] Enable no-login guest resume analysis with browser-local history and safe AI fallback.
- [ ] Remove auth-only route walls and keep existing users' private data inaccessible to guests.
- [ ] Verify public PDF analysis and guest chat on both preview and Vercel-compatible builds.
- [ ] Keep production on Vercel and connect the new database (waiting for the user to create it and configure Vercel credentials).
- [x] Prepare the Vercel cutover guide with the required environment variables, auth, storage, and security checks.
- [ ] Move accounts, resumes, analyses, and activity history (waiting for the user-managed export/import and file transfer).
- [ ] Verify sign-in and the complete resume upload-to-analysis flow (waiting for the destination database and credentials).
- [x] Add a versioned, occupation-linked ESCO skills dataset with attribution.
- [x] Replace literal-only skill scoring with normalized skill concepts and occupation-profile evidence.
- [x] Show the inferred occupation and explain skill gaps in analysis reports.
- [x] Add regression coverage for aliases, role relevance, and false matches; verify the preview build.
- [ ] Verify the signed-in upload-to-report browser flow — blocked because temporary test-account creation was rejected.