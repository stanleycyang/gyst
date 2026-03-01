import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import { generateText, streamText } from "ai";
import { createOllama } from "ollama-ai-provider";
import { getConfig } from "../storage/config.js";
import { COMMAND_DEFAULTS, resolveModel } from "./models.js";
import type { GlobalOptions, Provider } from "./types.js";

function getProviderClient(provider: Provider) {
  const config = getConfig();

  switch (provider) {
    case "anthropic": {
      const key = process.env.ANTHROPIC_API_KEY || config.keys?.anthropic;
      if (!key)
        throw new Error(
          "Anthropic API key not set. Run: gyst config set key anthropic <your-key>",
        );
      return createAnthropic({ apiKey: key });
    }
    case "openai": {
      const key = process.env.OPENAI_API_KEY || config.keys?.openai;
      if (!key)
        throw new Error(
          "OpenAI API key not set. Run: gyst config set key openai <your-key>",
        );
      return createOpenAI({ apiKey: key });
    }
    case "google": {
      const key =
        process.env.GOOGLE_GENERATIVE_AI_API_KEY || config.keys?.google;
      if (!key)
        throw new Error(
          "Google AI key not set. Run: gyst config set key google <your-key>",
        );
      return createGoogleGenerativeAI({ apiKey: key });
    }
    case "groq": {
      const key = process.env.GROQ_API_KEY || config.keys?.groq;
      if (!key)
        throw new Error(
          "Groq API key not set. Run: gyst config set key groq <your-key>",
        );
      return createOpenAI({
        apiKey: key,
        baseURL: "https://api.groq.com/openai/v1",
      });
    }
    case "deepseek": {
      const key = process.env.DEEPSEEK_API_KEY || config.keys?.deepseek;
      if (!key)
        throw new Error(
          "DeepSeek API key not set. Run: gyst config set key deepseek <your-key>",
        );
      return createOpenAI({ apiKey: key, baseURL: "https://api.deepseek.com" });
    }
    case "ollama": {
      const baseUrl =
        process.env.OLLAMA_BASE_URL ||
        config.ollamaBaseUrl ||
        "http://localhost:11434";
      return createOllama({ baseURL: baseUrl });
    }
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}

export interface AiCallOptions {
  system: string;
  prompt: string;
  options: GlobalOptions;
  commandName: string;
  stream?: boolean;
  onToken?: (token: string) => void;
}

/**
 * Unified AI call function used by all commands.
 * Handles model resolution, provider setup, and streaming.
 */
export async function callAi(opts: AiCallOptions): Promise<string> {
  const config = getConfig();
  const modelAlias =
    opts.options.model || config.defaultModel || "claude-sonnet";
  const modelDef = resolveModel(
    opts.options.local ? "local:llama3.2" : modelAlias,
  );

  // Override provider if --local or --provider is set
  const provider = opts.options.local
    ? "ollama"
    : opts.options.provider || modelDef.provider;

  const client = getProviderClient(provider);
  const defaults = COMMAND_DEFAULTS[opts.commandName] || { temperature: 0.3 };
  const temperature = opts.options.temperature ?? defaults.temperature;
  const maxTokens = opts.options.maxTokens ?? 2048;

  const model = client(modelDef.id) as Parameters<
    typeof generateText
  >[0]["model"];

  if (opts.stream && opts.onToken) {
    const result = streamText({
      model,
      system: opts.system,
      prompt: opts.prompt,
      temperature,
      maxOutputTokens: maxTokens,
    });

    let fullText = "";
    for await (const chunk of (await result).textStream) {
      fullText += chunk;
      opts.onToken(chunk);
    }
    return fullText;
  } else {
    const result = await generateText({
      model,
      system: opts.system,
      prompt: opts.prompt,
      temperature,
      maxOutputTokens: maxTokens,
    });
    return result.text;
  }
}
