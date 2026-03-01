import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { createInterface } from "node:readline";
import chalk from "chalk";
import { callAi } from "../../core/ai.js";
import { getProjectContext } from "../../core/context.js";
import type {
  GlobalOptions,
  ReviewFinding,
  ReviewResult,
} from "../../core/types.js";
import { reviewSystemPrompt } from "../../prompts/review.js";
import { drawBox } from "../../ui/box.js";
import { showSpinner } from "../../ui/spinner.js";

const REVIEWABLE_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".py",
  ".rb",
  ".go",
  ".rs",
  ".java",
  ".kt",
  ".swift",
  ".c",
  ".cpp",
  ".h",
  ".cs",
  ".php",
  ".vue",
  ".svelte",
]);

export async function reviewCommand(
  target: string,
  options: GlobalOptions & {
    fix?: boolean;
    severity?: string;
  },
): Promise<void> {
  const cwd = process.cwd();
  const stat = statSync(target, { throwIfNoEntry: false });
  if (!stat) {
    console.log(chalk.red(`✗ Not found: ${target}`));
    process.exit(1);
  }

  // Gather files to review
  let files: { path: string; content: string }[] = [];

  if (stat.isDirectory()) {
    const found = findReviewableFiles(target, 10);
    files = found.map((f) => ({
      path: relative(cwd, f),
      content: readFileSync(f, "utf-8"),
    }));
  } else {
    files = [
      {
        path: relative(cwd, target),
        content: readFileSync(target, "utf-8"),
      },
    ];
  }

  if (files.length === 0) {
    console.log(chalk.red("✗ No reviewable source files found."));
    process.exit(1);
  }

  // Get project context for smarter reviews
  let projectContext: import("../../core/types.js").ProjectContext | undefined;
  try {
    projectContext = getProjectContext(cwd);
  } catch {
    /* fine */
  }

  // Build the prompt with file contents and line numbers
  const fileContents = files
    .map((f) => {
      const numbered = f.content
        .split("\n")
        .map((line, i) => `${String(i + 1).padStart(4)} | ${line}`)
        .join("\n");
      return `=== FILE: ${f.path} ===\n${numbered.slice(0, 15000)}`;
    })
    .join("\n\n");

  console.log("");
  console.log(chalk.bold("🔍 Code Review"));
  console.log(
    chalk.dim(
      `   Reviewing ${files.length} file${files.length > 1 ? "s" : ""}...`,
    ),
  );
  console.log("");

  const spinner = showSpinner("Analyzing code...");

  let result: ReviewResult;
  try {
    const response = await callAi({
      system: reviewSystemPrompt(projectContext),
      prompt: `Review this code:\n\n${fileContents}`,
      options: { ...options, maxTokens: 4096 },
      commandName: "review",
    });

    const cleaned = response.replace(/```json\n?|```\n?/g, "").trim();
    const parsed = JSON.parse(cleaned);

    // Compute stats
    const findings: ReviewFinding[] = parsed.findings || [];
    const stats = {
      critical: findings.filter((f) => f.severity === "critical").length,
      warning: findings.filter((f) => f.severity === "warning").length,
      suggestion: findings.filter((f) => f.severity === "suggestion").length,
      nitpick: findings.filter((f) => f.severity === "nitpick").length,
      total: findings.length,
    };
    const fixableCount = findings.filter(
      (f) => f.suggestedCode && f.suggestedCode.trim() !== "",
    ).length;

    result = { summary: parsed.summary, findings, stats, fixableCount };
    spinner.stop();
  } catch (error: unknown) {
    spinner.stop();
    console.log(
      chalk.red(
        `✗ Review failed: ${error instanceof Error ? error.message : String(error)}`,
      ),
    );
    process.exit(1);
  }

  // Filter by minimum severity
  const severityOrder = ["critical", "warning", "suggestion", "nitpick"];
  const minSeverity = options.severity || "nitpick";
  const minIndex = severityOrder.indexOf(minSeverity);
  const filteredFindings = result.findings.filter(
    (f) => severityOrder.indexOf(f.severity) <= minIndex,
  );

  // Display summary
  console.log(chalk.dim(`  ${result.summary}`));
  console.log("");

  // Display stats bar
  const statParts = [];
  if (result.stats.critical > 0)
    statParts.push(chalk.red.bold(`${result.stats.critical} critical`));
  if (result.stats.warning > 0)
    statParts.push(chalk.yellow(`${result.stats.warning} warnings`));
  if (result.stats.suggestion > 0)
    statParts.push(chalk.blue(`${result.stats.suggestion} suggestions`));
  if (result.stats.nitpick > 0)
    statParts.push(chalk.dim(`${result.stats.nitpick} nitpicks`));
  console.log(
    `  ${statParts.join(chalk.dim(" · "))}` +
      (result.fixableCount > 0
        ? chalk.green(` · ${result.fixableCount} auto-fixable`)
        : ""),
  );
  console.log("");

  if (filteredFindings.length === 0) {
    console.log(chalk.green("  ✨ No issues found! Ship it."));
    return;
  }

  // Display each finding
  const severityIcons: Record<string, string> = {
    critical: "🔴",
    warning: "🟡",
    suggestion: "🔵",
    nitpick: "⚪",
  };

  for (const finding of filteredFindings) {
    const icon = severityIcons[finding.severity] || "⚪";
    const sevColor =
      finding.severity === "critical"
        ? chalk.red
        : finding.severity === "warning"
          ? chalk.yellow
          : finding.severity === "suggestion"
            ? chalk.blue
            : chalk.dim;

    console.log(`  ${icon} ${sevColor.bold(finding.title)}`);
    console.log(
      chalk.dim(`     ${finding.file}:${finding.startLine}-${finding.endLine}`),
    );
    console.log(`     ${finding.description}`);

    if (finding.suggestedCode && finding.suggestedCode.trim() !== "") {
      console.log("");
      console.log(
        chalk.red(
          `     - ${finding.currentCode.split("\n").join("\n     - ")}`,
        ),
      );
      console.log(
        chalk.green(
          `     + ${finding.suggestedCode.split("\n").join("\n     + ")}`,
        ),
      );
    }
    console.log("");
  }

  // --- Auto-fix mode ---
  if (options.fix && result.fixableCount > 0) {
    await applyFixes(filteredFindings, cwd);
  } else if (result.fixableCount > 0 && !options.fix) {
    console.log(
      chalk.dim(
        `  Tip: Run with ${chalk.cyan("--fix")} to auto-apply ${result.fixableCount} fixable issue${result.fixableCount > 1 ? "s" : ""}.`,
      ),
    );
    console.log("");
  }

  // JSON output mode
  if (options.json) {
    console.log(JSON.stringify(result, null, 2));
  }
}

