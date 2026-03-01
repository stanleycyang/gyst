import chalk from "chalk";
import { MODEL_ALIASES } from "../../core/models.js";
import type { GlobalOptions } from "../../core/types.js";
import { getConfig, saveConfig, setApiKey } from "../../storage/config.js";

export async function configCommand(
  action: string | undefined,
  args: string[],
  _options: GlobalOptions,
): Promise<void> {
  if (!action || action === "show") {
    showConfig();
    return;
  }

  if (action === "set") {
    await handleSet(args);
    return;
  }

  if (action === "reset") {
    saveConfig({});
    console.log(chalk.green("  ✓ Configuration reset to defaults."));
    return;
  }

  console.log(chalk.red(`✗ Unknown config action: ${action}`));
  console.log(chalk.dim("  Available actions: show, set, reset"));
  console.log("");
  console.log(chalk.dim("  Examples:"));
  console.log(chalk.dim("    gyst config show"));
  console.log(chalk.dim("    gyst config set key anthropic sk-ant-..."));
  console.log(chalk.dim("    gyst config set model claude-sonnet"));
  console.log(chalk.dim("    gyst config reset"));
}

function showConfig(): void {
  const config = getConfig();

  console.log("");
  console.log(chalk.bold("⚙️  gyst Configuration"));
  console.log("");

  // Show current settings
  console.log(
    chalk.cyan("  Default Model:    ") +
      (config.defaultModel || chalk.dim("claude-sonnet")),
  );
  console.log(
    chalk.cyan("  Default Provider: ") +
      (config.defaultProvider || chalk.dim("(auto from model)")),
  );
  console.log(
    chalk.cyan("  Ollama Base URL:  ") +
      (config.ollamaBaseUrl || chalk.dim("http://localhost:11434")),
  );
  console.log("");

  // Show API keys (masked)
  console.log(chalk.bold("  API Keys:"));
  const providers = [
    "anthropic",
    "openai",
    "google",
    "groq",
    "deepseek",
  ] as const;
  for (const provider of providers) {
    const envVarMap: Record<string, string> = {
      anthropic: "ANTHROPIC_API_KEY",
      openai: "OPENAI_API_KEY",
      google: "GOOGLE_GENERATIVE_AI_API_KEY",
      groq: "GROQ_API_KEY",
      deepseek: "DEEPSEEK_API_KEY",
    };
    const envKey = process.env[envVarMap[provider]];
    const configKey = config.keys?.[provider];
    const key = envKey || configKey;

    if (key) {
      const masked = `${key.slice(0, 8)}...${key.slice(-4)}`;
      const source = envKey ? chalk.dim(" (env)") : chalk.dim(" (config)");
      console.log(`    ${chalk.green("✓")} ${provider}: ${masked}${source}`);
    } else {
      console.log(`    ${chalk.dim("✗")} ${provider}: ${chalk.dim("not set")}`);
    }
  }

  console.log("");

  // Show preferences
  if (config.preferences) {
    console.log(chalk.bold("  Preferences:"));
    if (config.preferences.roastSeverity) {
      console.log(`    Roast severity: ${config.preferences.roastSeverity}`);
    }
    if (config.preferences.standupDays) {
      console.log(`    Standup days: ${config.preferences.standupDays}`);
    }
    console.log("");
  }

  // Show available models
  console.log(chalk.bold("  Available Models:"));
  const grouped = new Map<string, string[]>();
  for (const [alias, def] of Object.entries(MODEL_ALIASES)) {
    const existing = grouped.get(def.provider) || [];
    existing.push(alias);
    grouped.set(def.provider, existing);
  }
  for (const [provider, aliases] of grouped) {
    console.log(`    ${chalk.cyan(provider)}: ${aliases.join(", ")}`);
  }
  console.log(`    ${chalk.cyan("ollama")}: local:<model-name>`);
  console.log("");
}

async function handleSet(args: string[]): Promise<void> {
  if (args.length < 2) {
    console.log(
      chalk.red(
        "✗ Usage: gyst config set <key|model|provider|preference> <value...>",
      ),
    );
    console.log("");
    console.log(chalk.dim("  Examples:"));
    console.log(
      chalk.dim("    gyst config set key anthropic sk-ant-api03-..."),
    );
    console.log(chalk.dim("    gyst config set key openai sk-..."));
    console.log(chalk.dim("    gyst config set model claude-sonnet"));
    console.log(chalk.dim("    gyst config set provider anthropic"));
    return;
  }

  const [type, ...values] = args;

  switch (type) {
    case "key": {
      if (values.length < 2) {
        console.log(
          chalk.red("✗ Usage: gyst config set key <provider> <api-key>"),
        );
        return;
      }
      const [provider, key] = values;
      setApiKey(provider, key);
      console.log(chalk.green(`  ✓ API key saved for ${provider}`));
      break;
    }
    case "model": {
      const config = getConfig();
      config.defaultModel = values[0];
      saveConfig(config);
      console.log(chalk.green(`  ✓ Default model set to ${values[0]}`));
      break;
    }
    case "provider": {
      const config = getConfig();
      config.defaultProvider =
        values[0] as import("../../core/types.js").Provider;
      saveConfig(config);
      console.log(chalk.green(`  ✓ Default provider set to ${values[0]}`));
      break;
    }
    case "preference": {
      if (values.length < 2) {
        console.log(
          chalk.red("✗ Usage: gyst config set preference <name> <value>"),
        );
        return;
      }
      const config = getConfig();
      if (!config.preferences) config.preferences = {};
      const [prefName, prefValue] = values;
      if (prefName === "roastSeverity") {
        config.preferences.roastSeverity = prefValue as
          | "gentle"
          | "medium"
          | "brutal";
      } else if (prefName === "standupDays") {
        config.preferences.standupDays = parseInt(prefValue, 10);
      } else if (prefName === "gitAutoExecute") {
        config.preferences.gitAutoExecute = prefValue === "true";
      }
      saveConfig(config);
      console.log(
        chalk.green(`  ✓ Preference ${prefName} set to ${prefValue}`),
      );
      break;
    }
    default:
      console.log(chalk.red(`✗ Unknown config type: ${type}`));
      console.log(chalk.dim("  Valid types: key, model, provider, preference"));
  }
}
