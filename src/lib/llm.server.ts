const DEFAULT_GATEWAY_URL = process.env["AI_GATEWAY_URL"] ?? "";
const DEFAULT_MODEL = process.env["AI_MODEL"] ?? "gpt-4o-mini";

export class AIUnavailableError extends Error {}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export function isAIConfigured(): boolean {
  return Boolean(process.env["AI_API_KEY"] && DEFAULT_GATEWAY_URL);
}

export async function chatCompletion(
  messages: ChatMessage[],
  options: { temperature?: number; maxTokens?: number } = {},
): Promise<string> {
  const apiKey = process.env["AI_API_KEY"];
  if (!apiKey || !DEFAULT_GATEWAY_URL) {
    throw new AIUnavailableError(
      "AI features are not configured. Basic resume analysis is still available.",
    );
  }

  const response = await fetch(DEFAULT_GATEWAY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: DEFAULT_MODEL,
      messages,
      temperature: options.temperature ?? 0.4,
      max_tokens: options.maxTokens ?? 1200,
    }),
  });

  if (response.status === 429) {
    throw new AIUnavailableError("AI is busy right now (rate limit). Please retry in a moment.");
  }
  if (response.status === 402) {
    throw new AIUnavailableError("AI credits are exhausted. Basic analysis is still available.");
  }
  if (!response.ok) {
    throw new AIUnavailableError("AI analysis is temporarily unavailable.");
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new AIUnavailableError("AI returned an empty response.");
  return content;
}

export const SAFETY_RULES = `Strict accuracy rules you must always follow:
- Never invent work experience, education, skills, certifications, companies, job titles, achievements, metrics or project results.
- Only use facts present in the provided resume data.
- If information is unavailable, say "Not detected in the uploaded resume."
- When a metric would strengthen a sentence but is not present, write "[Add measurable impact if available]".
- Do not encourage keyword stuffing.`;

export const ASSISTANT_SYSTEM_PROMPT = `You are ResumeAI Career Assistant. You provide accurate, practical career guidance based on the user's uploaded resume and analysis. Never invent information about the user. If information is unavailable, explicitly say that it is unavailable. Do not fabricate experience, skills, achievements, companies, education, metrics or certifications.
${SAFETY_RULES}
Answer in concise markdown. Prefer short paragraphs and bullet lists.`;