/**
 * Apply fixes by doing exact string replacement on source files.
 */
async function applyFixes(
  findings: ReviewFinding[],
  cwd: string,
): Promise<void> {
  const fixable = findings.filter(
    (f) => f.suggestedCode && f.suggestedCode.trim() !== "",
  );

  if (fixable.length === 0) {
    console.log(chalk.dim("  No auto-fixable issues found."));
    return;
  }

  // Group fixes by file
  const fixesByFile = new Map<string, ReviewFinding[]>();
  for (const finding of fixable) {
    const existing = fixesByFile.get(finding.file) || [];
    existing.push(finding);
    fixesByFile.set(finding.file, existing);
  }

  console.log(
    drawBox({
      title: "🔧 Auto-Fix",
      content: `Applying ${fixable.length} fix${fixable.length > 1 ? "es" : ""} across ${fixesByFile.size} file${fixesByFile.size > 1 ? "s" : ""}`,
      borderColor: "green",
    }),
  );
  console.log("");

  // Confirm before applying
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await new Promise<string>((resolve) => {
    rl.question(chalk.cyan("  Apply all fixes? (Y/n): "), resolve);
  });
  rl.close();

  if (answer.toLowerCase() === "n" || answer.toLowerCase() === "no") {
    console.log(chalk.dim("  Fixes not applied."));
    return;
  }

  let applied = 0;
  let failed = 0;

  for (const [filePath, fileFixes] of fixesByFile) {
    const fullPath = join(cwd, filePath);
    let content: string;
    try {
      content = readFileSync(fullPath, "utf-8");
    } catch {
      console.log(chalk.red(`  ✗ Could not read ${filePath}`));
      failed += fileFixes.length;
      continue;
    }

    let modified = content;

    // Apply each fix via string replacement (reverse line order to preserve positions)
    const sortedFixes = [...fileFixes].sort(
      (a, b) => b.startLine - a.startLine,
    );

    for (const fix of sortedFixes) {
      if (modified.includes(fix.currentCode)) {
        modified = modified.replace(fix.currentCode, fix.suggestedCode);
        applied++;
        console.log(
          chalk.green(`  ✓ Fixed: ${fix.title}`) +
            chalk.dim(` (${filePath}:${fix.startLine})`),
        );
      } else {
        failed++;
        console.log(
          chalk.yellow(`  ⚠ Could not match: ${fix.title}`) +
            chalk.dim(` (${filePath}:${fix.startLine})`),
        );
        console.log(
          chalk.dim("    The code may have changed. Review manually."),
        );
      }
    }

    // Write the modified file
    if (modified !== content) {
      writeFileSync(fullPath, modified, "utf-8");
    }
  }

  console.log("");
  if (applied > 0)
    console.log(
      chalk.green.bold(`  ✓ Applied ${applied} fix${applied > 1 ? "es" : ""}`),
    );
  if (failed > 0)
    console.log(
      chalk.yellow(
        `  ⚠ ${failed} fix${failed > 1 ? "es" : ""} could not be applied (review manually)`,
      ),
    );
  console.log(
    chalk.dim(
      `\n  Tip: Run ${chalk.cyan("git diff")} to review changes before committing.`,
    ),
  );
  console.log("");
}

function findReviewableFiles(dir: string, max: number): string[] {
  const files: string[] = [];
  function walk(d: string, depth: number) {
    if (depth > 4 || files.length >= max) return;
    let entries: import("node:fs").Dirent[];
    try {
      entries = readdirSync(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (files.length >= max) break;
      if (
        entry.name.startsWith(".") ||
        entry.name === "node_modules" ||
        entry.name === "dist"
      )
        continue;
      const full = join(d, entry.name);
      if (entry.isDirectory()) {
        walk(full, depth + 1);
      } else if (REVIEWABLE_EXTENSIONS.has(extname(entry.name))) {
        files.push(full);
      }
    }
  }
  walk(dir, 0);
  return files;
}
