import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ResumeAI — Analyze a Resume" },
      { name: "description", content: "Upload a resume and get a private, occupation-aware score without creating an account." },
      { property: "og:title", content: "ResumeAI — Analyze a Resume" },
      { property: "og:description", content: "Get a resume score and skill-gap report without signing in." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/resumes/upload" });
  },
  component: () => null,
});