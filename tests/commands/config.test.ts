import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("../../src/storage/config.js", () => ({
  getConfig: vi.fn(() => ({
    defaultModel: "gpt-4o",
    defaultProvider: "openai",
    keys: { openai: "sk-test-key-1234567890" },
    preferences: { roastSeverity: "brutal", standupDays: 3 },
  })),
  saveConfig: vi.fn(),
  setApiKey: vi.fn(),
}));

const { getConfig, saveConfig, setApiKey } = await import(
  "../../src/storage/config.js"
);
const { configCommand } = await import(
  "../../src/cli/commands/config.js"
);

const mockSaveConfig = vi.mocked(saveConfig);
const mockSetApiKey = vi.mocked(setApiKey);

describe("configCommand", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "log").mockImplementation(() => {});
  });

  it("shows config with 'show' action", async () => {
    await configCommand("show", [], {});
    const logCalls = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logCalls).toContain("Configuration");
    expect(logCalls).toContain("gpt-4o");
  });

  it("shows config with no action", async () => {
    await configCommand(undefined, [], {});
    const logCalls = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logCalls).toContain("Configuration");
  });

  it("sets an API key", async () => {
    await configCommand("set", ["key", "anthropic", "sk-ant-123"], {});
    expect(mockSetApiKey).toHaveBeenCalledWith("anthropic", "sk-ant-123");
  });

  it("sets default model", async () => {
    await configCommand("set", ["model", "claude-opus"], {});
    expect(mockSaveConfig).toHaveBeenCalledWith(
      expect.objectContaining({ defaultModel: "claude-opus" }),
    );
  });

  it("sets default provider", async () => {
    await configCommand("set", ["provider", "google"], {});
    expect(mockSaveConfig).toHaveBeenCalledWith(
      expect.objectContaining({ defaultProvider: "google" }),
    );
  });

  it("sets preference", async () => {
    await configCommand(
      "set",
      ["preference", "roastSeverity", "gentle"],
      {},
    );
    expect(mockSaveConfig).toHaveBeenCalled();
  });

  it("resets config", async () => {
    await configCommand("reset", [], {});
    expect(mockSaveConfig).toHaveBeenCalledWith({});
  });

  it("handles unknown action", async () => {
    await configCommand("unknown", [], {});
    const logCalls = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logCalls).toContain("Unknown config action");
  });

  it("handles set with insufficient args", async () => {
    await configCommand("set", [], {});
    const logCalls = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logCalls).toContain("Usage");
  });

  it("handles set key with insufficient args", async () => {
    await configCommand("set", ["key"], {});
    const logCalls = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logCalls).toContain("Usage");
  });

  it("handles unknown set type", async () => {
    await configCommand("set", ["unknown", "value"], {});
    const logCalls = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logCalls).toContain("Unknown config type");
  });

  it("shows available models", async () => {
    await configCommand("show", [], {});
    const logCalls = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logCalls).toContain("Available Models");
    expect(logCalls).toContain("anthropic");
    expect(logCalls).toContain("openai");
  });

  it("masks API keys in display", async () => {
    await configCommand("show", [], {});
    const logCalls = vi.mocked(console.log).mock.calls.flat().join(" ");
    // Should show masked key, not full key
    expect(logCalls).toContain("...");
    expect(logCalls).not.toContain("sk-test-key-1234567890");
  });

  it("shows preferences when set", async () => {
    await configCommand("show", [], {});
    const logCalls = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logCalls).toContain("Preferences");
    expect(logCalls).toContain("brutal");
    expect(logCalls).toContain("3");
  });

  it("sets standupDays preference", async () => {
    await configCommand("set", ["preference", "standupDays", "5"], {});
    expect(mockSaveConfig).toHaveBeenCalled();
  });

  it("sets gitAutoExecute preference", async () => {
    await configCommand("set", ["preference", "gitAutoExecute", "true"], {});
    expect(mockSaveConfig).toHaveBeenCalled();
  });

  it("handles set preference with insufficient args", async () => {
    await configCommand("set", ["preference"], {});
    const logCalls = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logCalls).toContain("Usage");
  });
});
