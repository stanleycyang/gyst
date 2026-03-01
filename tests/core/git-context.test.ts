import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("../../src/utils/exec.js", () => ({
  exec: vi.fn(),
}));

const { exec } = await import("../../src/utils/exec.js");
const { getGitContext, getDetailedGitLog, getGitStats } = await import(
  "../../src/core/git-context.js"
);

const mockExec = vi.mocked(exec);

describe("getGitContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns not-a-repo context when git fails", async () => {
    mockExec.mockRejectedValue(new Error("not a repo"));
    const ctx = await getGitContext();
    expect(ctx.isRepo).toBe(false);
    expect(ctx.currentBranch).toBe("");
    expect(ctx.stagedFiles).toEqual([]);
  });

  it("gathers full context from a git repo", async () => {
    // First call: is-inside-work-tree
    mockExec
      .mockResolvedValueOnce("true") // rev-parse
      .mockResolvedValueOnce("main\n") // branch
      .mockResolvedValueOnce("?? new.ts\n M src/index.ts\n") // status
      .mockResolvedValueOnce("abc1234 Initial commit\n") // log
      .mockResolvedValueOnce("origin\tgit@github.com:u/r.git (fetch)\n") // remotes
      .mockResolvedValueOnce("") // stash
      .mockResolvedValueOnce("Initial commit\n") // last commit
      .mockResolvedValueOnce('"main"\n"dev"\n'); // branches

    const ctx = await getGitContext();
    expect(ctx.isRepo).toBe(true);
    expect(ctx.currentBranch).toBe("main");
    expect(ctx.modifiedFiles).toEqual(["src/index.ts"]);
    expect(ctx.untrackedFiles).toEqual(["new.ts"]);
    expect(ctx.hasUncommittedChanges).toBe(true);
    expect(ctx.stashCount).toBe(0);
    expect(ctx.branchList).toEqual(["main", "dev"]);
    expect(ctx.lastCommitMessage).toBe("Initial commit");
  });

  it("handles partial git failures gracefully", async () => {
    mockExec
      .mockResolvedValueOnce("true") // rev-parse succeeds
      .mockRejectedValueOnce(new Error("fail")) // branch fails
      .mockResolvedValueOnce("") // status
      .mockRejectedValueOnce(new Error("fail")) // log fails
      .mockResolvedValueOnce("") // remotes
      .mockResolvedValueOnce("") // stash
      .mockRejectedValueOnce(new Error("fail")) // last commit fails
      .mockResolvedValueOnce(""); // branches

    const ctx = await getGitContext();
    expect(ctx.isRepo).toBe(true);
    expect(ctx.currentBranch).toBe("HEAD"); // fallback
  });

  it("parses staged files correctly", async () => {
    mockExec
      .mockResolvedValueOnce("true")
      .mockResolvedValueOnce("main\n")
      .mockResolvedValueOnce("A  new-file.ts\nM  changed.ts\n")
      .mockResolvedValueOnce("")
      .mockResolvedValueOnce("")
      .mockResolvedValueOnce("")
      .mockResolvedValueOnce("")
      .mockResolvedValueOnce("");

    const ctx = await getGitContext();
    expect(ctx.stagedFiles).toContain("new-file.ts");
    expect(ctx.stagedFiles).toContain("changed.ts");
  });

  it("counts stashes correctly", async () => {
    mockExec
      .mockResolvedValueOnce("true")
      .mockResolvedValueOnce("main\n")
      .mockResolvedValueOnce("")
      .mockResolvedValueOnce("")
      .mockResolvedValueOnce("")
      .mockResolvedValueOnce("stash@{0}: WIP\nstash@{1}: WIP\nstash@{2}: WIP\n")
      .mockResolvedValueOnce("")
      .mockResolvedValueOnce("");

    const ctx = await getGitContext();
    expect(ctx.stashCount).toBe(3);
  });
});

describe("getDetailedGitLog", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns git log output", async () => {
    mockExec.mockResolvedValueOnce("abc1234 Added feature (user, 2h ago)\n");
    const log = await getDetailedGitLog("1 day ago");
    expect(log).toContain("abc1234");
    expect(mockExec).toHaveBeenCalledWith(expect.stringContaining("1 day ago"));
  });

  it("returns empty string on failure", async () => {
    mockExec.mockRejectedValueOnce(new Error("fail"));
    const log = await getDetailedGitLog("1 day ago");
    expect(log).toBe("");
  });
});

describe("getGitStats", () => {
  beforeEach(() => vi.clearAllMocks());

  it("parses commit count and diff stats", async () => {
    mockExec
      .mockResolvedValueOnce("5\n") // commit count
      .mockResolvedValueOnce(
        " 3 files changed, 42 insertions(+), 10 deletions(-)\n",
      );

    const stats = await getGitStats("1 day ago");
    expect(stats.commits).toBe(5);
    expect(stats.filesChanged).toBe(3);
    expect(stats.insertions).toBe(42);
    expect(stats.deletions).toBe(10);
  });

  it("returns zeros on failure", async () => {
    mockExec.mockRejectedValueOnce(new Error("fail"));
    const stats = await getGitStats("1 day ago");
    expect(stats).toEqual({
      commits: 0,
      filesChanged: 0,
      insertions: 0,
      deletions: 0,
    });
  });

  it("handles diff stat with only insertions", async () => {
    mockExec
      .mockResolvedValueOnce("2\n")
      .mockResolvedValueOnce(" 1 file changed, 10 insertions(+)\n");

    const stats = await getGitStats("1 day ago");
    expect(stats.filesChanged).toBe(1);
    expect(stats.insertions).toBe(10);
    expect(stats.deletions).toBe(0);
  });
});
