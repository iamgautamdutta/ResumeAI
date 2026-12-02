# Roadmap

- [ ] Keep production deployment on Vercel and connect it to a separately managed database.
- [ ] Prepare the matching schema, secure analysis/chat writes, private resume storage, and auth settings for that database.
- [ ] Move existing accounts, resumes, analyses, and activity history to the new database.
- [ ] Verify sign-in and the complete resume upload-to-analysis flow after the Vercel credentials are configured.
- [x] Add a versioned, occupation-linked ESCO skills dataset with attribution.
- [x] Replace literal-only skill scoring with normalized skill concepts and occupation-profile evidence.
- [x] Show the inferred occupation and explain skill gaps in analysis reports.
- [x] Add regression coverage for aliases, role relevance, and false matches; verify the preview build.
- [ ] Verify the signed-in upload-to-report browser flow — blocked because temporary test-account creation was rejected.