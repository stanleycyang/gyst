import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

// Mock all provider SDKs
vi.mock("@ai-sdk/anthropic", () => ({
  createAnthropic: vi.fn(() => vi.fn(() => "mock-anthropic-model")),
}));
vi.mock("@ai-sdk/openai", () => ({
  createOpenAI: vi.fn(() => vi.fn(() => "mock-openai-model")),
}));
vi.mock("@ai-sdk/google", () => ({
  createGoogleGenerativeAI: vi.fn(() => vi.fn(() => "mock-google-model")),
}));
vi.mock("ollama-ai-provider", () => ({
  createOllama: vi.fn(() => vi.fn(() => "mock-ollama-model")),
}));

// Mock generateText and streamText
vi.mock("ai", () => ({
  generateText: vi.fn(async () => ({ text: "mock AI response" })),
  streamText: vi.fn(async () => ({
    textStream: (async function* () {
      yield "chunk1";
      yield "chunk2";
    })(),
  })),
}));

// Mock config
vi.mock("../../src/storage/config.js", () => ({
  getConfig: vi.fn(() => ({})),
}));

const { callAi } = await import("../../src/core/ai.js");
const { generateText, streamText } = await import("ai");
const { createAnthropic } = await import("@ai-sdk/anthropic");
const { createOpenAI } = await import("@ai-sdk/openai");
const { createGoogleGenerativeAI } = await import("@ai-sdk/google");
const { createOllama } = await import("ollama-ai-provider");
const { getConfig } = await import("../../src/storage/config.js");

