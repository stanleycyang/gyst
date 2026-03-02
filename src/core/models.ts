import type { Provider } from "./types.js";

export interface ModelDef {
  id: string;
  provider: Provider;
  name: string;
}

export const MODEL_ALIASES: Record<string, ModelDef> = {
  // Anthropic
  "claude-sonnet": {
    id: "claude-sonnet-4-20250514",
    provider: "anthropic",
    name: "Claude Sonnet",
  },
  "claude-haiku": {
    id: "claude-haiku-4-5-20251001",
    provider: "anthropic",
    name: "Claude Haiku",
  },
  "claude-opus": {
    id: "claude-opus-4-6",
    provider: "anthropic",
    name: "Claude Opus",
  },

  // OpenAI
  "gpt-4o": { id: "gpt-4o", provider: "openai", name: "GPT-4o" },
  "gpt-4o-mini": { id: "gpt-4o-mini", provider: "openai", name: "GPT-4o Mini" },
  "gpt-4.1": { id: "gpt-4.1", provider: "openai", name: "GPT-4.1" },
  "gpt-4.1-mini": {
    id: "gpt-4.1-mini",
    provider: "openai",
    name: "GPT-4.1 Mini",
  },

  // Google
  "gemini-pro": {
    id: "gemini-2.0-pro",
    provider: "google",
    name: "Gemini Pro",
  },
  "gemini-flash": {
    id: "gemini-2.0-flash",
    provider: "google",
    name: "Gemini Flash",
  },

  // Groq (fast open models)
  llama3: {
    id: "llama-3.1-70b-versatile",
    provider: "groq",
    name: "Llama 3.1 70B",
  },

  // DeepSeek
  deepseek: {
    id: "deepseek-chat",
    provider: "deepseek",
    name: "DeepSeek Chat",
  },
};

/** Default model per command (optimized for each task) */
export const COMMAND_DEFAULTS: Record<
  string,
  { model: string; temperature: number }
> = {
  git: { model: "claude-sonnet", temperature: 0 },
  review: { model: "claude-sonnet", temperature: 0.1 },
  roast: { model: "claude-sonnet", temperature: 0.8 },
  wtf: { model: "claude-sonnet", temperature: 0.2 },
  standup: { model: "claude-sonnet", temperature: 0.3 },
  readme: { model: "claude-sonnet", temperature: 0.4 },
  explain: { model: "claude-sonnet", temperature: 0.2 },
  commit: { model: "claude-sonnet", temperature: 0.2 },
  pr: { model: "claude-sonnet", temperature: 0.3 },
  changelog: { model: "claude-sonnet", temperature: 0.2 },
};

export function resolveModel(alias: string): ModelDef {
  if (alias.startsWith("local:") || alias.startsWith("ollama:")) {
    const modelName = alias.replace(/^(local|ollama):/, "");
    return { id: modelName, provider: "ollama", name: `Ollama: ${modelName}` };
  }
  if (MODEL_ALIASES[alias]) return MODEL_ALIASES[alias];
  // Try as raw model ID
  const found = Object.values(MODEL_ALIASES).find((m) => m.id === alias);
  if (found) return found;
  throw new Error(
    `Unknown model: "${alias}". Run "gyst config show" to see available models.`,
  );
}
