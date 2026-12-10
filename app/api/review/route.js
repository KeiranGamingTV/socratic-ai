import { structured } from "@/lib/claude";
import { HttpError, errorResponse, readJson } from "@/lib/http";
import {
  RUBRIC_SCHEMA,
  SUMMARY_SCHEMA,
  contextBlock,
  rubricSystem,
  summarySystem,
  transcript,
} from "@/lib/prompts";
import { enforceRateLimit } from "@/lib/ratelimit";
import { cleanMessages, cleanSession } from "@/lib/validate";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request) {
  try {
    await enforceRateLimit(request);
    const body = await readJson(request);
    const session = cleanSession(body.session);
    const messages = cleanMessages(body.messages);
    const mode = body.mode === "summary" ? "summary" : "rubric";
    if (mode === "summary" && messages.length < 2) {
      throw new HttpError(400, "Work with the tutor a little before finishing.");
    }

    const content = `${contextBlock(session)}\n\n<conversation>\n${transcript(messages) || "(no conversation yet)"}\n</conversation>`;
    const result = await structured({
      system: mode === "summary" ? summarySystem(session) : rubricSystem(session),
      messages: [{ role: "user", content }],
      schema: mode === "summary" ? SUMMARY_SCHEMA : RUBRIC_SCHEMA,
      maxTokens: 1500,
    });
    return Response.json({ mode, result });
  } catch (error) {
    return errorResponse(error);
  }
}