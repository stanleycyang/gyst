import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let testHome: string;

// Mock homedir before importing config
vi.mock("node:os", async () => {
  const actual = await vi.importActual<typeof import("node:os")>("node:os");
  return {
    ...actual,
    homedir: () => testHome,
  };
});

// Use resetModules to get fresh imports each time
describe("config storage", () => {
  beforeEach(() => {
    testHome = join(tmpdir(), `gyst-config-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    mkdirSync(testHome, { recursive: true });
    vi.resetModules();
  });

  afterEach(() => {
    rmSync(testHome, { recursive: true, force: true });
  });

  async function loadConfig() {
    return await import("../../src/storage/config.js");
  }

  it("returns empty config when no file exists", async () => {
    const { getConfig } = await loadConfig();
    expect(getConfig()).toEqual({});
  });

  it("saves and reads config", async () => {
    const { getConfig, saveConfig } = await loadConfig();
    saveConfig({ defaultModel: "gpt-4o" });
    const config = getConfig();
    expect(config.defaultModel).toBe("gpt-4o");
  });

  it("creates .gyst directory", async () => {
    const { saveConfig } = await loadConfig();
    saveConfig({});
    expect(existsSync(join(testHome, ".gyst"))).toBe(true);
  });

  it("saves formatted JSON", async () => {
    const { saveConfig } = await loadConfig();
    saveConfig({ defaultModel: "test" });
    const raw = readFileSync(join(testHome, ".gyst", "config.json"), "utf-8");
    expect(raw).toContain("\n");
    expect(JSON.parse(raw).defaultModel).toBe("test");
  });

  it("updateConfig merges into existing config", async () => {
    const { getConfig, saveConfig, updateConfig } = await loadConfig();
    saveConfig({ defaultModel: "gpt-4o", defaultProvider: "openai" });
    updateConfig({ defaultModel: "claude-sonnet" });
    const config = getConfig();
    expect(config.defaultModel).toBe("claude-sonnet");
    expect(config.defaultProvider).toBe("openai");
  });

  it("setApiKey stores key under the correct provider", async () => {
    const { getConfig, setApiKey } = await loadConfig();
    setApiKey("anthropic", "sk-test-key-123");
    const config = getConfig();
    expect(config.keys?.anthropic).toBe("sk-test-key-123");
  });

  it("setApiKey preserves existing keys", async () => {
    const { getConfig, setApiKey } = await loadConfig();
    setApiKey("anthropic", "sk-ant-123");
    setApiKey("openai", "sk-oai-456");
    const config = getConfig();
    expect(config.keys?.anthropic).toBe("sk-ant-123");
    expect(config.keys?.openai).toBe("sk-oai-456");
  });

  it("hasAnyApiKey returns false when no keys set", async () => {
    const { hasAnyApiKey } = await loadConfig();
    expect(hasAnyApiKey()).toBe(false);
  });

  it("hasAnyApiKey returns true when a key is set", async () => {
    const { hasAnyApiKey, setApiKey } = await loadConfig();
    setApiKey("anthropic", "sk-test");
    expect(hasAnyApiKey()).toBe(true);
  });

  it("handles corrupted config file gracefully", async () => {
    const { writeFileSync } = await import("node:fs");
    mkdirSync(join(testHome, ".gyst"), { recursive: true });
    writeFileSync(join(testHome, ".gyst", "config.json"), "not valid json {{{");
    const { getConfig } = await loadConfig();
    expect(getConfig()).toEqual({});
  });
});
