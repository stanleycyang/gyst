import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("../../src/core/ai.js", () => ({
  callAi: vi.fn(),
}));
vi.mock("../../src/core/context.js", () => ({
  getProjectContext: vi.fn(() => ({
    name: "test",
    type: "nodejs",
    language: "TypeScript",
    framework: undefined,
    packageManager: "pnpm",
    hasTests: false,
    hasCi: false,
    dependencies: [],
    devDependencies: [],
    scripts: {},
    fileTree: "",
  })),
}));
vi.mock("../../src/ui/spinner.js", () => ({
  showSpinner: vi.fn(() => ({ stop: vi.fn(), updateText: vi.fn() })),
}));

const { callAi } = await import("../../src/core/ai.js");
const { wtfCommand } = await import("../../src/cli/commands/wtf.js");
const mockCallAi = vi.mocked(callAi);

describe("wtfCommand", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(process.stdout, "write").mockImplementation(() => true);
  });

  it("explains an error with streaming output", async () => {
    mockCallAi.mockImplementation(async (opts) => {
      if (opts.onToken) {
        opts.onToken("The error means ");
        opts.onToken("your file is missing.");
      }
      return "The error means your file is missing.";
    });

    await wtfCommand("ENOENT: no such file", {});
    expect(mockCallAi).toHaveBeenCalledWith(
      expect.objectContaining({
        commandName: "wtf",
        stream: true,
      }),
    );
  });

  it("truncates long error messages in display", async () => {
    const longError = "x".repeat(300);
    mockCallAi.mockResolvedValue("Explanation");

    await wtfCommand(longError, {});
    const logCalls = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logCalls).toContain("...");
  });

  it("passes the error message to the AI", async () => {
    mockCallAi.mockResolvedValue("Fix it");

    await wtfCommand("TypeError: undefined is not a function", {});
    expect(mockCallAi).toHaveBeenCalledWith(
      expect.objectContaining({
        prompt: expect.stringContaining("TypeError: undefined is not a function"),
      }),
    );
  });
});
