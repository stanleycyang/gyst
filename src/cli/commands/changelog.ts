import { existsSync, readFileSync, writeFileSync } from "node:fs";
import chalk from "chalk";
import { callAi } from "../../core/ai.js";
import { getGitContext, getLastTag } from "../../core/git-context.js";
import type { GlobalOptions } from "../../core/types.js";
import { changelogSystemPrompt } from "../../prompts/changelog.js";
import { askConfirm } from "../../ui/prompt.js";
import { showSpinner } from "../../ui/spinner.js";
import { exec } from "../../utils/exec.js";

export async function changelogCommand(
  options: GlobalOptions & {
    since?: string;
    version?: string;
    output?: string;
    format?: "keepachangelog" | "simple" | "json";
    dryRun?: boolean;
  },
): Promise<void> {
  const gitCtx = await getGitContext();

  if (!gitCtx.isRepo) {
    console.log(chalk.red("✗ Not a git repository."));
    process.exit(1);
  }

  // Determine the range
  let since = options.since;
  if (!since) {
    const lastTag = await getLastTag();
    if (lastTag) {
      since = lastTag;
    } else {
      since = ""; // All commits
    }
  }

  const spinner = showSpinner(
    since ? `Analyzing commits since ${since}...` : "Analyzing all commits...",
  );

  // Get commit log
  let commitLog: string;
  try {
    const range = since ? `${since}..HEAD` : "HEAD";
    commitLog = await exec(
      `git log ${range} --format="%h %s (%an)" --no-merges`,
    );
  } catch {
    spinner.stop();
    console.log(chalk.red("\n  ✗ Failed to read git log.\n"));
    return;
  }

  if (!commitLog.trim()) {
    spinner.stop();
    console.log(
      chalk.yellow(
        `\n  No commits found${since ? ` since ${since}` : ""}. Nothing to generate.\n`,
      ),
    );
    return;
  }

  const commitCount = commitLog.trim().split("\n").length;
  spinner.updateText(`Generating changelog from ${commitCount} commits...`);

  const response = await callAi({
    system: changelogSystemPrompt(options.version),
    prompt: `Generate a changelog from these commits${since ? ` (since ${since})` : ""}:\n\n${commitLog}`,
    options,
    commandName: "changelog",
    stream: true,
    onToken: () => {}, // We need the full text, not streaming output
  });

  spinner.stop();

  const changelog = response.trim();

  // JSON format
  if (options.format === "json" || options.json) {
    // Parse the markdown into a structured format
    const sections: Record<string, string[]> = {};
    let currentSection = "";
    for (const line of changelog.split("\n")) {
      const sectionMatch = line.match(/^### (.+)/);
      if (sectionMatch) {
        currentSection = sectionMatch[1];
        sections[currentSection] = [];
      } else if (currentSection && line.startsWith("- ")) {
        sections[currentSection].push(line.slice(2));
      }
    }
    console.log(
      JSON.stringify(
        { version: options.version || "unreleased", sections },
        null,
        2,
      ),
    );
    return;
  }

  // Display
  console.log(`\n${changelog}\n`);

  // Write to file
  if (options.dryRun) return;

  const outputFile = options.output || "CHANGELOG.md";
  const shouldWrite = await askConfirm(`Write to ${outputFile}?`, true);

  if (shouldWrite) {
    if (existsSync(outputFile)) {
      // Prepend to existing changelog
      const existing = readFileSync(outputFile, "utf-8");
      const header = "# Changelog\n\n";
      const content = existing.startsWith("# Changelog")
        ? existing.replace(/^# Changelog\n*/, `${header}${changelog}\n\n`)
        : `${header}${changelog}\n\n${existing}`;
      writeFileSync(outputFile, content);
    } else {
      writeFileSync(outputFile, `# Changelog\n\n${changelog}\n`);
    }
    console.log(chalk.green(`  ✓ Written to ${outputFile}\n`));
  }
}
