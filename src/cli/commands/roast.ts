import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import chalk from "chalk";
import { callAi } from "../../core/ai.js";
import type { GlobalOptions } from "../../core/types.js";
import { roastSystemPrompt } from "../../prompts/roast.js";
import { showSpinner } from "../../ui/spinner.js";

const ROASTABLE_EXTENSIONS = new Set([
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
  ".css",
  ".scss",
  ".sql",
]);

const MAX_FILE_SIZE = 50_000;

export async function roastCommand(
  target: string,
  options: GlobalOptions & {
    severity?: "gentle" | "medium" | "brutal";
  },
): Promise<void> {
  const severity =
    (options.severity as "gentle" | "medium" | "brutal") || "medium";
  let fileContent: string;
  let fileName: string;

  const stat = statSync(target, { throwIfNoEntry: false });
  if (!stat) {
    console.log(chalk.red(`✗ File not found: ${target}`));
    process.exit(1);
  }

  if (stat.isDirectory()) {
    const files = findRoastableFiles(target, 5);
    if (files.length === 0) {
      console.log(chalk.red("✗ No roastable source files found in directory."));
      process.exit(1);
    }
    fileName = target;
    fileContent = files
      .map((f) => {
        const content = readFileSync(f, "utf-8");
        return `=== FILE: ${f} ===\n${content.slice(0, 10000)}\n`;
      })
      .join("\n");
  } else {
    fileName = target;
    fileContent = readFileSync(target, "utf-8");
    if (fileContent.length > MAX_FILE_SIZE) {
      fileContent = `${fileContent.slice(0, MAX_FILE_SIZE)}\n... (truncated)`;
    }
  }

  const severityEmoji = { gentle: "😊", medium: "🔥", brutal: "💀" };
  console.log("");
  console.log(
    chalk.bold(
      `${severityEmoji[severity]} Roast mode: ${severity.toUpperCase()}`,
    ),
  );
  console.log("");

  const spinner = showSpinner("Reading your code... this might hurt...");
  let started = false;

  await callAi({
    system: roastSystemPrompt(severity),
    prompt: `Roast this code:\n\nFilename: ${fileName}\n\n${fileContent}`,
    options,
    commandName: "roast",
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

function findRoastableFiles(dir: string, max: number): string[] {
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
      if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
      const full = join(d, entry.name);
      if (entry.isDirectory()) {
        walk(full, depth + 1);
      } else if (ROASTABLE_EXTENSIONS.has(extname(entry.name))) {
        files.push(full);
      }
    }
  }

  walk(dir, 0);
  return files;
}
