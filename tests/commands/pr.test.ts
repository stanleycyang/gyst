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
  drawBox: vi.fn(
    (opts: { title: string; content: string }) =>
      `[BOX title="${opts.title}": ${opts.content}]`,
  ),
}));
vi.mock("../../src/utils/exec.js", () => ({
  exec: vi.fn(),
}));

let confirmAnswer = false;
vi.mock("../../src/ui/prompt.js", () => ({
  askConfirm: vi.fn(async () => confirmAnswer),
}));

const { callAi } = await import("../../src/core/ai.js");
const { getGitContext } = await import("../../src/core/git-context.js");
const { exec } = await import("../../src/utils/exec.js");
const { prCommand } = await import("../../src/cli/commands/pr.js");

const mockCallAi = vi.mocked(callAi);
const mockGetGitContext = vi.mocked(getGitContext);
const mockExec = vi.mocked(exec);

const repoContext = {
  isRepo: true,
  currentBranch: "feature/auth",
  status: "",
  recentLog: "",
  stagedFiles: [],
  modifiedFiles: [],
  untrackedFiles: [],
  remotes: ["origin"],
  stashCount: 0,
  hasUncommittedChanges: false,
  lastCommitMessage: "",
  branchList: ["main", "feature/auth"],
};

describe("prCommand", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(process, "exit").mockImplementation(((code: number) => {
      throw new Error(`process.exit(${code})`);
    }) as never);
    confirmAnswer = false;
  });

  it("generates a PR description", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockExec
      .mockResolvedValueOnce("main") // git config init.defaultBranch
      .mockResolvedValueOnce("abc123 Add auth\ndef456 Add tests") // git log
      .mockResolvedValueOnce(" src/auth.ts | 50 ++++") // git diff --stat
      .mockResolvedValueOnce("diff content"); // git diff

    mockCallAi.mockResolvedValue(
      JSON.stringify({
        title: "Add OAuth2 authentication",
        body: "## Summary\n- Add OAuth2 login\n\n## Testing\n- [ ] Test login",
      }),
    );

    await prCommand({});
    expect(mockCallAi).toHaveBeenCalledWith(
      expect.objectContaining({ commandName: "pr" }),
    );
    const logs = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logs).toContain("Add OAuth2 authentication");
    expect(logs).toContain("Add OAuth2 login");
  });

  it("exits when not in a git repo", async () => {
    mockGetGitContext.mockResolvedValue({ ...repoContext, isRepo: false });
    await expect(prCommand({})).rejects.toThrow("process.exit");
  });

  it("warns when on the base branch", async () => {
    mockGetGitContext.mockResolvedValue({
      ...repoContext,
      currentBranch: "main",
    });
    mockExec.mockResolvedValueOnce("main"); // git config init.defaultBranch

    await prCommand({});
    const logs = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logs).toContain("Switch to a feature branch");
  });

  it("uses specified base branch", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockExec
      .mockResolvedValueOnce("abc123 Commit 1") // git log
      .mockResolvedValueOnce("file | 1 +") // git diff --stat
      .mockResolvedValueOnce("diff"); // git diff

    mockCallAi.mockResolvedValue(
      JSON.stringify({ title: "PR title", body: "PR body" }),
    );

    await prCommand({ base: "develop" });
    expect(mockExec).toHaveBeenCalledWith(
      expect.stringContaining("develop..HEAD"),
    );
  });

  it("shows message when no commits ahead", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockExec
      .mockResolvedValueOnce("main") // git config init.defaultBranch
      .mockResolvedValueOnce("") // git log (empty)
      .mockResolvedValueOnce("") // git diff --stat
      .mockResolvedValueOnce(""); // git diff

    await prCommand({});
    const logs = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logs).toContain("No commits ahead");
  });

  it("adds DRAFT prefix when --draft flag used", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockExec
      .mockResolvedValueOnce("main") // git config init.defaultBranch
      .mockResolvedValueOnce("abc123 A commit") // git log
      .mockResolvedValueOnce("file | 1 +") // git diff --stat
      .mockResolvedValueOnce("diff content"); // git diff

    mockCallAi.mockResolvedValue(
      JSON.stringify({ title: "Some PR", body: "body" }),
    );

    await prCommand({ draft: true });
    const logs = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logs).toContain("[DRAFT]");
  });

  it("handles malformed AI response", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockExec
      .mockResolvedValueOnce("main")
      .mockResolvedValueOnce("abc123 Commit")
      .mockResolvedValueOnce("file | 1 +")
      .mockResolvedValueOnce("diff");

    mockCallAi.mockResolvedValue(
      "# My PR Title\n\nSome description here",
    );

    await prCommand({});
    const logs = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logs).toContain("My PR Title");
  });
});
