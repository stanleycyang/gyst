import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("../../src/core/ai.js", () => ({
  callAi: vi.fn(),
}));
vi.mock("../../src/core/git-context.js", () => ({
  getGitContext: vi.fn(),
}));
vi.mock("../../src/ui/spinner.js", () => ({
  showSpinner: vi.fn(() => ({ stop: vi.fn(), updateText: vi.fn() })),
}));
vi.mock("../../src/ui/box.js", () => ({
  drawBox: vi.fn((opts: { content: string }) => `[BOX: ${opts.content}]`),
}));
vi.mock("../../src/utils/exec.js", () => ({
  exec: vi.fn(),
}));

let choiceAnswer = "accept";
vi.mock("../../src/ui/prompt.js", () => ({
  askChoice: vi.fn(async () => choiceAnswer),
}));

const { callAi } = await import("../../src/core/ai.js");
const { getGitContext } = await import("../../src/core/git-context.js");
const { exec } = await import("../../src/utils/exec.js");
const { commitCommand } = await import("../../src/cli/commands/commit.js");

const mockCallAi = vi.mocked(callAi);
const mockGetGitContext = vi.mocked(getGitContext);
const mockExec = vi.mocked(exec);

const repoContext = {
  isRepo: true,
  currentBranch: "main",
  status: "M  src/index.ts",
  recentLog: "",
  stagedFiles: ["src/index.ts"],
  modifiedFiles: [],
  untrackedFiles: [],
  remotes: [],
  stashCount: 0,
  hasUncommittedChanges: true,
  lastCommitMessage: "",
  branchList: ["main"],
};

describe("commitCommand", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(process, "exit").mockImplementation(((code: number) => {
      throw new Error(`process.exit(${code})`);
    }) as never);
    choiceAnswer = "accept";
  });

  it("generates and accepts a commit message", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockExec
      .mockResolvedValueOnce("diff content here") // git diff --cached
      .mockResolvedValueOnce(" src/index.ts | 5 +++--") // git diff --cached --stat
      .mockResolvedValueOnce(""); // git commit

    mockCallAi.mockResolvedValue(
      JSON.stringify({
        subject: "feat: add new feature",
        body: "Implement the new feature",
      }),
    );

    await commitCommand({});
    expect(mockCallAi).toHaveBeenCalledWith(
      expect.objectContaining({ commandName: "commit" }),
    );
    // Verify git commit was called
    expect(mockExec).toHaveBeenCalledTimes(3);
  });

  it("shows message when nothing is staged", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockExec
      .mockResolvedValueOnce("") // git diff --cached (empty)
      .mockResolvedValueOnce(""); // git diff --cached --stat

    await commitCommand({});
    const logs = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logs).toContain("No staged changes");
  });

  it("cancels commit when user selects cancel", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockExec
      .mockResolvedValueOnce("diff content") // git diff --cached
      .mockResolvedValueOnce("file | 1 +"); // git diff --cached --stat

    mockCallAi.mockResolvedValue(
      JSON.stringify({ subject: "fix: something", body: "" }),
    );
    choiceAnswer = "cancel";

    await commitCommand({});
    const logs = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logs).toContain("cancelled");
    // git commit should NOT have been called
    expect(mockExec).toHaveBeenCalledTimes(2);
  });

  it("exits when not in a git repo", async () => {
    mockGetGitContext.mockResolvedValue({ ...repoContext, isRepo: false });
    await expect(commitCommand({})).rejects.toThrow("process.exit");
  });

  it("stages everything with --all flag", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockExec
      .mockResolvedValueOnce("") // git add -A
      .mockResolvedValueOnce("some diff") // git diff --cached
      .mockResolvedValueOnce("file | 1 +") // git diff --cached --stat
      .mockResolvedValueOnce(""); // git commit

    mockCallAi.mockResolvedValue(
      JSON.stringify({ subject: "chore: update", body: "" }),
    );

    await commitCommand({ all: true });
    expect(mockExec).toHaveBeenCalledWith("git add -A");
  });

  it("handles malformed AI response gracefully", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockExec
      .mockResolvedValueOnce("diff content")
      .mockResolvedValueOnce("file | 1 +")
      .mockResolvedValueOnce("");

    mockCallAi.mockResolvedValue("feat: fallback subject line\n\nsome body");

    await commitCommand({});
    // Should use raw response as subject
    const logs = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logs).toContain("feat: fallback subject line");
  });

  it("strips markdown fences from response", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockExec
      .mockResolvedValueOnce("diff content")
      .mockResolvedValueOnce("file | 1 +")
      .mockResolvedValueOnce("");

    mockCallAi.mockResolvedValue(
      '```json\n{"subject":"fix: strip fences","body":""}\n```',
    );

    await commitCommand({});
    const logs = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logs).toContain("fix: strip fences");
  });
});
