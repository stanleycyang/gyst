import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../src/core/ai.js", () => ({
  callAi: vi.fn(),
}));
vi.mock("../../src/core/context.js", () => ({
  getProjectContext: vi.fn(() => ({
    name: "test",
    type: "nodejs",
    language: "TypeScript",
    dependencies: [],
    devDependencies: [],
    scripts: {},
    fileTree: "",
    hasTests: false,
    hasCi: false,
  })),
}));
vi.mock("../../src/ui/spinner.js", () => ({
  showSpinner: vi.fn(() => ({ stop: vi.fn(), updateText: vi.fn() })),
}));
vi.mock("../../src/ui/box.js", () => ({
  drawBox: vi.fn(() => "[BOX]"),
}));

let readlineAnswer = "Y";
vi.mock("node:readline", () => ({
  createInterface: vi.fn(() => ({
    question: vi.fn((_prompt: string, cb: (answer: string) => void) =>
      cb(readlineAnswer),
    ),
    close: vi.fn(),
  })),
}));

const { callAi } = await import("../../src/core/ai.js");
const { reviewCommand } = await import("../../src/cli/commands/review.js");
const mockCallAi = vi.mocked(callAi);

describe("reviewCommand", () => {
  let testDir: string;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(process, "exit").mockImplementation((code) => {
      throw new Error(`process.exit(${code})`);
    });
    testDir = join(tmpdir(), `gyst-test-review-${Date.now()}`);
    mkdirSync(testDir, { recursive: true });
    readlineAnswer = "Y";
  });

  afterEach(() => {
    rmSync(testDir, { recursive: true, force: true });
  });

  it("reviews a single file and displays findings", async () => {
    const filePath = join(testDir, "test.ts");
    writeFileSync(filePath, 'const x = "hello";\nconsole.log(x);\n');

    mockCallAi.mockResolvedValue(
      JSON.stringify({
        summary: "Looks good overall.",
        findings: [
          {
            id: 1,
            severity: "suggestion",
            title: "Use const assertion",
            description: "Add const assertion for type narrowing",
            file: "test.ts",
            startLine: 1,
            endLine: 1,
            currentCode: 'const x = "hello"',
            suggestedCode: 'const x = "hello" as const',
          },
        ],
      }),
    );

    await reviewCommand(filePath, {});
    expect(mockCallAi).toHaveBeenCalledWith(
      expect.objectContaining({ commandName: "review" }),
    );
  });

  it("reviews a directory", async () => {
    writeFileSync(join(testDir, "a.ts"), "const a = 1;");
    writeFileSync(join(testDir, "b.ts"), "const b = 2;");

    mockCallAi.mockResolvedValue(
      JSON.stringify({ summary: "Clean code.", findings: [] }),
    );

    await reviewCommand(testDir, {});
    expect(mockCallAi).toHaveBeenCalled();
  });

  it("exits when target does not exist", async () => {
    await expect(
      reviewCommand("/nonexistent/path/xyz", {}),
    ).rejects.toThrow("process.exit(1)");
  });

  it("filters by severity", async () => {
    const filePath = join(testDir, "test.ts");
    writeFileSync(filePath, "const x = 1;");

    mockCallAi.mockResolvedValue(
      JSON.stringify({
        summary: "Has issues.",
        findings: [
          {
            id: 1,
            severity: "critical",
            title: "Bug",
            description: "Critical bug",
            file: "test.ts",
            startLine: 1,
            endLine: 1,
            currentCode: "",
            suggestedCode: "",
          },
          {
            id: 2,
            severity: "nitpick",
            title: "Style",
            description: "Minor style",
            file: "test.ts",
            startLine: 1,
            endLine: 1,
            currentCode: "",
            suggestedCode: "",
          },
        ],
      }),
    );

    await reviewCommand(filePath, { severity: "warning" });
    expect(mockCallAi).toHaveBeenCalled();
  });

  it("shows ship-it message when no findings", async () => {
    const filePath = join(testDir, "clean.ts");
    writeFileSync(filePath, "export const clean = true;");

    mockCallAi.mockResolvedValue(
      JSON.stringify({ summary: "Perfect code.", findings: [] }),
    );

    await reviewCommand(filePath, {});
    const logCalls = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logCalls).toContain("Ship it");
  });

  it("handles AI error gracefully", async () => {
    const filePath = join(testDir, "test.ts");
    writeFileSync(filePath, "const x = 1;");

    mockCallAi.mockRejectedValue(new Error("AI failed"));

    await expect(reviewCommand(filePath, {})).rejects.toThrow(
      "process.exit(1)",
    );
  });

  it("displays severity icons correctly", async () => {
    const filePath = join(testDir, "test.ts");
    writeFileSync(filePath, "const x = 1;\nconst y = 2;\n");

    mockCallAi.mockResolvedValue(
      JSON.stringify({
        summary: "Issues found",
        findings: [
          {
            id: 1,
            severity: "critical",
            title: "Critical Bug",
            description: "desc",
            file: "test.ts",
            startLine: 1,
            endLine: 1,
            currentCode: "const x = 1",
            suggestedCode: "const x = 1 as const",
          },
          {
            id: 2,
            severity: "warning",
            title: "Warning Issue",
            description: "desc",
            file: "test.ts",
            startLine: 2,
            endLine: 2,
            currentCode: "",
            suggestedCode: "",
          },
        ],
      }),
    );

    await reviewCommand(filePath, {});
    const logs = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logs).toContain("Critical Bug");
    expect(logs).toContain("Warning Issue");
  });

  it("shows fixable count tip when not using --fix", async () => {
    const filePath = join(testDir, "test.ts");
    writeFileSync(filePath, "const x = 1;");

    mockCallAi.mockResolvedValue(
      JSON.stringify({
        summary: "Issues found",
        findings: [
          {
            id: 1,
            severity: "suggestion",
            title: "Improve",
            description: "desc",
            file: "test.ts",
            startLine: 1,
            endLine: 1,
            currentCode: "const x = 1",
            suggestedCode: "const x = 1 as const",
          },
        ],
      }),
    );

    await reviewCommand(filePath, {});
    const logs = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logs).toContain("--fix");
  });

  it("applies fixes with --fix flag", async () => {
    const relPath = "fixable.ts";
    const filePath = join(testDir, relPath);
    writeFileSync(filePath, 'var x = "hello";\nconsole.log(x);\n');

    mockCallAi.mockResolvedValue(
      JSON.stringify({
        summary: "Has fixable issue",
        findings: [
          {
            id: 1,
            severity: "warning",
            title: "Use const",
            description: "Use const instead of var",
            file: relPath,
            startLine: 1,
            endLine: 1,
            currentCode: 'var x = "hello"',
            suggestedCode: 'const x = "hello"',
          },
        ],
      }),
    );

    // Mock cwd to testDir
    const origCwd = process.cwd;
    process.cwd = () => testDir;
    readlineAnswer = "Y";

    await reviewCommand(filePath, { fix: true });

    process.cwd = origCwd;

    const updated = readFileSync(filePath, "utf-8");
    expect(updated).toContain('const x = "hello"');
    expect(updated).not.toContain('var x = "hello"');
  });

  it("handles user declining fixes", async () => {
    const relPath = "fixable2.ts";
    const filePath = join(testDir, relPath);
    writeFileSync(filePath, "var y = 1;");

    mockCallAi.mockResolvedValue(
      JSON.stringify({
        summary: "Has fixable issue",
        findings: [
          {
            id: 1,
            severity: "warning",
            title: "Use const",
            description: "desc",
            file: relPath,
            startLine: 1,
            endLine: 1,
            currentCode: "var y = 1",
            suggestedCode: "const y = 1",
          },
        ],
      }),
    );

    const origCwd = process.cwd;
    process.cwd = () => testDir;
    readlineAnswer = "n";

    await reviewCommand(filePath, { fix: true });

    process.cwd = origCwd;

    const unchanged = readFileSync(filePath, "utf-8");
    expect(unchanged).toContain("var y = 1");
  });

  it("outputs JSON when --json flag is set", async () => {
    const filePath = join(testDir, "test.ts");
    writeFileSync(filePath, "const x = 1;");

    mockCallAi.mockResolvedValue(
      JSON.stringify({
        summary: "Has issue.",
        findings: [
          {
            id: 1,
            severity: "nitpick",
            title: "Naming",
            description: "Better name",
            file: "test.ts",
            startLine: 1,
            endLine: 1,
            currentCode: "",
            suggestedCode: "",
          },
        ],
      }),
    );

    await reviewCommand(filePath, { json: true });
    const logs = vi.mocked(console.log).mock.calls.flat().join("\n");
    expect(logs).toContain("summary");
    expect(logs).toContain("findings");
  });

  it("handles no reviewable files in directory", async () => {
    // Create dir with only non-reviewable files
    const subDir = join(testDir, "empty-dir");
    mkdirSync(subDir);
    writeFileSync(join(subDir, "readme.md"), "# Hello");

    await expect(reviewCommand(subDir, {})).rejects.toThrow("process.exit(1)");
  });
});
