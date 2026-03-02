import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("../../src/core/validate-key.js", () => ({
  validateApiKey: vi.fn(),
}));

let mockConfigState: Record<string, unknown> = {};
vi.mock("../../src/storage/config.js", () => ({
  getConfig: vi.fn(() => mockConfigState),
  saveConfig: vi.fn((config: Record<string, unknown>) => {
    mockConfigState = config;
  }),
  updateConfig: vi.fn((updates: Record<string, unknown>) => {
    mockConfigState = { ...mockConfigState, ...updates };
  }),
  setApiKey: vi.fn((provider: string, key: string) => {
    if (!mockConfigState.keys) mockConfigState.keys = {};
    (mockConfigState.keys as Record<string, string>)[provider] = key;
  }),
  hasAnyApiKey: vi.fn(() => false),
}));
vi.mock("../../src/ui/spinner.js", () => ({
  showSpinner: vi.fn(() => ({ stop: vi.fn(), updateText: vi.fn() })),
}));
vi.mock("../../src/ui/box.js", () => ({
  drawBox: vi.fn(
    (opts: { title: string; content: string }) =>
      `[BOX title="${opts.title}": ${opts.content}]`,
  ),
}));

// Track prompt calls in order
const promptResponses: string[] = [];
let promptIndex = 0;
vi.mock("../../src/ui/prompt.js", () => ({
  askChoice: vi.fn(async () => {
    return promptResponses[promptIndex++] || "anthropic";
  }),
  askInput: vi.fn(async () => {
    return promptResponses[promptIndex++] || "medium";
  }),
  askConfirm: vi.fn(async () => {
    const val = promptResponses[promptIndex++];
    if (val === undefined) return false;
    return val === "true";
  }),
  askMaskedInput: vi.fn(async () => {
    return promptResponses[promptIndex++] || "sk-test-key";
  }),
}));

const { setupCommand } = await import("../../src/cli/commands/setup.js");
const { validateApiKey } = await import("../../src/core/validate-key.js");
const { setApiKey } = await import("../../src/storage/config.js");

const mockValidateApiKey = vi.mocked(validateApiKey);
const mockSetApiKey = vi.mocked(setApiKey);

class ExitError extends Error {
  code: number;
  constructor(code: number) {
    super(`process.exit(${code})`);
    this.code = code;
  }
}

describe("setupCommand", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(process, "exit").mockImplementation((code) => {
      throw new ExitError(code as number);
    });
    promptIndex = 0;
    promptResponses.length = 0;
    mockConfigState = {};
  });

  it("runs non-interactive setup with provider and key", async () => {
    await setupCommand({
      provider: "anthropic",
      key: "sk-test",
      nonInteractive: true,
    });
    expect(mockSetApiKey).toHaveBeenCalledWith("anthropic", "sk-test");
    const logs = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logs).toContain("Configured");
  });

  it("errors in non-interactive mode without provider", async () => {
    await expect(
      setupCommand({ nonInteractive: true }),
    ).rejects.toThrow(ExitError);
    expect(process.exit).toHaveBeenCalledWith(1);
  });

  it("errors in non-interactive mode without key for non-Ollama", async () => {
    await expect(
      setupCommand({ provider: "anthropic", nonInteractive: true }),
    ).rejects.toThrow(ExitError);
    expect(process.exit).toHaveBeenCalledWith(1);
  });

  it("runs interactive setup flow", async () => {
    // provider, key, model, roast severity, standup days, auto-execute, add another
    promptResponses.push(
      "anthropic",           // askChoice: provider
      "sk-ant-test-key-123", // askMaskedInput: API key
      "claude-sonnet",       // askChoice: model
      "medium",              // askInput: roast severity
      "1",                   // askInput: standup days
      "false",               // askConfirm: auto-execute
      "false",               // askConfirm: add another provider
    );

    mockValidateApiKey.mockResolvedValue({ valid: true });

    await setupCommand({});

    expect(mockSetApiKey).toHaveBeenCalledWith("anthropic", "sk-ant-test-key-123");
    const logs = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logs).toContain("Setup complete");
  });

  it("handles invalid key during interactive setup", async () => {
    promptResponses.push(
      "openai",    // askChoice: provider
      "bad-key",   // askMaskedInput: key
      "false",     // askConfirm: save anyway?
      // After `continue`, the loop asks for another provider...
      // Need to handle the continued loop
      "openai",    // askChoice: provider (2nd attempt)
      "good-key",  // askMaskedInput: key (2nd attempt)
      "gpt-4o",    // askChoice: model
      "medium",    // askInput: roast severity
      "1",         // askInput: standup days
      "false",     // askConfirm: auto-execute
      "false",     // askConfirm: add another
    );

    mockValidateApiKey
      .mockResolvedValueOnce({ valid: false, error: "Invalid API key" })
      .mockResolvedValueOnce({ valid: true });

    await setupCommand({});

    // First call shouldn't save, second should
    expect(mockSetApiKey).toHaveBeenCalledTimes(1);
    expect(mockSetApiKey).toHaveBeenCalledWith("openai", "good-key");
  });
});
