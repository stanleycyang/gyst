import chalk from "chalk";
import { callAi } from "../../core/ai.js";
import { getGitContext } from "../../core/git-context.js";
import type { GlobalOptions } from "../../core/types.js";
import { prSystemPrompt } from "../../prompts/pr.js";
import { drawBox } from "../../ui/box.js";
import { askConfirm } from "../../ui/prompt.js";
import { showSpinner } from "../../ui/spinner.js";
import { exec } from "../../utils/exec.js";

export async function prCommand(
  options: GlobalOptions & {
    base?: string;
    copy?: boolean;
    draft?: boolean;
    open?: boolean;
  },
): Promise<void> {
  const gitCtx = await getGitContext();

  if (!gitCtx.isRepo) {
    console.log(chalk.red("✗ Not a git repository."));
    process.exit(1);
  }

  // Detect base branch
  const baseBranch = options.base || (await detectBaseBranch());
  const currentBranch = gitCtx.currentBranch;

  if (currentBranch === baseBranch) {
    console.log(
      chalk.yellow(
        `\n  You're on ${baseBranch}. Switch to a feature branch first.\n`,
      ),
    );
    return;
  }

  const spinner = showSpinner("Analyzing branch changes...");

  // Gather branch info
  let commitLog: string;
  let diffStat: string;
  let diff: string;
  try {
    commitLog = await exec(
      `git log ${baseBranch}..HEAD --oneline --no-decorate`,
    );
    diffStat = await exec(`git diff ${baseBranch}...HEAD --stat`);
    diff = await exec(`git diff ${baseBranch}...HEAD`);
  } catch {
    spinner.stop();
    console.log(
      chalk.red(
        `\n  ✗ Cannot compare with ${baseBranch}. Make sure it exists.\n`,
      ),
    );
    return;
  }

  if (!commitLog.trim()) {
    spinner.stop();
    console.log(
      chalk.yellow(
        `\n  No commits ahead of ${baseBranch}. Nothing to create a PR for.\n`,
      ),
    );
    return;
  }

  // Truncate large diffs
  const truncatedDiff =
    diff.length > 15000
      ? `${diff.slice(0, 15000)}\n\n[diff truncated — ${diff.length} chars total]`
      : diff;

  spinner.updateText("Generating PR description...");

  const response = await callAi({
    system: prSystemPrompt(),
    prompt: `Generate a PR description for branch "${currentBranch}" → "${baseBranch}".\n\nCommits:\n${commitLog}\n\nFiles changed:\n${diffStat}\n\nDiff:\n${truncatedDiff}`,
    options,
    commandName: "pr",
  });

  spinner.stop();

  let title: string;
  let body: string;
  try {
    const cleaned = response.replace(/```json\n?|```\n?/g, "").trim();
    const parsed = JSON.parse(cleaned);
    title = parsed.title;
    body = parsed.body;
  } catch {
    // If JSON parsing fails, use raw response
    const lines = response.trim().split("\n");
    title = lines[0].replace(/^#\s*/, "");
    body = lines.slice(1).join("\n").trim();
  }

  if (options.draft) {
    title = `[DRAFT] ${title}`;
  }

  // Display
  console.log("");
  console.log(
    drawBox({ title: `PR: ${title}`, content: body, borderColor: "cyan" }),
  );
  console.log("");

  // Copy to clipboard
  if (options.copy !== false) {
    const shouldCopy =
      options.copy || (await askConfirm("Copy to clipboard?", true));
    if (shouldCopy) {
      const fullText = `# ${title}\n\n${body}`;
      try {
        await copyToClipboard(fullText);
        console.log(chalk.green("  ✓ Copied to clipboard!"));
      } catch {
        console.log(chalk.yellow("  ⚠ Could not copy to clipboard"));
      }
    }
  }

  // Open PR creation
  if (options.open) {
    try {
      await exec(
        `gh pr create --title ${shellEscape(title)} --body ${shellEscape(body)}${options.draft ? " --draft" : ""}`,
        { inheritStdio: true },
      );
    } catch {
      console.log(
        chalk.dim("  Tip: Install GitHub CLI (gh) to create PRs directly.\n"),
      );
    }
  }

  console.log("");
}

async function detectBaseBranch(): Promise<string> {
  try {
    const defaultBranch = await exec("git config init.defaultBranch");
    if (defaultBranch.trim()) return defaultBranch.trim();
  } catch {
    // ignore
  }

  // Check if main or master exists
  try {
    await exec("git rev-parse --verify main");
    return "main";
  } catch {
    // ignore
  }
  try {
    await exec("git rev-parse --verify master");
    return "master";
  } catch {
    // ignore
  }

  return "main";
}

async function copyToClipboard(text: string): Promise<void> {
  const { execSync } = await import("node:child_process");
  const platform = process.platform;

  if (platform === "darwin") {
    execSync("pbcopy", { input: text });
  } else if (platform === "linux") {
    try {
      execSync("xclip -selection clipboard", { input: text });
    } catch {
      execSync("xsel --clipboard --input", { input: text });
    }
  } else if (platform === "win32") {
    execSync("clip", { input: text });
  } else {
    throw new Error("Unsupported platform");
  }
}

function shellEscape(str: string): string {
  return `'${str.replace(/'/g, "'\\''")}'`;
}
