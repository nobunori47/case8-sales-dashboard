import "server-only";
import Anthropic from "@anthropic-ai/sdk";

let client: Anthropic | null = null;

export function getAnthropicClient() {
  if (client) return client;

  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY must be set");
  }

  client = new Anthropic();
  return client;
}

export const AI_ANALYSIS_SCHEMA = {
  type: "object",
  properties: {
    summary: { type: "string" },
    highlights: { type: "array", items: { type: "string" } },
    concerns: { type: "array", items: { type: "string" } },
    actions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          priority: { type: "string", enum: ["high", "mid", "low"] },
          description: { type: "string" },
        },
        required: ["priority", "description"],
        additionalProperties: false,
      },
    },
  },
  required: ["summary", "highlights", "concerns", "actions"],
  additionalProperties: false,
} as const;
