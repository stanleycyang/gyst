import { createInterface } from "node:readline";
import chalk from "chalk";

/**
 * Ask user to choose from a numbered list of options.
 * Returns the value of the selected option.
 */
export async function askChoice<T extends string>(
  question: string,
  choices: { value: T; label: string; description?: string }[],
): Promise<T> {
  console.log(chalk.bold(`  ${question}`));
  for (let i = 0; i < choices.length; i++) {
    const c = choices[i];
    const num = chalk.cyan(`    ${i + 1}.`);
    const desc = c.description ? chalk.dim(` — ${c.description}`) : "";
    console.log(`${num} ${c.label}${desc}`);
  }

  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await new Promise<string>((resolve) => {
    rl.question(chalk.cyan("  > "), resolve);
  });
  rl.close();

  const idx = parseInt(answer.trim(), 10) - 1;
  if (idx >= 0 && idx < choices.length) {
    return choices[idx].value;
  }
  // Default to first choice
  return choices[0].value;
}

/**
 * Ask user for text input with optional default.
 */
export async function askInput(
  question: string,
  opts?: { default?: string },
): Promise<string> {
  const defaultHint = opts?.default ? chalk.dim(` (${opts.default})`) : "";
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await new Promise<string>((resolve) => {
    rl.question(`  ${question}${defaultHint}: `, resolve);
  });
  rl.close();

  return answer.trim() || opts?.default || "";
}

/**
 * Ask a yes/no confirmation question.
 */
export async function askConfirm(
  question: string,
  defaultYes = true,
): Promise<boolean> {
  const hint = defaultYes ? "Y/n" : "y/N";
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await new Promise<string>((resolve) => {
    rl.question(`  ${question} (${hint}): `, resolve);
  });
  rl.close();

  const val = answer.trim().toLowerCase();
  if (val === "") return defaultYes;
  return val === "y" || val === "yes";
}

/**
 * Ask for masked input (shows * per character).
 * Falls back to plain readline if not a TTY.
 */
export async function askMaskedInput(question: string): Promise<string> {
  if (!process.stdin.isTTY) {
    return askInput(question);
  }

  return new Promise<string>((resolve) => {
    const rl = createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    process.stdout.write(`  ${question}: `);

    const stdin = process.stdin;
    const wasRaw = stdin.isRaw;
    stdin.setRawMode(true);

    let input = "";
    rl.close();

    const onData = (buf: Buffer) => {
      const char = buf.toString("utf-8");

      if (char === "\n" || char === "\r") {
        stdin.setRawMode(wasRaw ?? false);
        stdin.removeListener("data", onData);
        process.stdout.write("\n");
        resolve(input);
      } else if (char === "\u0003") {
        // Ctrl+C
        stdin.setRawMode(wasRaw ?? false);
        stdin.removeListener("data", onData);
        process.stdout.write("\n");
        process.exit(130);
      } else if (char === "\u007F" || char === "\b") {
        // Backspace
        if (input.length > 0) {
          input = input.slice(0, -1);
          process.stdout.write("\b \b");
        }
      } else if (char.charCodeAt(0) >= 32) {
        input += char;
        process.stdout.write("*");
      }
    };

    stdin.on("data", onData);
  });
}
