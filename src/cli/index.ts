import chalk from "chalk";
import { Command } from "commander";

const VERSION = "0.1.0";

const program = new Command();

const BANNER =
  chalk.bold.cyan(`
   ██████╗ ██╗   ██╗███████╗████████╗
  ██╔════╝ ╚██╗ ██╔╝██╔════╝╚══██╔══╝
  ██║  ███╗ ╚████╔╝ ███████╗   ██║
  ██║   ██║  ╚██╔╝  ╚════██║   ██║
  ╚██████╔╝   ██║   ███████║   ██║
   ╚═════╝    ╚═╝   ╚══════╝   ╚═╝
`) + chalk.dim("  Get your sh*t together.\n");

program
  .name("gyst")
  .description(`${BANNER}  AI-powered developer toolkit for your terminal`)
  .version(VERSION)
  .option("-m, --model <model>", "AI model to use")
  .option(
    "-p, --provider <provider>",
    "AI provider (anthropic|openai|google|groq|ollama)",
  )
  .option("--local", "Use local Ollama model")
  .option("--temperature <n>", "Temperature", parseFloat)
  .option("--max-tokens <n>", "Max tokens", parseInt)
  .option("--json", "Output as JSON")
  .option("--no-color", "Disable colors")
  .option("-v, --verbose", "Verbose output");

// --- gyst git ---
program
  .command("git")
  .description("Translate natural language to git commands")
  .argument("<instruction...>", "What you want to do in plain English")
  .action(async (instructionParts, cmdOpts) => {
    const { gitCommand } = await import("./commands/git.js");
    const instruction = instructionParts.join(" ");
    await gitCommand(instruction, { ...program.opts(), ...cmdOpts });
  });

// --- gyst review ---
program
  .command("review")
  .description("AI code review with actionable fixes")
  .argument("<target>", "File or directory to review")
  .option("--fix", "Auto-apply suggested fixes to source files")
  .option(
    "-s, --severity <level>",
    "Minimum severity to show: critical, warning, suggestion, nitpick",
    "nitpick",
  )
  .action(async (target, cmdOpts) => {
    const { reviewCommand } = await import("./commands/review.js");
    await reviewCommand(target, { ...program.opts(), ...cmdOpts });
  });

// --- gyst roast ---
program
  .command("roast")
  .description("Get a brutally honest (and funny) code review")
  .argument("<target>", "File or directory to roast")
  .option(
    "-s, --severity <level>",
    "Roast severity: gentle, medium, brutal",
    "medium",
  )
  .action(async (target, cmdOpts) => {
    const { roastCommand } = await import("./commands/roast.js");
    await roastCommand(target, { ...program.opts(), ...cmdOpts });
  });

// --- gyst wtf ---
program
  .command("wtf")
  .description("Explain any error message and how to fix it")
  .argument("[error...]", "The error message (or pipe via stdin)")
  .action(async (errorParts, cmdOpts) => {
    const { wtfCommand } = await import("./commands/wtf.js");

    let error: string;
    if (errorParts && errorParts.length > 0) {
      error = errorParts.join(" ");
    } else if (!process.stdin.isTTY) {
      // Read from stdin (piped input)
      const chunks: Buffer[] = [];
      for await (const chunk of process.stdin) {
        chunks.push(chunk);
      }
      error = Buffer.concat(chunks).toString("utf-8").trim();
    } else {
      console.log(
        chalk.red(
          '✗ No error message provided. Usage: gyst wtf "your error message"',
        ),
      );
      console.log(chalk.dim("  Or pipe it: some-command 2>&1 | gyst wtf"));
      process.exit(1);
    }

    await wtfCommand(error, { ...program.opts(), ...cmdOpts });
  });

// --- gyst standup ---
program
  .command("standup")
  .description("Generate standup update from git history")
  .option("--since <time>", 'Time range (e.g., "yesterday", "3 days ago")')
  .option("-d, --days <n>", "Number of days to look back", parseInt)
  .option("--format <format>", "Output format: text, slack, json", "text")
  .action(async (cmdOpts) => {
    const { standupCommand } = await import("./commands/standup.js");
    await standupCommand({ ...program.opts(), ...cmdOpts });
  });

// --- gyst readme ---
program
  .command("readme")
  .description("Generate a README from your codebase")
  .option("-o, --output <path>", "Output file path")
  .option(
    "--style <style>",
    "README style: minimal, detailed, startup",
    "detailed",
  )
  .option("--dry-run", "Print to stdout instead of writing file")
  .action(async (cmdOpts) => {
    const { readmeCommand } = await import("./commands/readme.js");
    await readmeCommand({ ...program.opts(), ...cmdOpts });
  });

// --- gyst explain ---
program
  .command("explain")
  .description("Explain what code does in plain English")
  .argument("<target>", "File or directory to explain")
  .action(async (target, cmdOpts) => {
    const { explainCommand } = await import("./commands/explain.js");
    await explainCommand(target, { ...program.opts(), ...cmdOpts });
  });

// --- gyst config ---
program
  .command("config")
  .description("Manage configuration and API keys")
  .argument("[action]", "Action: set, show, reset")
  .argument("[args...]", "Action arguments")
  .action(async (action, args, cmdOpts) => {
    const { configCommand } = await import("./commands/config.js");
    await configCommand(action, args, { ...program.opts(), ...cmdOpts });
  });

// Handle no command — show help
if (process.argv.length <= 2) {
  program.outputHelp();
  process.exit(0);
}

program.parse();
