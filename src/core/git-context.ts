import { exec } from "../utils/exec.js";
import type { GitContext } from "./types.js";

/**
 * Gather comprehensive git context from the current repository.
 * All commands are non-destructive (read-only).
 */
export async function getGitContext(): Promise<GitContext> {
  const isRepo = await exec("git rev-parse --is-inside-work-tree")
    .then(() => true)
    .catch(() => false);

  if (!isRepo) {
    return {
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
    };
  }

  const [branch, status, log, remotes, stashList, lastCommit, branches] =
    await Promise.all([
      exec("git branch --show-current").catch(() => "HEAD"),
      exec("git status --short").catch(() => ""),
      exec("git log --oneline -20 --no-decorate").catch(() => ""),
      exec("git remote -v").catch(() => ""),
      exec("git stash list").catch(() => ""),
      exec("git log -1 --format=%s").catch(() => ""),
      exec('git branch --list --format="%(refname:short)"').catch(() => ""),
    ]);

  const statusLines = status.trim().split("\n").filter(Boolean);

  return {
    isRepo: true,
    currentBranch: branch.trim(),
    status: status.trim(),
    recentLog: log.trim(),
    stagedFiles: statusLines
      .filter((l) => /^[MADRC]/.test(l))
      .map((l) => l.slice(3)),
    modifiedFiles: statusLines
      .filter((l) => /^.M/.test(l))
      .map((l) => l.slice(3)),
    untrackedFiles: statusLines
      .filter((l) => l.startsWith("??"))
      .map((l) => l.slice(3)),
    remotes: remotes.trim().split("\n").filter(Boolean),
    stashCount: stashList.trim() ? stashList.trim().split("\n").length : 0,
    hasUncommittedChanges: statusLines.length > 0,
    lastCommitMessage: lastCommit.trim(),
    branchList: branches
      .trim()
      .split("\n")
      .filter(Boolean)
      .map((b) => b.replace(/"/g, "")),
  };
}

/**
 * Get detailed git log for standup generation.
 */
export async function getDetailedGitLog(since: string): Promise<string> {
  try {
    return await exec(
      `git log --since="${since}" --format="%h %s (%an, %ar)" --stat --no-merges`,
    );
  } catch {
    return "";
  }
}

/**
 * Get the most recent git tag, if any.
 */
export async function getLastTag(): Promise<string | null> {
  try {
    const tag = await exec("git describe --tags --abbrev=0");
    return tag.trim() || null;
  } catch {
    return null;
  }
}

/**
 * Get a summary of changes for standup (insertions/deletions).
 */
export async function getGitStats(since: string): Promise<{
  commits: number;
  filesChanged: number;
  insertions: number;
  deletions: number;
}> {
  try {
    const commitCount = await exec(
      `git rev-list --count --since="${since}" HEAD`,
    );
    const diffStat = await exec(`git diff --stat --since="${since}" HEAD`);

    const summaryMatch = diffStat.match(
      /(\d+) files? changed(?:, (\d+) insertions?\(\+\))?(?:, (\d+) deletions?\(-\))?/,
    );

    return {
      commits: parseInt(commitCount.trim(), 10) || 0,
      filesChanged: summaryMatch ? parseInt(summaryMatch[1], 10) || 0 : 0,
      insertions: summaryMatch ? parseInt(summaryMatch[2], 10) || 0 : 0,
      deletions: summaryMatch ? parseInt(summaryMatch[3], 10) || 0 : 0,
    };
  } catch {
    return { commits: 0, filesChanged: 0, insertions: 0, deletions: 0 };
  }
}
