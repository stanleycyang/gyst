import chalk from "chalk";
import type { Provider } from "../../core/types.js";
import { validateApiKey } from "../../core/validate-key.js";
import {
  getConfig,
  hasAnyApiKey,
  saveConfig,
  setApiKey,
  updateConfig,
} from "../../storage/config.js";
import { drawBox } from "../../ui/box.js";
import {
  askChoice,
  askConfirm,
  askInput,
  askMaskedInput,
} from "../../ui/prompt.js";
import { showSpinner } from "../../ui/spinner.js";

interface ProviderInfo {
  value: Provider;
  label: string;
  description: string;
  keyUrl: string;
  models: { value: string; label: string }[];
}

const PROVIDERS: ProviderInfo[] = [
  {
    value: "anthropic",
    label: "Anthropic (Claude)",
    description: "Best overall quality (recommended)",
    keyUrl: "https://console.anthropic.com/settings/keys",
    models: [
      { value: "claude-sonnet", label: "claude-sonnet (recommended)" },
      { value: "claude-haiku", label: "claude-haiku" },
      { value: "claude-opus", label: "claude-opus" },
    ],
  },
  {
    value: "openai",
    label: "OpenAI (GPT-4o)",
    description: "Fast, widely used",
    keyUrl: "https://platform.openai.com/api-keys",
    models: [
      { value: "gpt-4o", label: "gpt-4o (recommended)" },
      { value: "gpt-4o-mini", label: "gpt-4o-mini" },
      { value: "gpt-4.1", label: "gpt-4.1" },
      { value: "gpt-4.1-mini", label: "gpt-4.1-mini" },
    ],
  },
  {
    value: "google",
    label: "Google (Gemini)",
    description: "Generous free tier",
    keyUrl: "https://aistudio.google.com/apikey",
    models: [
      { value: "gemini-flash", label: "gemini-flash (recommended)" },
      { value: "gemini-pro", label: "gemini-pro" },
    ],
  },
  {
    value: "groq",
    label: "Groq (Llama 3)",
    description: "Fastest open-source inference",
    keyUrl: "https://console.groq.com/keys",
    models: [{ value: "llama3", label: "llama3" }],
  },
  {
    value: "deepseek",
    label: "DeepSeek",
    description: "Budget-friendly",
    keyUrl: "https://platform.deepseek.com/api_keys",
    models: [{ value: "deepseek", label: "deepseek" }],
  },
  {
    value: "ollama",
    label: "Ollama (local)",
    description: "Free, fully offline",
    keyUrl: "",
    models: [{ value: "local:llama3.2", label: "llama3.2 (default)" }],
  },
];

