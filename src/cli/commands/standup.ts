import chalk from "chalk";
import { callAi } from "../../core/ai.js";
import {
  getDetailedGitLog,
  getGitContext,
  getGitStats,
} from "../../core/git-context.js";
import type { GlobalOptions, StandupResult } from "../../core/types.js";
import { standupSystemPrompt } from "../../prompts/standup.js";
import { showSpinner } from "../../ui/spinner.js";

export async function standupCommand(
  options: GlobalOptions & {
    since?: string;
    days?: number;
    format?: "text" | "slack" | "json";
  },
): Promise<void> {
  const gitCtx = await getGitContext();
  if (!gitCtx.isRepo) {
    console.log(chalk.red("✗ Not a git repository."));
    process.exit(1);
  }

  const days = options.days || 1;
  const since = options.since || `${days} days ago`;

  const spinner = showSpinner("Scanning git history...");

  const [log, stats] = await Promise.all([
    getDetailedGitLog(since),
    getGitStats(since),
  ]);

  if (!log.trim()) {
    spinner.stop();
    console.log(
      chalk.yellow(`\n  No commits found since ${since}. Take a day off? 🏖️\n`),
    );
    return;
  }

  spinner.updateText("Generating standup...");

  const response = await callAi({
    system: standupSystemPrompt(),
    prompt: `Generate a standup update from this git activity (since ${since}):\n\nBranch: ${gitCtx.currentBranch}\n\n${log}`,
    options,
    commandName: "standup",
  });

  spinner.stop();

  let standup: StandupResult;
  try {
    const cleaned = response.replace(/```json\n?|```\n?/g, "").trim();
    const parsed = JSON.parse(cleaned);
    standup = { ...parsed, period: since, stats };
  } catch {
    // If JSON parsing fails, just display the raw text
    console.log(`\n${response}`);
    return;
  }

  const format = options.format || "text";

  if (format === "json" || options.json) {
    console.log(JSON.stringify(standup, null, 2));
    return;
  }

  if (format === "slack") {
    console.log("");
    console.log(`*Standup Update* (${since})`);
    console.log("");
    console.log("*What I did:*");
    for (const item of standup.done) console.log(`• ${item}`);
    console.log("");
    console.log("*What's next:*");
    for (const item of standup.next) console.log(`• ${item}`);
    if (standup.blockers?.length) {
      console.log("");
      console.log("*Blockers:*");
      for (const item of standup.blockers) console.log(`• 🚧 ${item}`);
    }
    console.log("");
    console.log(
      `_${stats.commits} commits | ${stats.filesChanged} files | +${stats.insertions} -${stats.deletions}_`,
    );
    return;
  }

  // Default: beautiful terminal output
  console.log("");
  console.log(chalk.bold("📋 Standup Update") + chalk.dim(` (${since})`));
  console.log("");

  console.log(chalk.green.bold("  What I did:"));
  standup.done.forEach((item) => {
    console.log(chalk.green(`    ✓ ${item}`));
  });

  console.log("");
  console.log(chalk.blue.bold("  What's next:"));
  standup.next.forEach((item) => {
    console.log(chalk.blue(`    → ${item}`));
  });

  if (standup.blockers?.length) {
    console.log("");
    console.log(chalk.red.bold("  Blockers:"));
    standup.blockers.forEach((item) => {
      console.log(chalk.red(`    🚧 ${item}`));
    });
  }

  console.log("");
  console.log(
    chalk.dim(
      `  📊 ${stats.commits} commits | ${stats.filesChanged} files changed | ` +
        chalk.green(`+${stats.insertions}`) +
        " " +
        chalk.red(`-${stats.deletions}`),
    ),
  );
  console.log("");
}
