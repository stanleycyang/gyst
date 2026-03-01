import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../src/core/ai.js", () => ({
  callAi: vi.fn(),
}));
vi.mock("../../src/ui/spinner.js", () => ({
  showSpinner: vi.fn(() => ({ stop: vi.fn(), updateText: vi.fn() })),
}));

const { callAi } = await import("../../src/core/ai.js");
const { roastCommand } = await import("../../src/cli/commands/roast.js");
const mockCallAi = vi.mocked(callAi);

describe("roastCommand", () => {
  let testDir: string;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(process.stdout, "write").mockImplementation(() => true);
    vi.spyOn(process, "exit").mockImplementation((code) => {
      throw new Error(`process.exit(${code})`);
    });
    testDir = join(tmpdir(), `gyst-test-roast-${Date.now()}`);
    mkdirSync(testDir, { recursive: true });
  });

  afterEach(() => {
    rmSync(testDir, { recursive: true, force: true });
  });

  it("roasts a file with streaming output", async () => {
    const filePath = join(testDir, "bad.ts");
    writeFileSync(filePath, 'var x = "hello";\neval(x);\n');

    // Simulate streaming by calling onToken
    mockCallAi.mockImplementation(async (opts) => {
      if (opts.onToken) {
        opts.onToken("Your code is ");
        opts.onToken("terrible 🔥");
      }
      return "Your code is terrible 🔥";
    });

    await roastCommand(filePath, {});
    expect(mockCallAi).toHaveBeenCalledWith(
      expect.objectContaining({
        commandName: "roast",
        stream: true,
      }),
    );
  });

  it("accepts severity option", async () => {
    const filePath = join(testDir, "code.ts");
    writeFileSync(filePath, "const x = 1;");

    mockCallAi.mockResolvedValue("Mild roast");

    await roastCommand(filePath, { severity: "brutal" });
    // The callAi should have roast prompt with brutal severity
    expect(mockCallAi).toHaveBeenCalled();
    const logCalls = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logCalls).toContain("BRUTAL");
  });

  it("exits when file not found", async () => {
    await expect(roastCommand("/nonexistent/xyz.ts", {})).rejects.toThrow(
      "process.exit(1)",
    );
  });

  it("roasts a directory", async () => {
    writeFileSync(join(testDir, "a.ts"), "const a = 1;");
    writeFileSync(join(testDir, "b.ts"), "const b = 2;");

    mockCallAi.mockResolvedValue("Directory roast");

    await roastCommand(testDir, {});
    expect(mockCallAi).toHaveBeenCalled();
  });
});
