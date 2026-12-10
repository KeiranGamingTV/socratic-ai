import Anthropic from "@anthropic-ai/sdk";
import { HttpError } from "./http";

export const MODEL = "claude-sonnet-5-5";

let client;

export function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new HttpError(500, "The server is missing its API key.");
  }
  client ||= new Anthropic();
  return client;
}

export async function structured({ system, messages, schema, maxTokens = 1500 }) {
  const response = await getClient().messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    system,
    messages,
    output_config: { format: { type: "json_schema", schema } },
  });
  const text = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("");
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(502, "The tutor gave an unreadable response. Please try again.");
  }
}