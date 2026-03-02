import { execSync } from "node:child_process";
import { mkdtempSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import chalk from "chalk";
import { callAi } from "../../core/ai.js";
import { getGitContext } from "../../core/git-context.js";
import type { GlobalOptions } from "../../core/types.js";
import { commitSystemPrompt } from "../../prompts/commit.js";
import { drawBox } from "../../ui/box.js";
import { askChoice } from "../../ui/prompt.js";
import { showSpinner } from "../../ui/spinner.js";
import { exec } from "../../utils/exec.js";

export async function commitCommand(
  options: GlobalOptions & { all?: boolean; short?: boolean },
): Promise<void> {
  const gitCtx = await getGitContext();

  if (!gitCtx.isRepo) {
    console.log(chalk.red("✗ Not a git repository."));
    process.exit(1);
  }

  // Stage everything if --all
  if (options.all) {
    await exec("git add -A");
  }

  // Check for staged changes
  let diff: string;
  let diffStat: string;
  try {
    diff = await exec("git diff --cached");
    diffStat = await exec("git diff --cached --stat");
  } catch {
    diff = "";
    diffStat = "";
  }

  if (!diff.trim()) {
    console.log(
      chalk.yellow(
        "\n  No staged changes. Stage files first with `git add` or use `gyst commit --all`.\n",
      ),
    );
    return;
  }

  const spinner = showSpinner("Analyzing staged changes...");

  // Truncate large diffs
  const truncatedDiff =
    diff.length > 15000
      ? `${diff.slice(0, 15000)}\n\n[diff truncated — ${diff.length} chars total]`
      : diff;

  const response = await callAi({
    system: commitSystemPrompt(),
    prompt: `Generate a commit message for these staged changes:\n\nFiles changed:\n${diffStat}\n\nDiff:\n${truncatedDiff}`,
    options,
    commandName: "commit",
  });

  spinner.stop();

  let subject: string;
  let body: string;
  try {
    const cleaned = response.replace(/```json\n?|```\n?/g, "").trim();
    const parsed = JSON.parse(cleaned);
    subject = parsed.subject;
    body = parsed.body || "";
  } catch {
    // If JSON parsing fails, use the raw response as subject
    subject = response.trim().split("\n")[0];
    body = "";
  }

  // Display
  const content =
    options.short || !body
      ? chalk.bold.cyan(subject)
      : `${chalk.bold.cyan(subject)}\n\n${body}`;

  console.log("");
  console.log(
    drawBox({ title: "Commit Message", content, borderColor: "cyan" }),
  );
  console.log("");

  const action = await askChoice("", [
    { value: "accept", label: "Accept (Y)" },
    { value: "edit", label: "Edit (e)" },
    { value: "cancel", label: "Cancel (n)" },
  ]);

  if (action === "cancel") {
    console.log(chalk.dim("\n  Commit cancelled.\n"));
    return;
  }

  let finalSubject = subject;
  let finalBody = options.short ? "" : body;

  if (action === "edit") {
    const editor = process.env.EDITOR || process.env.VISUAL || "vi";
    const tmpDir = mkdtempSync(join(tmpdir(), "gyst-"));
    const tmpFile = join(tmpDir, "COMMIT_EDITMSG");

    const commitMsg = finalBody
      ? `${finalSubject}\n\n${finalBody}`
      : finalSubject;
    writeFileSync(tmpFile, commitMsg);

    try {
      execSync(`${editor} ${tmpFile}`, { stdio: "inherit" });
      const edited = readFileSync(tmpFile, "utf-8").trim();
      const lines = edited.split("\n");
      finalSubject = lines[0];
      finalBody = lines.slice(2).join("\n").trim(); // Skip blank line after subject
    } finally {
      try {
        unlinkSync(tmpFile);
      } catch {
        // ignore cleanup errors
      }
    }
  }

  // Commit
  const commitMsg = finalBody
    ? `${finalSubject}\n\n${finalBody}`
    : finalSubject;

  try {
    await exec(`git commit -m ${shellEscape(commitMsg)}`);
    console.log(chalk.green(`\n  ✓ Committed: ${finalSubject}\n`));
  } catch (error: unknown) {
    console.log(
      chalk.red(
        `\n  ✗ Commit failed: ${error instanceof Error ? error.message : String(error)}\n`,
      ),
    );
  }
}

function shellEscape(str: string): string {
  return `'${str.replace(/'/g, "'\\''")}'`;
}
