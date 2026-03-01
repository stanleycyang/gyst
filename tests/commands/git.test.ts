import { describe, expect, it, vi, beforeEach } from "vitest";

// Mock dependencies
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
const { getGitContext } = await import("../../src/core/git-context.js");
const { exec } = await import("../../src/utils/exec.js");
const { gitCommand } = await import("../../src/cli/commands/git.js");
const { drawBox } = await import("../../src/ui/box.js");

const mockCallAi = vi.mocked(callAi);
const mockGetGitContext = vi.mocked(getGitContext);
const mockExec = vi.mocked(exec);

class ExitError extends Error {
  code: number;
  constructor(code: number) {
    super(`process.exit(${code})`);
    this.code = code;
  }
}

const repoContext = {
  isRepo: true,
  currentBranch: "main",
  status: "",
  recentLog: "",
  stagedFiles: [],
  modifiedFiles: [],
  untrackedFiles: [],
  remotes: [],
  stashCount: 0,
  hasUncommittedChanges: false,
  lastCommitMessage: "",
  branchList: ["main"],
};

describe("gitCommand", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(process, "exit").mockImplementation((code) => {
      throw new ExitError(code as number);
    });
    readlineAnswer = "Y";
  });

  it("calls AI and executes the result", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockCallAi.mockResolvedValue(
      JSON.stringify({
        command: "git log -5 --oneline",
        explanation: "Show last 5 commits",
        isDestructive: false,
      }),
    );
    mockExec.mockResolvedValue("abc1234 commit 1\n");

    await gitCommand("show last 5 commits", {});
    expect(mockCallAi).toHaveBeenCalledWith(
      expect.objectContaining({ commandName: "git" }),
    );
    expect(mockExec).toHaveBeenCalledWith(
      "git log -5 --oneline",
      expect.anything(),
    );
  });

  it("exits when not in a git repo", async () => {
    mockGetGitContext.mockResolvedValue({ ...repoContext, isRepo: false });
    await expect(gitCommand("test", {})).rejects.toThrow(ExitError);
    expect(process.exit).toHaveBeenCalledWith(1);
  });

  it("handles AI failure gracefully", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockCallAi.mockRejectedValue(new Error("API error"));
    await expect(gitCommand("test", {})).rejects.toThrow(ExitError);
    expect(process.exit).toHaveBeenCalledWith(1);
  });

  it("displays destructive warning for dangerous commands", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockCallAi.mockResolvedValue(
      JSON.stringify({
        command: "git reset --hard HEAD~1",
        explanation: "Undo last commit and discard changes",
        isDestructive: true,
      }),
    );
    readlineAnswer = "yes";
    mockExec.mockResolvedValue("");

    await gitCommand("undo last commit hard", {});
    expect(drawBox).toHaveBeenCalledWith(
      expect.objectContaining({ borderColor: "red" }),
    );
    const logs = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logs).toContain("destructive");
  });

  it("displays alternatives when provided", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockCallAi.mockResolvedValue(
      JSON.stringify({
        command: "git stash",
        explanation: "Stash changes",
        isDestructive: false,
        alternatives: ["git stash pop", "git stash list"],
      }),
    );
    mockExec.mockResolvedValue("");

    await gitCommand("stash my changes", {});
    const logs = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logs).toContain("Alternatives");
    expect(logs).toContain("git stash pop");
  });

  it("does not execute when user declines", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockCallAi.mockResolvedValue(
      JSON.stringify({
        command: "git push",
        explanation: "Push to remote",
        isDestructive: false,
      }),
    );
    readlineAnswer = "n";

    await gitCommand("push", {});
    expect(mockExec).not.toHaveBeenCalled();
    const logs = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logs).toContain("not run");
  });

  it("requires 'yes' for destructive commands", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockCallAi.mockResolvedValue(
      JSON.stringify({
        command: "git reset --hard",
        explanation: "Reset",
        isDestructive: true,
      }),
    );
    readlineAnswer = "Y"; // Y is not "yes" for destructive

    await gitCommand("reset hard", {});
    expect(mockExec).not.toHaveBeenCalled();
  });

  it("handles exec failure when running command", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockCallAi.mockResolvedValue(
      JSON.stringify({
        command: "git push",
        explanation: "Push",
        isDestructive: false,
      }),
    );
    mockExec.mockRejectedValue(new Error("remote rejected"));

    await gitCommand("push", {});
    const logs = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logs).toContain("failed");
  });

  it("strips markdown fences from AI response", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockCallAi.mockResolvedValue(
      '```json\n{"command":"git status","explanation":"Show status","isDestructive":false}\n```',
    );
    mockExec.mockResolvedValue("nothing to commit");

    await gitCommand("status", {});
    expect(mockExec).toHaveBeenCalledWith("git status", expect.anything());
  });
});
