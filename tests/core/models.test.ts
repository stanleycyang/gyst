import { describe, expect, it } from "vitest";
import {
  COMMAND_DEFAULTS,
  MODEL_ALIASES,
  resolveModel,
} from "../../src/core/models.js";

describe("MODEL_ALIASES", () => {
  it("contains all expected Anthropic models", () => {
    expect(MODEL_ALIASES["claude-sonnet"]).toEqual({
      id: "claude-sonnet-4-20250514",
      provider: "anthropic",
      name: "Claude Sonnet",
    });
    expect(MODEL_ALIASES["claude-haiku"]).toEqual({
      id: "claude-haiku-4-5-20251001",
      provider: "anthropic",
      name: "Claude Haiku",
    });
    expect(MODEL_ALIASES["claude-opus"]).toEqual({
      id: "claude-opus-4-6",
      provider: "anthropic",
      name: "Claude Opus",
    });
  });

  it("contains all expected OpenAI models", () => {
    expect(MODEL_ALIASES["gpt-4o"].provider).toBe("openai");
    expect(MODEL_ALIASES["gpt-4o-mini"].provider).toBe("openai");
    expect(MODEL_ALIASES["gpt-4.1"].provider).toBe("openai");
    expect(MODEL_ALIASES["gpt-4.1-mini"].provider).toBe("openai");
  });

  it("contains Google, Groq, and DeepSeek models", () => {
    expect(MODEL_ALIASES["gemini-pro"].provider).toBe("google");
    expect(MODEL_ALIASES["gemini-flash"].provider).toBe("google");
    expect(MODEL_ALIASES.llama3.provider).toBe("groq");
    expect(MODEL_ALIASES.deepseek.provider).toBe("deepseek");
  });
});

describe("COMMAND_DEFAULTS", () => {
  it("defines defaults for all commands", () => {
    const commands = [
      "git",
      "review",
      "roast",
      "wtf",
      "standup",
      "readme",
      "explain",
    ];
    for (const cmd of commands) {
      expect(COMMAND_DEFAULTS[cmd]).toBeDefined();
      expect(COMMAND_DEFAULTS[cmd].model).toBeTruthy();
      expect(typeof COMMAND_DEFAULTS[cmd].temperature).toBe("number");
    }
  });

  it("uses low temperature for deterministic tasks", () => {
    expect(COMMAND_DEFAULTS.git.temperature).toBe(0);
    expect(COMMAND_DEFAULTS.review.temperature).toBeLessThanOrEqual(0.2);
  });

  it("uses high temperature for creative tasks", () => {
    expect(COMMAND_DEFAULTS.roast.temperature).toBeGreaterThanOrEqual(0.5);
  });
});

describe("resolveModel", () => {
  it("resolves known aliases", () => {
    const result = resolveModel("claude-sonnet");
    expect(result.id).toBe("claude-sonnet-4-20250514");
    expect(result.provider).toBe("anthropic");
  });

  it("resolves local: prefix to ollama", () => {
    const result = resolveModel("local:llama3.2");
    expect(result.provider).toBe("ollama");
    expect(result.id).toBe("llama3.2");
    expect(result.name).toBe("Ollama: llama3.2");
  });

  it("resolves ollama: prefix to ollama", () => {
    const result = resolveModel("ollama:mistral");
    expect(result.provider).toBe("ollama");
    expect(result.id).toBe("mistral");
  });

  it("resolves raw model IDs", () => {
    const result = resolveModel("claude-sonnet-4-20250514");
    expect(result.provider).toBe("anthropic");
    expect(result.name).toBe("Claude Sonnet");
  });

  it("throws for unknown models", () => {
    expect(() => resolveModel("nonexistent-model-xyz")).toThrow(
      /Unknown model/,
    );
  });
});
