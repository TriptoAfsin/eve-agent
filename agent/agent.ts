import { defineAgent } from "eve";
import { defineDynamic } from "eve/models";
import { anthropic } from "eve/models/anthropic";
import { openai } from "eve/models/openai";

// The model comes from whichever key is set, checked in this order:
//   AI_GATEWAY_API_KEY  Vercel AI Gateway: any provider; MODEL is a gateway ID such as "google/gemini-3-pro"
//   ANTHROPIC_API_KEY   Anthropic directly; MODEL is a Claude model ID (empty: eve's default Claude model)
//   OPENAI_API_KEY      OpenAI directly; MODEL is an OpenAI model ID (empty: eve's default OpenAI model)
// Set at least one. Without any, each turn fails with a message that says which variables to add.
const GATEWAY_DEFAULT = "openai/gpt-6-luna-fast";

function env(name: string): string | undefined {
  return process.env[name]?.trim() || undefined;
}

export default defineAgent({
  model: defineDynamic(() => {
    const model = env("MODEL");
    if (env("AI_GATEWAY_API_KEY")) return model ?? GATEWAY_DEFAULT;
    if (env("ANTHROPIC_API_KEY")) return anthropic(model);
    if (env("OPENAI_API_KEY")) return openai(model);
    throw new Error(
      "No model key is set. Add ANTHROPIC_API_KEY, OPENAI_API_KEY or AI_GATEWAY_API_KEY in Variables, then redeploy.",
    );
  }),
  reasoning: "high",
});
