import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("../../src/core/ai.js", () => ({
  callAi: vi.fn(),
}));
vi.mock("../../src/core/git-context.js", () => ({
  getGitContext: vi.fn(),
  getLastTag: vi.fn(),
}));
vi.mock("../../src/ui/spinner.js", () => ({
  showSpinner: vi.fn(() => ({ stop: vi.fn(), updateText: vi.fn() })),
}));
vi.mock("../../src/utils/exec.js", () => ({
  exec: vi.fn(),
}));

let confirmAnswer = false;
vi.mock("../../src/ui/prompt.js", () => ({
  askConfirm: vi.fn(async () => confirmAnswer),
}));

const { callAi } = await import("../../src/core/ai.js");
const { getGitContext, getLastTag } = await import(
  "../../src/core/git-context.js"
);
const { exec } = await import("../../src/utils/exec.js");
const { changelogCommand } = await import(
  "../../src/cli/commands/changelog.js"
);

const mockCallAi = vi.mocked(callAi);
const mockGetGitContext = vi.mocked(getGitContext);
const mockGetLastTag = vi.mocked(getLastTag);
const mockExec = vi.mocked(exec);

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

describe("changelogCommand", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(process, "exit").mockImplementation(((code: number) => {
      throw new Error(`process.exit(${code})`);
    }) as never);
    confirmAnswer = false;
  });

  it("generates a changelog from commits", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockGetLastTag.mockResolvedValue("v0.1.0");
    mockExec.mockResolvedValue(
      "abc123 feat: add auth (user)\ndef456 fix: login bug (user)",
    );

    const changelog =
      "## [0.2.0]\n\n### Added\n- Auth system\n\n### Fixed\n- Login bug";
    mockCallAi.mockResolvedValue(changelog);

    await changelogCommand({ dryRun: true, version: "0.2.0" });
    const logs = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logs).toContain("Added");
    expect(logs).toContain("Auth system");
  });

  it("exits when not in a git repo", async () => {
    mockGetGitContext.mockResolvedValue({ ...repoContext, isRepo: false });
    await expect(changelogCommand({})).rejects.toThrow("process.exit");
  });

  it("shows message when no commits found", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockGetLastTag.mockResolvedValue(null);
    mockExec.mockResolvedValue("");

    await changelogCommand({});
    const logs = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logs).toContain("No commits found");
  });

  it("uses --since option", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockExec.mockResolvedValue("abc123 some commit (user)");
    mockCallAi.mockResolvedValue("## Changelog\n\n### Added\n- Feature");

    await changelogCommand({ since: "v0.0.1", dryRun: true });
    expect(mockExec).toHaveBeenCalledWith(
      expect.stringContaining("v0.0.1..HEAD"),
    );
  });

  it("outputs JSON format", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockGetLastTag.mockResolvedValue("v0.1.0");
    mockExec.mockResolvedValue("abc123 feat: new thing (user)");

    mockCallAi.mockResolvedValue(
      "## [Unreleased]\n\n### Added\n- New thing",
    );

    await changelogCommand({ json: true, dryRun: true });
    const logs = vi.mocked(console.log).mock.calls.flat().join(" ");
    expect(logs).toContain("unreleased");
    expect(logs).toContain("Added");
  });

  it("falls back to all commits when no tags exist", async () => {
    mockGetGitContext.mockResolvedValue(repoContext);
    mockGetLastTag.mockResolvedValue(null);
    mockExec.mockResolvedValue("abc123 initial commit (user)");
    mockCallAi.mockResolvedValue("### Added\n- Initial release");

    await changelogCommand({ dryRun: true });
    expect(mockExec).toHaveBeenCalledWith(
      expect.stringContaining("HEAD"),
    );
  });
});
