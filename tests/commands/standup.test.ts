import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("../../src/core/ai.js", () => ({
  callAi: vi.fn(),
}));
vi.mock("../../src/core/git-context.js", () => ({
  getGitContext: vi.fn(),
  getDetailedGitLog: vi.fn(),
  getGitStats: vi.fn(),
}));
vi.mock("../../src/ui/spinner.js", () => ({
  showSpinner: vi.fn(() => ({ stop: vi.fn(), updateText: vi.fn() })),
}));

const { callAi } = await import("../../src/core/ai.js");
const { getGitContext, getDetailedGitLog, getGitStats } = await import(
  "../../src/core/git-context.js"
);
const { standupCommand } = await import(
  "../../src/cli/commands/standup.js"
);

const mockCallAi = vi.mocked(callAi);
const mockGetGitContext = vi.mocked(getGitContext);
const mockGetDetailedGitLog = vi.mocked(getDetailedGitLog);
const mockGetGitStats = vi.mocked(getGitStats);

describe("standupCommand", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(process, "exit").mockImplementation((() => {}) as never);
  });

  const setupGitMocks = () => {
    mockGetGitContext.mockResolvedValue({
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
      branchList: [],
    });
    mockGetDetailedGitLog.mockResolvedValue(
      "abc1234 Added feature (user, 2h ago)\ndef5678 Fixed bug (user, 4h ago)",
    );
    mockGetGitStats.mockResolvedValue({
      commits: 5,
      filesChanged: 3,
      insertions: 42,
      deletions: 10,
    });
  };

  it("generates a text standup", async () => {
    setupGitMocks();
    mockCallAi.mockResolvedValue(
      JSON.stringify({
        done: ["Implemented feature X", "Fixed bug Y"],
        next: ["Deploy to staging"],
        blockers: [],
        summary: "Productive day",
      }),
    );

    await standupCommand({});
    const logCalls = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logCalls).toContain("Implemented feature X");
    expect(logCalls).toContain("Deploy to staging");
  });

  it("generates JSON output", async () => {
    setupGitMocks();
    mockCallAi.mockResolvedValue(
      JSON.stringify({
        done: ["Task A"],
        next: ["Task B"],
      }),
    );

    await standupCommand({ json: true });
    const logCalls = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logCalls).toContain("Task A");
  });

  it("generates slack format", async () => {
    setupGitMocks();
    mockCallAi.mockResolvedValue(
      JSON.stringify({
        done: ["Finished feature"],
        next: ["Start testing"],
        blockers: ["Waiting for API key"],
      }),
    );

    await standupCommand({ format: "slack" });
    const logCalls = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logCalls).toContain("*What I did:*");
    expect(logCalls).toContain("Waiting for API key");
  });

  it("exits when not in a git repo", async () => {
    mockGetGitContext.mockResolvedValue({
      isRepo: false,
      currentBranch: "",
      status: "",
      recentLog: "",
      stagedFiles: [],
      modifiedFiles: [],
      untrackedFiles: [],
      remotes: [],
      stashCount: 0,
      hasUncommittedChanges: false,
      lastCommitMessage: "",
      branchList: [],
    });

    await standupCommand({});
    expect(process.exit).toHaveBeenCalledWith(1);
  });

  it("shows message when no commits found", async () => {
    mockGetGitContext.mockResolvedValue({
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
      branchList: [],
    });
    mockGetDetailedGitLog.mockResolvedValue("");
    mockGetGitStats.mockResolvedValue({
      commits: 0,
      filesChanged: 0,
      insertions: 0,
      deletions: 0,
    });

    await standupCommand({});
    const logCalls = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logCalls).toContain("No commits found");
  });

  it("supports custom days option", async () => {
    setupGitMocks();
    mockCallAi.mockResolvedValue(
      JSON.stringify({ done: ["Task"], next: [] }),
    );

    await standupCommand({ days: 3 });
    expect(mockGetDetailedGitLog).toHaveBeenCalledWith("3 days ago");
  });
});
