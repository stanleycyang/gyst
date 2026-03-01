import { createInterface } from "node:readline";
import chalk from "chalk";
import { callAi } from "../../core/ai.js";
import { getGitContext } from "../../core/git-context.js";
import type { GitCommandResult, GlobalOptions } from "../../core/types.js";
import { gitSystemPrompt } from "../../prompts/git.js";
import { drawBox } from "../../ui/box.js";
import { showSpinner } from "../../ui/spinner.js";
import { exec } from "../../utils/exec.js";

export async function gitCommand(
  instruction: string,
  options: GlobalOptions,
): Promise<void> {
  // 1. Gather git context
  const gitCtx = await getGitContext();

  if (!gitCtx.isRepo) {
    console.log(
      chalk.red("✗ Not a git repository. Run this inside a git project."),
    );
    process.exit(1);
  }

  // 2. Call AI with context
  const spinner = showSpinner("Translating to git...");

  let result: GitCommandResult;
  try {
    const response = await callAi({
      system: gitSystemPrompt(gitCtx),
      prompt: instruction,
      options,
      commandName: "git",
    });

    // Parse JSON response (strip markdown fences if present)
    const cleaned = response.replace(/```json\n?|```\n?/g, "").trim();
    result = JSON.parse(cleaned);
    spinner.stop();
  } catch (error: unknown) {
    spinner.stop();
    console.log(
      chalk.red(
        `✗ Failed to translate: ${error instanceof Error ? error.message : String(error)}`,
      ),
    );
    process.exit(1);
  }

  // 3. Display the command
  console.log("");
  console.log(
    drawBox({
      title: "🔧 Git Command",
      content: chalk.bold.cyan(result.command),
      footer: result.explanation,
      borderColor: result.isDestructive ? "red" : "cyan",
    }),
  );

  if (result.isDestructive) {
    console.log(
      chalk.red.bold(
        "  ⚠️  This command is destructive and may cause data loss.",
      ),
    );
  }

  if (result.alternatives?.length) {
    console.log(chalk.dim("\n  Alternatives:"));
    result.alternatives.forEach((alt) => {
      console.log(chalk.dim(`    → ${alt}`));
    });
  }

  // 4. Ask for confirmation
  console.log("");
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await new Promise<string>((resolve) => {
    const prompt = result.isDestructive
      ? chalk.red.bold("  Run this command? (yes/no): ")
      : chalk.cyan("  Run this command? (Y/n): ");
    rl.question(prompt, resolve);
  });
  rl.close();

  const shouldRun = result.isDestructive
    ? answer.toLowerCase() === "yes"
    : answer.toLowerCase() !== "n" && answer.toLowerCase() !== "no";

  if (shouldRun) {
    console.log("");
    console.log(chalk.dim(`  $ ${result.command}`));
    console.log("");
    try {
      const output = await exec(result.command, { inheritStdio: true });
      if (output?.trim()) console.log(output);
      console.log(chalk.green("  ✓ Done"));
    } catch (error: unknown) {
      console.log(
        chalk.red(
          `  ✗ Command failed: ${error instanceof Error ? error.message : String(error)}`,
        ),
      );
    }
  } else {
    console.log(chalk.dim(`\n  Command not run. Copy it: ${result.command}`));
  }
}
