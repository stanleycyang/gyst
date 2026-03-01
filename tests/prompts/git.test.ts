import { describe, expect, it } from "vitest";
import type { GitContext } from "../../src/core/types.js";
import { gitSystemPrompt } from "../../src/prompts/git.js";

const mockContext: GitContext = {
  isRepo: true,
  currentBranch: "main",
  status: "M  src/index.ts\n?? new-file.ts",
  recentLog: "abc1234 Initial commit",
  stagedFiles: [],
  modifiedFiles: ["src/index.ts"],
  untrackedFiles: ["new-file.ts"],
  remotes: ["origin\tgit@github.com:user/repo.git (fetch)"],
  stashCount: 2,
  hasUncommittedChanges: true,
  lastCommitMessage: "Initial commit",
  branchList: ["main", "feature/new-ui"],
};

describe("gitSystemPrompt", () => {
  it("includes repository state", () => {
    const prompt = gitSystemPrompt(mockContext);
    expect(prompt).toContain("main");
    expect(prompt).toContain("feature/new-ui");
    expect(prompt).toContain("M  src/index.ts");
    expect(prompt).toContain("abc1234");
  });

  it("includes stash count", () => {
    const prompt = gitSystemPrompt(mockContext);
    expect(prompt).toContain("Stash count: 2");
  });

  it("includes JSON schema instructions", () => {
    const prompt = gitSystemPrompt(mockContext);
    expect(prompt).toContain('"command"');
    expect(prompt).toContain('"explanation"');
    expect(prompt).toContain('"isDestructive"');
  });

  it("includes remote names", () => {
    const prompt = gitSystemPrompt(mockContext);
    expect(prompt).toContain("origin");
  });

  it("handles empty context gracefully", () => {
    const emptyCtx: GitContext = {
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
    };
    const prompt = gitSystemPrompt(emptyCtx);
    expect(prompt).toContain("(clean)");
    expect(prompt).toContain("(no commits)");
    expect(prompt).toContain("(none)");
  });
});
