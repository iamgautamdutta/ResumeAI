export interface ChatHistoryEntry {
  role: string;
  content: string;
  server_generated: boolean;
}

export interface TrustedChatHistoryMessage {
  role: "user" | "assistant";
  content: string;
}

export function toTrustedChatHistory(entries: ChatHistoryEntry[]): TrustedChatHistoryMessage[] {
  const trustedMessages: TrustedChatHistoryMessage[] = [];

  for (const entry of entries) {
    if (entry.role === "user") {
      trustedMessages.push({ role: "user", content: entry.content });
      continue;
    }
    if (entry.role === "assistant" && entry.server_generated) {
      trustedMessages.push({ role: "assistant", content: entry.content });
    }
  }

  return trustedMessages;
}