describe("callAi", () => {
  const savedEnv: Record<string, string | undefined> = {};

  beforeEach(() => {
    vi.clearAllMocks();
    // Save and set all env keys
    for (const key of [
      "ANTHROPIC_API_KEY",
      "OPENAI_API_KEY",
      "GOOGLE_GENERATIVE_AI_API_KEY",
      "GROQ_API_KEY",
      "DEEPSEEK_API_KEY",
      "OLLAMA_BASE_URL",
    ]) {
      savedEnv[key] = process.env[key];
    }
    process.env.ANTHROPIC_API_KEY = "test-ant-key";
    process.env.OPENAI_API_KEY = "test-oai-key";
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = "test-google-key";
    process.env.GROQ_API_KEY = "test-groq-key";
    process.env.DEEPSEEK_API_KEY = "test-ds-key";
  });

  afterEach(() => {
    // Restore env
    for (const [key, val] of Object.entries(savedEnv)) {
      if (val === undefined) delete process.env[key];
      else process.env[key] = val;
    }
  });

  it("calls generateText for non-streaming requests", async () => {
    const result = await callAi({
      system: "You are a test bot",
      prompt: "Say hello",
      options: { model: "claude-sonnet" },
      commandName: "git",
    });
    expect(result).toBe("mock AI response");
    expect(generateText).toHaveBeenCalled();
  });

  it("calls streamText for streaming requests", async () => {
    const tokens: string[] = [];
    const result = await callAi({
      system: "You are a test bot",
      prompt: "Say hello",
      options: { model: "claude-sonnet" },
      commandName: "roast",
      stream: true,
      onToken: (token) => tokens.push(token),
    });
    expect(result).toBe("chunk1chunk2");
    expect(tokens).toEqual(["chunk1", "chunk2"]);
    expect(streamText).toHaveBeenCalled();
  });

  it("uses command defaults for temperature", async () => {
    await callAi({
      system: "test",
      prompt: "test",
      options: { model: "claude-sonnet" },
      commandName: "git",
    });
    expect(generateText).toHaveBeenCalledWith(
      expect.objectContaining({ temperature: 0 }),
    );
  });

  it("allows temperature override via options", async () => {
    await callAi({
      system: "test",
      prompt: "test",
      options: { model: "claude-sonnet", temperature: 0.5 },
      commandName: "git",
    });
    expect(generateText).toHaveBeenCalledWith(
      expect.objectContaining({ temperature: 0.5 }),
    );
  });

  it("uses default model when none specified", async () => {
    await callAi({
      system: "test",
      prompt: "test",
      options: {},
      commandName: "git",
    });
    expect(generateText).toHaveBeenCalled();
    expect(createAnthropic).toHaveBeenCalled();
  });

  it("overrides to ollama when --local is set", async () => {
    await callAi({
      system: "test",
      prompt: "test",
      options: { local: true },
      commandName: "git",
    });
    expect(createOllama).toHaveBeenCalled();
  });

  it("passes system and prompt to the AI call", async () => {
    await callAi({
      system: "Be helpful",
      prompt: "Hello world",
      options: { model: "claude-sonnet" },
      commandName: "git",
    });
    expect(generateText).toHaveBeenCalledWith(
      expect.objectContaining({
        system: "Be helpful",
        prompt: "Hello world",
      }),
    );
  });

  it("uses maxTokens from options", async () => {
    await callAi({
      system: "test",
      prompt: "test",
      options: { model: "claude-sonnet", maxTokens: 4096 },
      commandName: "review",
    });
    expect(generateText).toHaveBeenCalledWith(
      expect.objectContaining({ maxOutputTokens: 4096 }),
    );
  });

  it("defaults maxTokens to 2048", async () => {
    await callAi({
      system: "test",
      prompt: "test",
      options: { model: "claude-sonnet" },
      commandName: "review",
    });
    expect(generateText).toHaveBeenCalledWith(
      expect.objectContaining({ maxOutputTokens: 2048 }),
    );
  });

  // Provider-specific tests
  it("uses OpenAI provider for gpt-4o", async () => {
    await callAi({
      system: "test",
      prompt: "test",
      options: { model: "gpt-4o" },
      commandName: "git",
    });
    expect(createOpenAI).toHaveBeenCalledWith(
      expect.objectContaining({ apiKey: "test-oai-key" }),
    );
  });

  it("uses Google provider for gemini-pro", async () => {
    await callAi({
      system: "test",
      prompt: "test",
      options: { model: "gemini-pro" },
      commandName: "git",
    });
    expect(createGoogleGenerativeAI).toHaveBeenCalledWith(
      expect.objectContaining({ apiKey: "test-google-key" }),
    );
  });

  it("uses Groq provider for llama3", async () => {
    await callAi({
      system: "test",
      prompt: "test",
      options: { model: "llama3" },
      commandName: "git",
    });
    expect(createOpenAI).toHaveBeenCalledWith(
      expect.objectContaining({
        apiKey: "test-groq-key",
        baseURL: "https://api.groq.com/openai/v1",
      }),
    );
  });

  it("uses DeepSeek provider for deepseek", async () => {
    await callAi({
      system: "test",
      prompt: "test",
      options: { model: "deepseek" },
      commandName: "git",
    });
    expect(createOpenAI).toHaveBeenCalledWith(
      expect.objectContaining({
        apiKey: "test-ds-key",
        baseURL: "https://api.deepseek.com",
      }),
    );
  });

  it("uses Ollama provider for local: prefix", async () => {
    await callAi({
      system: "test",
      prompt: "test",
      options: { model: "local:mistral" },
      commandName: "git",
    });
    expect(createOllama).toHaveBeenCalled();
  });

  it("throws when API key is missing", async () => {
    delete process.env.ANTHROPIC_API_KEY;
    vi.mocked(getConfig).mockReturnValue({});

    await expect(
      callAi({
        system: "test",
        prompt: "test",
        options: { model: "claude-sonnet" },
        commandName: "git",
      }),
    ).rejects.toThrow(/API key not set/);
  });

  it("throws for missing OpenAI key", async () => {
    delete process.env.OPENAI_API_KEY;
    vi.mocked(getConfig).mockReturnValue({});

    await expect(
      callAi({
        system: "test",
        prompt: "test",
        options: { model: "gpt-4o" },
        commandName: "git",
      }),
    ).rejects.toThrow(/OpenAI API key not set/);
  });

  it("throws for missing Google key", async () => {
    delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    vi.mocked(getConfig).mockReturnValue({});

    await expect(
      callAi({
        system: "test",
        prompt: "test",
        options: { model: "gemini-pro" },
        commandName: "git",
      }),
    ).rejects.toThrow(/Google AI key not set/);
  });

  it("throws for missing Groq key", async () => {
    delete process.env.GROQ_API_KEY;
    vi.mocked(getConfig).mockReturnValue({});

    await expect(
      callAi({
        system: "test",
        prompt: "test",
        options: { model: "llama3" },
        commandName: "git",
      }),
    ).rejects.toThrow(/Groq API key not set/);
  });

  it("throws for missing DeepSeek key", async () => {
    delete process.env.DEEPSEEK_API_KEY;
    vi.mocked(getConfig).mockReturnValue({});

    await expect(
      callAi({
        system: "test",
        prompt: "test",
        options: { model: "deepseek" },
        commandName: "git",
      }),
    ).rejects.toThrow(/DeepSeek API key not set/);
  });

  it("falls back to config keys when env not set", async () => {
    delete process.env.ANTHROPIC_API_KEY;
    vi.mocked(getConfig).mockReturnValue({ keys: { anthropic: "config-key" } });

    await callAi({
      system: "test",
      prompt: "test",
      options: { model: "claude-sonnet" },
      commandName: "git",
    });
    expect(createAnthropic).toHaveBeenCalledWith(
      expect.objectContaining({ apiKey: "config-key" }),
    );
  });

  it("uses provider override from options", async () => {
    await callAi({
      system: "test",
      prompt: "test",
      options: { model: "claude-sonnet", provider: "openai" },
      commandName: "git",
    });
    expect(createOpenAI).toHaveBeenCalled();
  });

  it("uses default temperature for unknown command", async () => {
    await callAi({
      system: "test",
      prompt: "test",
      options: { model: "claude-sonnet" },
      commandName: "unknown-command",
    });
    expect(generateText).toHaveBeenCalledWith(
      expect.objectContaining({ temperature: 0.3 }),
    );
  });

  it("uses config defaultModel when no model option", async () => {
    vi.mocked(getConfig).mockReturnValue({ defaultModel: "gpt-4o" });
    process.env.OPENAI_API_KEY = "test-oai-key";

    await callAi({
      system: "test",
      prompt: "test",
      options: {},
      commandName: "git",
    });
    expect(createOpenAI).toHaveBeenCalled();
  });
});
