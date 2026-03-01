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
const { explainCommand } = await import(
  "../../src/cli/commands/explain.js"
);
const mockCallAi = vi.mocked(callAi);

describe("explainCommand", () => {
  let testDir: string;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(process.stdout, "write").mockImplementation(() => true);
    vi.spyOn(process, "exit").mockImplementation((code) => {
      throw new Error(`process.exit(${code})`);
    });
    testDir = join(tmpdir(), `gyst-test-explain-${Date.now()}`);
    mkdirSync(testDir, { recursive: true });
  });

  afterEach(() => {
    rmSync(testDir, { recursive: true, force: true });
  });

  it("explains a single file", async () => {
    const filePath = join(testDir, "code.ts");
    writeFileSync(
      filePath,
      'export function add(a: number, b: number) { return a + b; }',
    );

    mockCallAi.mockImplementation(async (opts) => {
      if (opts.onToken) opts.onToken("This function adds two numbers.");
      return "This function adds two numbers.";
    });

    await explainCommand(filePath, {});
    expect(mockCallAi).toHaveBeenCalledWith(
      expect.objectContaining({
        commandName: "explain",
        stream: true,
      }),
    );
  });

  it("explains a directory", async () => {
    writeFileSync(join(testDir, "a.ts"), "const a = 1;");
    writeFileSync(join(testDir, "b.ts"), "const b = 2;");

    mockCallAi.mockResolvedValue("This directory contains...");

    await explainCommand(testDir, {});
    expect(mockCallAi).toHaveBeenCalled();
  });

  it("exits when target not found", async () => {
    await expect(explainCommand("/nonexistent/file.ts", {})).rejects.toThrow(
      "process.exit(1)",
    );
  });

  it("truncates very large files", async () => {
    const filePath = join(testDir, "big.ts");
    writeFileSync(filePath, "x".repeat(60000));

    mockCallAi.mockResolvedValue("Large file explanation");

    await explainCommand(filePath, {});
    expect(mockCallAi).toHaveBeenCalledWith(
      expect.objectContaining({
        prompt: expect.stringContaining("truncated"),
      }),
    );
  });
});
