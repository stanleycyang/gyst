import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";
import type { Provider } from "./types.js";

interface ValidationResult {
  valid: boolean;
  error?: string;
}

/** Cheapest model per provider for validation */
const VALIDATION_MODELS: Record<string, string> = {
  anthropic: "claude-haiku-4-5-20251001",
  openai: "gpt-4o-mini",
  google: "gemini-2.0-flash",
  groq: "llama-3.1-70b-versatile",
  deepseek: "deepseek-chat",
};

/**
 * Validate an API key by making a minimal AI call.
 * Uses the cheapest model and maxOutputTokens: 5 to minimize cost.
 */
export async function validateApiKey(
  provider: Provider,
  key: string,
  ollamaBaseUrl?: string,
): Promise<ValidationResult> {
  try {
    if (provider === "ollama") {
      return await validateOllama(ollamaBaseUrl);
    }

    const client = createProviderClient(provider, key);
    const modelId = VALIDATION_MODELS[provider];

    if (!client || !modelId) {
      return { valid: false, error: `Unknown provider: ${provider}` };
    }

    const model = client(modelId) as Parameters<
      typeof generateText
    >[0]["model"];

    await generateText({
      model,
      prompt: "Say OK",
      maxOutputTokens: 5,
    });

    return { valid: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);

    if (
      message.includes("401") ||
      message.includes("invalid") ||
      message.includes("Incorrect API key")
    ) {
      return { valid: false, error: "Invalid API key" };
    }
    if (message.includes("429") || message.includes("rate")) {
      // Rate limited but key is valid
      return { valid: true };
    }
    return { valid: false, error: message };
  }
}

function createProviderClient(provider: Provider, key: string) {
  switch (provider) {
    case "anthropic":
      return createAnthropic({ apiKey: key });
    case "openai":
      return createOpenAI({ apiKey: key });
    case "google":
      return createGoogleGenerativeAI({ apiKey: key });
    case "groq":
      return createOpenAI({
        apiKey: key,
        baseURL: "https://api.groq.com/openai/v1",
      });
    case "deepseek":
      return createOpenAI({
        apiKey: key,
        baseURL: "https://api.deepseek.com",
      });
    default:
      return null;
  }
}

async function validateOllama(
  baseUrl = "http://localhost:11434",
): Promise<ValidationResult> {
  try {
    const response = await fetch(`${baseUrl}/api/tags`);
    if (!response.ok) {
      return { valid: false, error: `Ollama returned ${response.status}` };
    }
    return { valid: true };
  } catch {
    return {
      valid: false,
      error: `Cannot connect to Ollama at ${baseUrl}. Is it running?`,
    };
  }
}
