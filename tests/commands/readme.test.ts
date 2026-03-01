import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../src/core/ai.js", () => ({
  callAi: vi.fn(),
}));
vi.mock("../../src/core/context.js", () => ({
  getProjectContext: vi.fn(() => ({
    name: "test-project",
    type: "nodejs",
    language: "TypeScript",
    framework: undefined,
    packageManager: "pnpm",
    hasTests: true,
    hasCi: false,
    dependencies: ["express"],
    devDependencies: ["typescript"],
    scripts: { build: "tsc", test: "vitest" },
    fileTree: "src/\n  index.ts",
    entryPoint: undefined,
  })),
}));
vi.mock("../../src/ui/spinner.js", () => ({
  showSpinner: vi.fn(() => ({ stop: vi.fn(), updateText: vi.fn() })),
}));

const { callAi } = await import("../../src/core/ai.js");
const { readmeCommand } = await import("../../src/cli/commands/readme.js");
const mockCallAi = vi.mocked(callAi);

describe("readmeCommand", () => {
  let testDir: string;
  let origCwd: () => string;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "log").mockImplementation(() => {});
    testDir = join(tmpdir(), `gyst-test-readme-${Date.now()}`);
    mkdirSync(testDir, { recursive: true });
    origCwd = process.cwd;
    process.cwd = () => testDir;
  });

  afterEach(() => {
    process.cwd = origCwd;
    rmSync(testDir, { recursive: true, force: true });
  });

  it("generates README and writes to file", async () => {
    mockCallAi.mockResolvedValue("# Test Project\n\nA test project.");

    await readmeCommand({});
    const output = readFileSync(join(testDir, "README.md"), "utf-8");
    expect(output).toContain("# Test Project");
  });

  it("saves as README.generated.md when README.md exists", async () => {
    writeFileSync(join(testDir, "README.md"), "# Existing");
    mockCallAi.mockResolvedValue("# New README");

    await readmeCommand({});
    expect(existsSync(join(testDir, "README.generated.md"))).toBe(true);
  });

  it("supports dry-run mode", async () => {
    mockCallAi.mockResolvedValue("# Dry Run");

    await readmeCommand({ dryRun: true });
    expect(existsSync(join(testDir, "README.md"))).toBe(false);
  });

  it("supports custom output path", async () => {
    mockCallAi.mockResolvedValue("# Custom");
    const customPath = join(testDir, "CUSTOM.md");

    await readmeCommand({ output: customPath });
    expect(readFileSync(customPath, "utf-8")).toContain("# Custom");
  });

  it("passes style option to prompt", async () => {
    mockCallAi.mockResolvedValue("# Minimal");

    await readmeCommand({ style: "minimal", dryRun: true });
    expect(mockCallAi).toHaveBeenCalledWith(
      expect.objectContaining({
        prompt: expect.stringContaining("SHORT"),
      }),
    );
  });
});
