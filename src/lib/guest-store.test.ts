import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { guestAnalysisInputSchema, guestChatInputSchema } from "./guest-types";
import { addGuestMessage, emptyGuestWorkspace } from "./guest-store";

describe("guest request validation", () => {
  it("accepts resume text at the minimum readable length", () => {
    const input = guestAnalysisInputSchema.safeParse({
      filename: "resume.pdf",
      resumeText: "x".repeat(80),
    });

    assert.equal(input.success, true);
  });

  it("rejects resume text shorter than the minimum readable length", () => {
    const input = guestAnalysisInputSchema.safeParse({
      filename: "resume.pdf",
      resumeText: "x".repeat(79),
    });

    assert.equal(input.success, false);
  });

  it("rejects chat prompts longer than 2,000 characters", () => {
    const input = guestChatInputSchema.safeParse({
      message: "x".repeat(2_001),
      history: [],
    });

    assert.equal(input.success, false);
  });
});

describe("guest chat storage", () => {
  it("keeps guest messages in their original order", () => {
    const first = {
      id: "message-1",
      role: "user" as const,
      content: "How can I improve?",
      createdAt: "2026-12-03T00:00:00.000Z",
      aiAvailable: false,
    };
    const second = {
      id: "message-2",
      role: "assistant" as const,
      content: "Start by adding measurable outcomes.",
      createdAt: "2026-12-03T00:00:01.000Z",
      aiAvailable: false,
    };
    const withFirst = addGuestMessage(emptyGuestWorkspace(), first);
    const withSecond = addGuestMessage(withFirst, second);

    assert.deepEqual(withSecond.messages.map((message) => message.id), ["message-1", "message-2"]);
  });
});