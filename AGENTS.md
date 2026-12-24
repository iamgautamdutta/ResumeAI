# Project Notes

- The live deployment runs as a privacy-first static SPA on GitHub Pages (`.github/workflows/deploy-pages.yml`) using `vite.pages.config.ts` and `npm run build:pages`.
- PDF and DOCX parsing, deterministic ESCO-aware scoring, and browser-local history run entirely in the visitor's browser without requiring an account or server-side secrets.
- Bundle the versioned, attributed occupation/skills taxonomy locally (`src/data/esco-taxonomy.ts`) so resume text is never sent to an external taxonomy service.
- Serve the project-owned SVG favicon (`public/favicon.svg`) using Vite's base path so browser tabs and bookmarks use the ResumeAI brand on every route.
