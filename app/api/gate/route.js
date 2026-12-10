import { structured } from "@/lib/claude";
import { errorResponse, readJson } from "@/lib/http";
import { GATE_SCHEMA, GATE_SYSTEM, contextBlock } from "@/lib/prompts";
import { enforceRateLimit } from "@/lib/ratelimit";
import { cleanSession } from "@/lib/validate";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request) {
  try {
    await enforceRateLimit(request);
    const body = await readJson(request);
    const session = cleanSession(body.session, { checkWords: true });
    const result = await structured({
      system: GATE_SYSTEM,
      messages: [{ role: "user", content: contextBlock(session) }],
      schema: GATE_SCHEMA,
      maxTokens: 400,
    });
    return Response.json({
      ok: Boolean(result.genuine),
      likelyAI: Boolean(result.likelyAI),
      feedback: String(result.feedback || ""),
    });
  } catch (error) {
    return errorResponse(error);
  }
}