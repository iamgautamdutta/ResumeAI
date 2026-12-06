import { createServerFn } from "@tanstack/react-start";

import { analyzeGuestResume, answerGuestChat } from "./guest.server";
import { guestAnalysisInputSchema, guestChatInputSchema } from "./guest-types";

export const analyzeGuestResumeFn = createServerFn({ method: "POST" })
  .inputValidator((data) => guestAnalysisInputSchema.parse(data))
  .handler(async ({ data }) => analyzeGuestResume(data));

export const guestChatFn = createServerFn({ method: "POST" })
  .inputValidator((data) => guestChatInputSchema.parse(data))
  .handler(async ({ data }) => answerGuestChat(data));