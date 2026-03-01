import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import chalk from "chalk";
import { callAi } from "../../core/ai.js";
import type { GlobalOptions } from "../../core/types.js";
import { explainSystemPrompt } from "../../prompts/explain.js";
import { showSpinner } from "../../ui/spinner.js";

export async function explainCommand(
  target: string,
  options: GlobalOptions,
): Promise<void> {
  const stat = statSync(target, { throwIfNoEntry: false });
  if (!stat) {
    console.log(chalk.red(`✗ Not found: ${target}`));
    process.exit(1);
  }

  let content: string;
  let description: string;

  if (stat.isDirectory()) {
    description = `directory: ${target}`;
    const files = findSourceFiles(target, 8);
    content = files
      .map((f) => {
        const text = readFileSync(f, "utf-8").slice(0, 8000);
        return `=== FILE: ${f} ===\n${text}`;
      })
      .join("\n\n");
  } else {
    description = `file: ${target}`;
    content = readFileSync(target, "utf-8");
    if (content.length > 50000) {
      content = `${content.slice(0, 50000)}\n... (truncated)`;
    }
  }

  console.log("");
  console.log(chalk.bold(`📖 Explaining ${description}`));
  console.log("");

  const spinner = showSpinner("Reading and analyzing...");
  let started = false;

  await callAi({
    system: explainSystemPrompt(),
    prompt: `Explain this code:\n\n${content}`,
    options,
    commandName: "explain",
    stream: true,
    onToken: (token) => {
      if (!started) {
        spinner.stop();
        started = true;
      }
      process.stdout.write(token);
    },
  });

  console.log("\n");
}

function findSourceFiles(dir: string, max: number): string[] {
  const CODE_EXTENSIONS = new Set([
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
  ]);
  const files: string[] = [];

  function walk(d: string, depth: number) {
    if (depth > 3 || files.length >= max) return;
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
      } else if (CODE_EXTENSIONS.has(extname(entry.name))) {
        files.push(full);
      }
    }
  }

  walk(dir, 0);
  return files;
}
