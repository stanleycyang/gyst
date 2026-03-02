import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("@ai-sdk/anthropic", () => ({
  createAnthropic: vi.fn(() => vi.fn(() => "mock-model")),
}));
vi.mock("@ai-sdk/openai", () => ({
  createOpenAI: vi.fn(() => vi.fn(() => "mock-model")),
}));
vi.mock("@ai-sdk/google", () => ({
  createGoogleGenerativeAI: vi.fn(() => vi.fn(() => "mock-model")),
}));
vi.mock("ollama-ai-provider", () => ({
  createOllama: vi.fn(() => vi.fn(() => "mock-model")),
}));
vi.mock("ai", () => ({
  generateText: vi.fn(async () => ({ text: "OK" })),
}));

const { validateApiKey } = await import("../../src/core/validate-key.js");
const { generateText } = await import("ai");
const mockGenerateText = vi.mocked(generateText);

describe("validateApiKey", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns valid for a working Anthropic key", async () => {
    mockGenerateText.mockResolvedValue({ text: "OK" } as never);
    const result = await validateApiKey("anthropic", "sk-valid-key");
    expect(result.valid).toBe(true);
  });

  it("returns valid for a working OpenAI key", async () => {
    mockGenerateText.mockResolvedValue({ text: "OK" } as never);
    const result = await validateApiKey("openai", "sk-valid-key");
    expect(result.valid).toBe(true);
  });

  it("returns valid for a working Google key", async () => {
    mockGenerateText.mockResolvedValue({ text: "OK" } as never);
    const result = await validateApiKey("google", "AI-valid-key");
    expect(result.valid).toBe(true);
  });

  it("returns invalid for 401 errors", async () => {
    mockGenerateText.mockRejectedValue(new Error("401 Unauthorized"));
    const result = await validateApiKey("anthropic", "sk-bad-key");
    expect(result.valid).toBe(false);
    expect(result.error).toContain("Invalid API key");
  });

  it("returns valid for rate-limited keys (429)", async () => {
    mockGenerateText.mockRejectedValue(new Error("429 rate limit exceeded"));
    const result = await validateApiKey("openai", "sk-valid-key");
    expect(result.valid).toBe(true);
  });

  it("returns error for unknown providers", async () => {
    const result = await validateApiKey("unknown" as never, "key");
    expect(result.valid).toBe(false);
  });

  it("validates Ollama by checking connectivity", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ models: [] }),
    });
    vi.stubGlobal("fetch", mockFetch);

    const result = await validateApiKey("ollama", "", "http://localhost:11434");
    expect(result.valid).toBe(true);
    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:11434/api/tags",
    );

    vi.unstubAllGlobals();
  });

  it("returns error when Ollama is not reachable", async () => {
    const mockFetch = vi.fn().mockRejectedValue(new Error("ECONNREFUSED"));
    vi.stubGlobal("fetch", mockFetch);

    const result = await validateApiKey("ollama", "");
    expect(result.valid).toBe(false);
    expect(result.error).toContain("Cannot connect");

    vi.unstubAllGlobals();
  });

  it("validates Groq keys", async () => {
    mockGenerateText.mockResolvedValue({ text: "OK" } as never);
    const result = await validateApiKey("groq", "gsk-valid-key");
    expect(result.valid).toBe(true);
  });

  it("validates DeepSeek keys", async () => {
    mockGenerateText.mockResolvedValue({ text: "OK" } as never);
    const result = await validateApiKey("deepseek", "sk-valid-key");
    expect(result.valid).toBe(true);
  });
});
