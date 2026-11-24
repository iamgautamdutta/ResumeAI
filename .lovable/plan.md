# Occupation-aware skills taxonomy

## What will change
- Add a versioned English ESCO taxonomy dataset containing occupation labels, skill concepts, alternate labels, and occupation-to-skill relationships, with required attribution.
- Normalize job-description and resume skill mentions to canonical taxonomy concepts instead of relying only on a small literal keyword list.
- Use the job title to identify a likely occupation profile, then use its essential/optional skill relationships as contextual evidence alongside explicitly stated job requirements.
- Update skill scores, gap priorities, and report details to distinguish explicit job requirements from occupation-profile context and explain why each gap was surfaced.
- Add focused scoring tests for aliases, role-relevant versus unrelated skills, safe handling of ambiguous terms, and jobs without a usable occupation match.

## Technical approach
- Keep the taxonomy bundled locally so resume text is not sent to an external taxonomy service and analysis remains available without network lookups.
- Preserve existing stored analysis fields where possible; include occupation/taxonomy metadata in the existing analysis result payload, so no schema migration is expected.
- Use the ESCO dataset release and license attribution in the data directory; scoring remains deterministic and server-generated.

## Assumption
- Use ESCO as the initial standard because it provides occupation-linked skills across sectors; no particular country or industry was specified.