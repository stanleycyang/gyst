import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import chalk from "chalk";
import { callAi } from "../../core/ai.js";
import { getProjectContext } from "../../core/context.js";
import type { GlobalOptions } from "../../core/types.js";
import { readmeSystemPrompt } from "../../prompts/readme.js";
import { showSpinner } from "../../ui/spinner.js";

export async function readmeCommand(
  options: GlobalOptions & {
    output?: string;
    style?: string;
    dryRun?: boolean;
  },
): Promise<void> {
  const cwd = process.cwd();
  const context = getProjectContext(cwd);
  let outputPath = options.output || join(cwd, "README.md");

  // Check for existing README
  if (existsSync(outputPath) && !options.dryRun && !options.output) {
    const safePath = join(cwd, "README.generated.md");
    console.log(
      chalk.yellow(
        `\n  ⚠️  README.md already exists. Output will be saved as README.generated.md`,
      ),
    );
    outputPath = safePath;
  }

  // Read key source files for context
  const sourceSnippets: string[] = [];
  if (context.entryPoint) {
    try {
      const content = readFileSync(join(cwd, context.entryPoint), "utf-8");
      sourceSnippets.push(
        `=== ${context.entryPoint} ===\n${content.slice(0, 5000)}`,
      );
    } catch {
      /* skip */
    }
  }

  const prompt = `Generate a README.md for this project:

PROJECT INFO:
- Name: ${context.name}
- Type: ${context.type}
- Framework: ${context.framework || "none"}
- Language: ${context.language}
- Package Manager: ${context.packageManager}
- Has Tests: ${context.hasTests}
- Has CI: ${context.hasCi}

SCRIPTS:
${Object.entries(context.scripts)
  .map(([k, v]) => `  ${k}: ${v}`)
  .join("\n")}

DEPENDENCIES:
${context.dependencies.join(", ")}

DEV DEPENDENCIES:
${context.devDependencies.join(", ")}

FILE STRUCTURE:
${context.fileTree}

${sourceSnippets.length > 0 ? `\nSOURCE FILES:\n${sourceSnippets.join("\n\n")}` : ""}

${options.style === "minimal" ? "Keep it SHORT — just the essentials (Quick Start, Install, Usage)." : ""}
${options.style === "startup" ? "Make it compelling — like a pitch. Sell the project to potential users and contributors." : ""}`;

  console.log("");
  const spinner = showSpinner("Analyzing project and generating README...");

  const readme = await callAi({
    system: readmeSystemPrompt(),
    prompt,
    options: { ...options, maxTokens: 4096 },
    commandName: "readme",
  });

  spinner.stop();

  if (options.dryRun || options.json) {
    console.log(readme);
    return;
  }

  writeFileSync(outputPath, readme);

  console.log(chalk.green(`  ✓ Generated ${outputPath}`));
  console.log(
    chalk.dim(
      `  ${readme.split("\n").length} lines, ${readme.length} characters`,
    ),
  );
  console.log("");
}
