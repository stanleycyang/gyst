import chalk from "chalk";
import { callAi } from "../../core/ai.js";
import { getProjectContext } from "../../core/context.js";
import type { GlobalOptions } from "../../core/types.js";
import { wtfSystemPrompt } from "../../prompts/wtf.js";
import { showSpinner } from "../../ui/spinner.js";

export async function wtfCommand(
  error: string,
  options: GlobalOptions,
): Promise<void> {
  let projectContext: import("../../core/types.js").ProjectContext | undefined;
  try {
    projectContext = getProjectContext();
  } catch {
    /* not in a project dir — that's fine */
  }

  console.log("");
  console.log(
    chalk.red.dim(
      `  Error: ${error.slice(0, 200)}${error.length > 200 ? "..." : ""}`,
    ),
  );
  console.log("");

  const spinner = showSpinner("Diagnosing...");
  let started = false;

  await callAi({
    system: wtfSystemPrompt(projectContext),
    prompt: `Explain this error and how to fix it:\n\n${error}`,
    options,
    commandName: "wtf",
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