export async function setupCommand(options: {
  provider?: string;
  key?: string;
  nonInteractive?: boolean;
}): Promise<void> {
  // Non-interactive mode
  if (options.nonInteractive) {
    return nonInteractiveSetup(options);
  }

  console.log(
    chalk.bold.cyan(`
   ██████╗ ██╗   ██╗███████╗████████╗
  ██╔════╝ ╚██╗ ██╔╝██╔════╝╚══██╔══╝
  ██║  ███╗ ╚████╔╝ ███████╗   ██║
  ██║   ██║  ╚██╔╝  ╚════██║   ██║
  ╚██████╔╝   ██║   ███████║   ██║
   ╚═════╝    ╚═╝   ╚══════╝   ╚═╝
`),
  );
  console.log(
    chalk.dim("  Welcome! Let's get you set up in under 2 minutes.\n"),
  );

  // Check for existing config
  if (hasAnyApiKey()) {
    const overwrite = await askConfirm(
      "You already have API keys configured. Continue and update?",
      true,
    );
    if (!overwrite) {
      console.log(chalk.dim("\n  Setup cancelled.\n"));
      return;
    }
    console.log("");
  }

  let addMore = true;
  let stepOffset = 0;
  let firstModel: string | undefined;

  while (addMore) {
    // Step 1: Choose provider
    console.log(
      chalk.bold.cyan(`  Step ${1 + stepOffset}/4: Choose your AI provider`),
    );
    const provider = await askChoice<Provider>(
      "",
      PROVIDERS.map((p) => ({
        value: p.value,
        label: p.label,
        description: p.description,
      })),
    );
    const providerInfo = PROVIDERS.find((p) => p.value === provider);
    if (!providerInfo) continue;
    console.log("");

    // Step 2: Enter API key (skip for Ollama)
    if (provider !== "ollama") {
      console.log(
        chalk.bold.cyan(`  Step ${2 + stepOffset}/4: Enter your API key`),
      );
      console.log(chalk.dim(`  Get your key at: ${providerInfo.keyUrl}`));
      const key = await askMaskedInput("API Key");

      if (!key) {
        console.log(
          chalk.red("  ✗ No key provided. Skipping this provider.\n"),
        );
        continue;
      }

      // Validate
      const spinner = showSpinner("Validating...");
      const result = await validateApiKey(provider, key);
      spinner.stop();

      if (result.valid) {
        console.log(chalk.green("  ✓ Key works!\n"));
        setApiKey(provider, key);
      } else {
        console.log(chalk.red(`  ✗ ${result.error || "Invalid key"}\n`));
        const tryAnyway = await askConfirm("Save this key anyway?", false);
        if (tryAnyway) {
          setApiKey(provider, key);
        } else {
          continue;
        }
        console.log("");
      }
    } else {
      // Ollama — validate connectivity
      console.log(
        chalk.bold.cyan(`  Step ${2 + stepOffset}/4: Check Ollama connection`),
      );
      const baseUrl = await askInput("Ollama URL", {
        default: "http://localhost:11434",
      });
      const spinner = showSpinner("Connecting...");
      const result = await validateApiKey("ollama", "", baseUrl);
      spinner.stop();

      if (result.valid) {
        console.log(chalk.green("  ✓ Connected to Ollama!\n"));
        updateConfig({ ollamaBaseUrl: baseUrl });
      } else {
        console.log(chalk.yellow(`  ⚠ ${result.error}`));
        console.log(
          chalk.dim("  You can still use Ollama when it's running.\n"),
        );
        updateConfig({ ollamaBaseUrl: baseUrl });
      }
    }

    // Step 3: Choose default model
    console.log(
      chalk.bold.cyan(`  Step ${3 + stepOffset}/4: Choose your default model`),
    );
    const model = await askChoice(
      "",
      providerInfo.models.map((m) => ({
        value: m.value,
        label: m.label,
      })),
    );
    if (!firstModel) firstModel = model;
    console.log("");

    // Step 4: Preferences (only on first provider)
    if (stepOffset === 0) {
      console.log(chalk.bold.cyan(`  Step ${4 + stepOffset}/4: Preferences`));

      const severity = await askInput("Roast severity [gentle/medium/brutal]", {
        default: "medium",
      });
      const days = await askInput("Standup lookback days [1-14]", {
        default: "1",
      });
      const autoExec = await askConfirm("Auto-execute git commands?", false);

      const config = getConfig();
      saveConfig({
        ...config,
        preferences: {
          ...config.preferences,
          roastSeverity: (["gentle", "medium", "brutal"].includes(severity)
            ? severity
            : "medium") as "gentle" | "medium" | "brutal",
          standupDays: Math.max(1, Math.min(14, parseInt(days, 10) || 1)),
          gitAutoExecute: autoExec,
        },
      });
      console.log("");
    }

    // Set the default model from the first provider configured
    if (firstModel === model) {
      updateConfig({ defaultModel: model, defaultProvider: provider });
    }

    // Add another?
    addMore = await askConfirm("Add another provider?", false);
    if (addMore) {
      stepOffset += 4;
      console.log("");
    }
  }

  // Summary
  const config = getConfig();
  const configuredProviders = config.keys
    ? Object.entries(config.keys)
        .filter(([, v]) => v)
        .map(([k]) => k)
    : [];
  if (config.ollamaBaseUrl) configuredProviders.push("ollama");

  const maskedKey = getMaskedKey(config, config.defaultProvider);

  console.log("");
  console.log(
    drawBox({
      title: "✓ Setup complete!",
      content: [
        `Provider: ${chalk.bold(config.defaultProvider || "none")}`,
        `Model:    ${chalk.bold(config.defaultModel || "none")}`,
        maskedKey ? `Key:      ${chalk.dim(maskedKey)}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
      borderColor: "green",
    }),
  );

  console.log("");
  console.log(chalk.dim("  Try these:"));
  console.log(chalk.cyan('    $ gyst git "undo my last commit"'));
  console.log(chalk.cyan("    $ gyst review src/"));
  console.log(chalk.cyan("    $ gyst roast index.ts --severity brutal"));
  console.log("");
}

function getMaskedKey(
  config: ReturnType<typeof getConfig>,
  provider?: Provider,
): string {
  if (!provider || !config.keys) return "";
  const key = config.keys[provider as keyof typeof config.keys];
  if (!key) return "";
  if (key.length <= 8) return "****";
  return `${key.slice(0, 6)}...${key.slice(-4)}`;
}

async function nonInteractiveSetup(options: {
  provider?: string;
  key?: string;
}): Promise<void> {
  if (!options.provider) {
    console.log(chalk.red("✗ --provider is required in non-interactive mode"));
    process.exit(1);
    return;
  }

  const provider = options.provider as Provider;
  const providerInfo = PROVIDERS.find((p) => p.value === provider);
  if (!providerInfo) {
    console.log(chalk.red(`✗ Unknown provider: ${provider}`));
    process.exit(1);
    return;
  }

  if (provider !== "ollama" && !options.key) {
    console.log(chalk.red("✗ --key is required for non-Ollama providers"));
    process.exit(1);
    return;
  }

  if (options.key) {
    setApiKey(provider, options.key);
  }

  const defaultModel = providerInfo.models[0].value;
  updateConfig({ defaultModel, defaultProvider: provider });

  console.log(
    chalk.green(
      `✓ Configured ${providerInfo.label} with model ${defaultModel}`,
    ),
  );
}
