# ResumeAI — AI Resume Analyzer & Career Assistant

**Analyze. Improve. Get Hired.**

**Live Demo:** https://iamgautamdutta.github.io/ResumeAI/

![ResumeAI Preview](public/og-cover.png)

ResumeAI is a privacy-first resume analyzer and career assistant that runs directly in the browser. Upload a PDF or DOCX resume, paste an optional target job description, and get an occupation-aware ATS score, skill-gap breakdown, and actionable rewrite guidance — with no sign-up required.

## Features

- **In-Browser Resume Parsing:** Extracts text from PDF (`unpdf` / PDF.js) and DOCX (`jszip`) files locally in the browser without uploading your original file to a server.
- **Occupation-Aware ATS Scoring:** Deterministic scoring across keywords, skills, experience, projects, education, achievements, and structure using a bundled, versioned ESCO occupation and skills taxonomy.
- **Skill-Gap Detection:** Matches your resume against the target role description and highlights missing or under-emphasized skills with practical learning ideas.
- **Career Assistant:** Context-aware guidance grounded in your selected resume's extracted skills, experience, and latest analysis report (no contact details exposed), with copyable replies, Markdown chat export, auto-scroll, and a resume selector when multiple resumes are saved.
- **Private Local History & Backups:** Dashboard, saved resumes, analysis history, and chat messages persist in `localStorage` with JSON backup export/import and a one-click reset in Settings.
- **Automated GitHub Pages Deployment:** Built with Vite and deployed on every push to `main` via GitHub Actions.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, TanStack Router, TanStack Query, shadcn/ui (Radix UI), Lucide React, Recharts
- **Parsing & Taxonomy:** `unpdf`, `jszip`, bundled ESCO occupation & skills taxonomy (`src/data/esco-taxonomy.ts`)
- **Validation & Testing:** Zod, Vitest (`npm test`)
- **Hosting:** GitHub Pages (`.github/workflows/deploy-pages.yml`)

## Local Development

```bash
npm install
npm run dev
```

Build the static GitHub Pages bundle:

```bash
npm run build:pages
npm run preview:pages
```

## Project Structure

```text
├── .github/workflows/deploy-pages.yml   # GitHub Pages CI/CD
├── index.html                           # SPA entry HTML
├── public/                              # Brand favicon, robots.txt, SPA 404 redirect
├── src/
│   ├── components/                      # App shell, branding, score ring, UI primitives
│   ├── data/                            # Bundled ESCO skills taxonomy + attribution
│   ├── lib/                             # Parser, scoring engine, guest store & chat helper
│   ├── routes/                          # Dashboard, upload, report, history, chat, settings
│   └── main.tsx                         # Client entry point
├── vite.pages.config.ts                 # Static GitHub Pages Vite config
└── package.json
```

## Attribution

Skill and occupation concepts are informed by the bundled ESCO taxonomy — see [src/data/ESCO-ATTRIBUTION.md](src/data/ESCO-ATTRIBUTION.md).

## Author

Built by **Gautam Dutta** — [Portfolio](https://iamgautamdutta.github.io/) · [GitHub](https://github.com/iamgautamdutta) · [LinkedIn](https://www.linkedin.com/in/iamgautamdutta/)
