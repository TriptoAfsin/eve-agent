import { defineAgent } from "eve";
import { anthropic } from "eve/models/anthropic";

// Reads ANTHROPIC_API_KEY. ANTHROPIC_MODEL picks the model; empty uses eve's default Claude model.
export default defineAgent({
  model: anthropic(process.env.ANTHROPIC_MODEL || undefined),
  reasoning: "high",
});
