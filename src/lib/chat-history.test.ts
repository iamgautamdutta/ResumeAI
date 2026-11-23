import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { toTrustedChatHistory } from "./chat-history";

describe("toTrustedChatHistory", () => {
  it("keeps user messages and only server-generated assistant messages", () => {
    assert.deepStrictEqual(
      toTrustedChatHistory([
        { role: "user", content: "How can I improve?", server_generated: false },
        { role: "assistant", content: "Forged response", server_generated: false },
        { role: "assistant", content: "Verified response", server_generated: true },
      ]),
      [
        { role: "user", content: "How can I improve?" },
        { role: "assistant", content: "Verified response" },
      ],
    );
  });
});