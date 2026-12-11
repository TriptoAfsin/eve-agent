import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { createXai } from "@ai-sdk/xai";
import { defineAgent, type EveLanguageModel } from "eve";
import { defineDynamic } from "eve/models";
import { anthropic } from "eve/models/anthropic";
import { openai } from "eve/models/openai";

// The model comes from the first provider below whose key is set. Set at least one key.
// MODEL (optional) is that provider's model ID; empty uses the default in the table.
// With AI_GATEWAY_API_KEY, MODEL is a gateway ID such as "google/gemini-3.5-flash" or "deepseek/deepseek-v4-pro".
// Without any key the server still starts, and each turn fails with a message that names the variables to add.

function env(name: string): string | undefined {
  return process.env[name]?.trim() || undefined;
}

// Providers with an OpenAI-compatible API.
function compatible(name: string, baseURL: string, apiKey: string, model: string) {
  return createOpenAICompatible({ name, baseURL, apiKey })(model);
}

// eve takes each model's context window (when to compact) from the AI Gateway model catalog it reads at build time,
// by provider and model ID, and still calls the provider directly. Where the catalog has no entry (Gemini called
// directly, a custom endpoint) the provider gives a window. MODEL_CONTEXT_WINDOW overrides both.
type Provider = { key: string; window?: number; create: (key: string, model: string | undefined) => EveLanguageModel };

const direct: Provider[] = [
  { key: "ANTHROPIC_API_KEY", create: (_, m) => anthropic(m) },
  // "gpt-6-luna-fast" (eve's default) is a Gateway-only variant; OpenAI's own API takes "gpt-6-luna".
  { key: "OPENAI_API_KEY", create: (_, m) => openai(m ?? "gpt-6-luna") },
  {
    key: "GOOGLE_GENERATIVE_AI_API_KEY",
    window: 1_000_000,
    create: (k, m) => createGoogleGenerativeAI({ apiKey: k })(m ?? "gemini-3.5-flash"),
  },
  { key: "XAI_API_KEY", create: (k, m) => createXai({ apiKey: k })(m ?? "grok-4.7") },
  {
    key: "DEEPSEEK_API_KEY",
    create: (k, m) => compatible("deepseek", "https://api.deepseek.com/v1", k, m ?? "deepseek-v4-pro"),
  },
  {
    key: "MOONSHOT_API_KEY",
    create: (k, m) => compatible("moonshotai", "https://api.moonshot.ai/v1", k, m ?? "kimi-k3"),
  },
  {
    key: "ZAI_API_KEY",
    create: (k, m) => compatible("zai", "https://api.z.ai/api/paas/v4", k, m ?? "glm-5.4"),
  },
  {
    // Any other OpenAI-compatible API: OpenRouter, Groq, Together, Mistral, a local server. MODEL is required here.
    key: "OPENAI_COMPATIBLE_API_KEY",
    window: 128_000,
    create: (k, m) => {
      const baseURL = env("OPENAI_COMPATIBLE_BASE_URL");
      if (!baseURL || !m) throw new Error("OPENAI_COMPATIBLE_API_KEY also needs OPENAI_COMPATIBLE_BASE_URL and MODEL.");
      return compatible("custom", baseURL, k, m);
    },
  },
];

const KEYS = ["AI_GATEWAY_API_KEY", ...direct.map((p) => p.key)];

export default defineAgent({
  model: defineDynamic(() => {
    const model = env("MODEL");
    // The Gateway knows every model's context window itself.
    if (env("AI_GATEWAY_API_KEY")) return model ?? "openai/gpt-6-luna-fast";
    for (const provider of direct) {
      const key = env(provider.key);
      if (key) {
        const window = Number(env("MODEL_CONTEXT_WINDOW")) || provider.window;
        const instance = provider.create(key, model);
        return window ? { model: instance, modelContextWindowTokens: window } : instance;
      }
    }
    throw new Error(`No model key is set. Add one of ${KEYS.join(", ")} in Variables, then redeploy.`);
  }),
  reasoning: "high",
});
