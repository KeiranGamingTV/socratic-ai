import { MODEL, getClient } from "@/lib/claude";
import { HttpError, errorResponse, readJson } from "@/lib/http";
import { toApiMessages, tutorSystem } from "@/lib/prompts";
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
    if (messages.length % 2 !== 0) throw new HttpError(400, "Invalid conversation.");

    const stream = getClient().messages.stream({
      model: MODEL,
      max_tokens: 1200,
      system: tutorSystem(session),
      messages: toApiMessages(session, messages),
    });

    const encoder = new TextEncoder();
    const output = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
              controller.enqueue(encoder.encode(event.delta.text));
            }
          }
          controller.close();
        } catch (error) {
          console.error(error);
          controller.error(error);
        }
      },
      cancel() {
        stream.abort();
      },
    });

    return new Response(output, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}