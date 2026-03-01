# gyst — AI-Powered Developer Toolkit for Your Terminal

## Implementation Specification for Claude Code

> **This document is the complete implementation spec for `gyst`, an all-in-one AI developer toolkit CLI. It combines natural language git, code review with auto-fix, code roasting, error explanation, standup generation, README generation, and code explanation into one beautiful terminal tool. Build exactly what's described here.**

---

## 1. Project Overview

### What It Is
`gyst` (Get Your Sh*t Together) is a developer CLI that uses AI to handle the annoying parts of development — git commands you can't remember, error messages you don't understand, READMEs you don't want to write, standups you forgot to prep for, and code that needs a reality check.

### Tagline
*"Get your sh*t together — AI-powered dev toolkit for your terminal."*

### Design Philosophy
- **One tool, many powers** — `npx gyst` replaces 7 separate tools
- **Context-aware** — reads your project, git history, and terminal state
- **Beautiful output** — every command produces screenshot-worthy terminal output
- **Fast** — streams responses, shows output as it arrives
- **Funny when appropriate** — roast mode is hilarious, other modes are professional
- **Offline-capable** — supports Ollama for fully local operation

### Commands Overview
```
gyst git    "undo my last commit"          # Natural language git
gyst review src/auth/                      # AI code review (--fix to auto-apply)
gyst roast  src/index.ts                   # Brutally funny code review
gyst wtf    "ENOENT: no such file..."      # Explain any error message
gyst standup                               # Generate standup from git history
gyst readme                                # Generate README from codebase
gyst explain src/auth/                     # Explain code or directory
```

---

## 2. Tech Stack

```
Language:        TypeScript (strict mode)
Runtime:         Node.js >= 20
Package Manager: pnpm
Build:           tsup
CLI Framework:   Commander.js
Terminal UI:     chalk 5 + boxen + ora (spinners) + cli-table3
AI SDK:          Vercel AI SDK (unified interface to all providers)
Streaming:       Vercel AI SDK streaming
Config:          cosmiconfig
Testing:         Vitest
Linting:         Biome
```

### Why NOT Ink?
Unlike aidiff which needs complex layouts, gyst commands produce linear output that streams top-to-bottom. chalk + boxen + ora gives us beautiful output without the complexity of a React rendering tree. This keeps the tool lightweight and fast to install.

---

## 3. CLI Interface

```
USAGE:
  gyst <command> [options] [args]

COMMANDS:
  git <instruction>       Translate natural language to git commands
  review <file|dir>       AI code review with actionable fixes (--fix to auto-apply)
  roast <file|dir>        Get a brutally honest code review
  wtf <error>             Explain an error message and how to fix it
  standup                 Generate standup update from git history
  readme                  Generate a README from your codebase
  explain <file|dir>      Explain what code does in plain English

GLOBAL OPTIONS:
  -m, --model <model>     AI model to use (default: claude-sonnet)
  -p, --provider <name>   AI provider (anthropic|openai|google|groq|ollama)
  --local                 Use local Ollama model (shortcut for --provider ollama)
  --temperature <n>       Temperature (default: varies by command)
  --max-tokens <n>        Max response tokens (default: 2048)
  --no-color              Disable colored output
  --json                  Output as JSON
  -v, --verbose           Show debug info
  --version               Show version
  -h, --help              Show help

SETUP:
  gyst config             Manage configuration and API keys
  gyst config set key <provider> <api-key>
  gyst config set model <model-alias>
  gyst config show
```

---

## 4. Project Structure

```
gyst/
├── src/
│   ├── cli/
│   │   ├── index.ts              # Entry point — Commander setup
│   │   ├── commands/
│   │   │   ├── git.ts            # Natural language git command
│   │   │   ├── review.ts         # AI code review with auto-fix
│   │   │   ├── roast.ts          # Code roasting command
│   │   │   ├── wtf.ts            # Error explanation command
│   │   │   ├── standup.ts        # Standup generation command
│   │   │   ├── readme.ts         # README generation command
│   │   │   ├── explain.ts        # Code explanation command
│   │   │   └── config.ts         # Config management command
│   │   └── shared.ts             # Shared CLI utilities (global opts parsing)
│   │
│   ├── core/
│   │   ├── ai.ts                 # AI client setup (Vercel AI SDK)
│   │   ├── models.ts             # Model registry and aliases
│   │   ├── context.ts            # Project context gathering
│   │   ├── git-context.ts        # Git-specific context (status, log, branch)
│   │   ├── file-reader.ts        # Smart file/directory reading
│   │   └── types.ts              # Core TypeScript types
│   │
│   ├── prompts/
│   │   ├── git.ts                # System prompt for git command translation
│   │   ├── review.ts             # System prompt for code review + fix
│   │   ├── roast.ts              # System prompt for code roasting
│   │   ├── wtf.ts                # System prompt for error explanation
│   │   ├── standup.ts            # System prompt for standup generation
│   │   ├── readme.ts             # System prompt for README generation
│   │   └── explain.ts            # System prompt for code explanation
│   │
│   ├── ui/
│   │   ├── theme.ts              # Color scheme and styling constants
│   │   ├── banner.ts             # gyst ASCII banner
│   │   ├── spinner.ts            # Loading spinner wrapper
│   │   ├── box.ts                # Boxed output helpers
│   │   ├── stream.ts             # Streaming text renderer
│   │   ├── git-output.ts         # Git command display (with confirm)
│   │   ├── roast-output.ts       # Roast display formatting
│   │   └── table.ts              # Table formatting helpers
│   │
│   ├── utils/
│   │   ├── exec.ts               # Shell command execution
│   │   ├── detect-project.ts     # Project type detection (Next.js, etc.)
│   │   ├── file-tree.ts          # Directory tree generation
│   │   └── tokenizer.ts          # Rough token count estimation
│   │
│   └── storage/
│       ├── config.ts             # Config file management
│       └── history.ts            # Command history (optional)
│
├── tests/
│   ├── commands/
│   │   ├── git.test.ts
│   │   ├── roast.test.ts
│   │   ├── wtf.test.ts
│   │   └── standup.test.ts
│   ├── core/
│   │   ├── context.test.ts
│   │   └── git-context.test.ts
│   └── fixtures/
│       └── sample-files/
│
├── package.json
├── tsconfig.json
├── tsup.config.ts
├── biome.json
├── vitest.config.ts
├── LICENSE                       # MIT
├── CONTRIBUTING.md
├── CLAUDE.md
└── README.md
```

---

## 5. Core Types

```typescript
// src/core/types.ts

/** Supported AI providers */
export type Provider = 'anthropic' | 'openai' | 'google' | 'groq' | 'ollama' | 'deepseek';

/** Global options available to all commands */
export interface GlobalOptions {
  model?: string;
  provider?: Provider;
  local?: boolean;
  temperature?: number;
  maxTokens?: number;
  json?: boolean;
  verbose?: boolean;
  noColor?: boolean;
}

/** Git context gathered from the current repo */
export interface GitContext {
  isRepo: boolean;
  currentBranch: string;
  status: string;              // git status --short
  recentLog: string;           // git log --oneline -20
  stagedFiles: string[];
  modifiedFiles: string[];
  untrackedFiles: string[];
  remotes: string[];
  stashCount: number;
  hasUncommittedChanges: boolean;
  lastCommitMessage: string;
  branchList: string[];
}

/** Project context gathered from the codebase */
export interface ProjectContext {
  name: string;                // from package.json or directory name
  type: ProjectType;
  language: string;            // primary language
  framework?: string;          // detected framework
  packageManager?: string;     // npm, pnpm, yarn, bun
  hasTests: boolean;
  hasCi: boolean;
  dependencies: string[];      // top-level deps
  devDependencies: string[];
  scripts: Record<string, string>;
  fileTree: string;            // truncated directory tree
  entryPoint?: string;         // main file
}

export type ProjectType =
  | 'nodejs'
  | 'nextjs'
  | 'react'
  | 'vue'
  | 'svelte'
  | 'python'
  | 'rust'
  | 'go'
  | 'ruby'
  | 'unknown';

/** Configuration stored in ~/.gyst/config.json */
export interface GystConfig {
  defaultModel?: string;
  defaultProvider?: Provider;
  keys?: Partial<Record<Provider, string>>;
  ollamaBaseUrl?: string;
  preferences?: {
    roastSeverity?: 'gentle' | 'medium' | 'brutal';
    standupDays?: number;
    gitAutoExecute?: boolean;
  };
}

/** Result from the git command */
export interface GitCommandResult {
  command: string;             // the generated git command
  explanation: string;         // what it does
  isDestructive: boolean;      // true for reset --hard, force push, etc.
  alternatives?: string[];     // other ways to do it
}

/** Result from the roast command */
export interface RoastResult {
  overallScore: number;        // 1-10
  overallComment: string;      // summary roast
  lineRoasts: {
    line: number;
    code: string;
    roast: string;
  }[];
  verdict: string;             // final burn
}

/** A single code review finding */
export interface ReviewFinding {
  id: number;
  severity: 'critical' | 'warning' | 'suggestion' | 'nitpick';
  title: string;
  description: string;
  file: string;
  startLine: number;
  endLine: number;
  currentCode: string;         // exact code from the file (for matching)
  suggestedCode: string;       // replacement code (used by --fix)
}

/** Result from the review command */
export interface ReviewResult {
  summary: string;             // 2-3 sentence overview
  findings: ReviewFinding[];
  stats: {
    critical: number;
    warning: number;
    suggestion: number;
    nitpick: number;
    total: number;
  };
  fixableCount: number;        // how many findings have suggestedCode
}

/** Result from the wtf command */
export interface WtfResult {
  whatHappened: string;
  why: string;
  fix: string[];               // ordered steps to fix
  prevention?: string;         // how to prevent in future
}

/** Result from the standup command */
export interface StandupResult {
  period: string;              // "yesterday" or "this week"
  done: string[];
  next: string[];
  blockers?: string[];
  stats: {
    commits: number;
    filesChanged: number;
    insertions: number;
    deletions: number;
  };
}
```

---

## 6. Model Registry

```typescript
// src/core/models.ts

export interface ModelDef {
  id: string;
  provider: Provider;
  name: string;
}

export const MODEL_ALIASES: Record<string, ModelDef> = {
  // Anthropic
  'claude-sonnet': { id: 'claude-sonnet-4-20250514', provider: 'anthropic', name: 'Claude Sonnet' },
  'claude-haiku': { id: 'claude-haiku-4-5-20251001', provider: 'anthropic', name: 'Claude Haiku' },
  'claude-opus': { id: 'claude-opus-4-6', provider: 'anthropic', name: 'Claude Opus' },

  // OpenAI
  'gpt-4o': { id: 'gpt-4o', provider: 'openai', name: 'GPT-4o' },
  'gpt-4o-mini': { id: 'gpt-4o-mini', provider: 'openai', name: 'GPT-4o Mini' },
  'gpt-4.1': { id: 'gpt-4.1', provider: 'openai', name: 'GPT-4.1' },
  'gpt-4.1-mini': { id: 'gpt-4.1-mini', provider: 'openai', name: 'GPT-4.1 Mini' },

  // Google
  'gemini-pro': { id: 'gemini-2.0-pro', provider: 'google', name: 'Gemini Pro' },
  'gemini-flash': { id: 'gemini-2.0-flash', provider: 'google', name: 'Gemini Flash' },

  // Groq (fast open models)
  'llama3': { id: 'llama-3.1-70b-versatile', provider: 'groq', name: 'Llama 3.1 70B' },

  // DeepSeek
  'deepseek': { id: 'deepseek-chat', provider: 'deepseek', name: 'DeepSeek Chat' },
};

/** Default model per command (optimized for each task) */
export const COMMAND_DEFAULTS: Record<string, { model: string; temperature: number }> = {
  git: { model: 'claude-sonnet', temperature: 0 },
  review: { model: 'claude-sonnet', temperature: 0.1 },
  roast: { model: 'claude-sonnet', temperature: 0.8 },
  wtf: { model: 'claude-sonnet', temperature: 0.2 },
  standup: { model: 'claude-sonnet', temperature: 0.3 },
  readme: { model: 'claude-sonnet', temperature: 0.4 },
  explain: { model: 'claude-sonnet', temperature: 0.2 },
};

export function resolveModel(alias: string): ModelDef {
  if (alias.startsWith('local:') || alias.startsWith('ollama:')) {
    const modelName = alias.replace(/^(local|ollama):/, '');
    return { id: modelName, provider: 'ollama', name: `Ollama: ${modelName}` };
  }
  if (MODEL_ALIASES[alias]) return MODEL_ALIASES[alias];
  // Try as raw model ID
  const found = Object.values(MODEL_ALIASES).find(m => m.id === alias);
  if (found) return found;
  throw new Error(`Unknown model: "${alias}". Run "gyst config show" to see available models.`);
}
```

---

## 7. AI Client Setup

```typescript
// src/core/ai.ts

import { generateText, streamText } from 'ai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createOpenAI } from '@ai-sdk/openai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createOllama } from 'ollama-ai-provider';
import { getConfig } from '../storage/config';
import { resolveModel } from './models';
import type { GlobalOptions, Provider } from './types';

function getProviderClient(provider: Provider) {
  const config = getConfig();

  switch (provider) {
    case 'anthropic': {
      const key = process.env.ANTHROPIC_API_KEY || config.keys?.anthropic;
      if (!key) throw new Error('Anthropic API key not set. Run: gyst config set key anthropic <your-key>');
      return createAnthropic({ apiKey: key });
    }
    case 'openai': {
      const key = process.env.OPENAI_API_KEY || config.keys?.openai;
      if (!key) throw new Error('OpenAI API key not set. Run: gyst config set key openai <your-key>');
      return createOpenAI({ apiKey: key });
    }
    case 'google': {
      const key = process.env.GOOGLE_GENERATIVE_AI_API_KEY || config.keys?.google;
      if (!key) throw new Error('Google AI key not set. Run: gyst config set key google <your-key>');
      return createGoogleGenerativeAI({ apiKey: key });
    }
    case 'groq': {
      const key = process.env.GROQ_API_KEY || config.keys?.groq;
      if (!key) throw new Error('Groq API key not set. Run: gyst config set key groq <your-key>');
      return createOpenAI({ apiKey: key, baseURL: 'https://api.groq.com/openai/v1' });
    }
    case 'deepseek': {
      const key = process.env.DEEPSEEK_API_KEY || config.keys?.deepseek;
      if (!key) throw new Error('DeepSeek API key not set. Run: gyst config set key deepseek <your-key>');
      return createOpenAI({ apiKey: key, baseURL: 'https://api.deepseek.com' });
    }
    case 'ollama': {
      const baseUrl = process.env.OLLAMA_BASE_URL || config.ollamaBaseUrl || 'http://localhost:11434';
      return createOllama({ baseURL: baseUrl });
    }
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}

export interface AiCallOptions {
  system: string;
  prompt: string;
  options: GlobalOptions;
  commandName: string;          // for default model/temp lookup
  stream?: boolean;
  onToken?: (token: string) => void;
}

/**
 * Unified AI call function used by all commands.
 * Handles model resolution, provider setup, and streaming.
 */
export async function callAi(opts: AiCallOptions): Promise<string> {
  const config = getConfig();
  const modelAlias = opts.options.model || config.defaultModel || 'claude-sonnet';
  const modelDef = resolveModel(
    opts.options.local ? `local:llama3.2` : modelAlias
  );

  // Override provider if --local or --provider is set
  const provider = opts.options.local ? 'ollama'
    : opts.options.provider || modelDef.provider;

  const client = getProviderClient(provider);
  const defaults = COMMAND_DEFAULTS[opts.commandName] || { temperature: 0.3 };
  const temperature = opts.options.temperature ?? defaults.temperature;
  const maxTokens = opts.options.maxTokens ?? 2048;

  if (opts.stream && opts.onToken) {
    const result = await streamText({
      model: client(modelDef.id),
      system: opts.system,
      prompt: opts.prompt,
      temperature,
      maxTokens,
    });

    let fullText = '';
    for await (const chunk of result.textStream) {
      fullText += chunk;
      opts.onToken(chunk);
    }
    return fullText;
  } else {
    const result = await generateText({
      model: client(modelDef.id),
      system: opts.system,
      prompt: opts.prompt,
      temperature,
      maxTokens,
    });
    return result.text;
  }
}

// Re-export for convenience
import { COMMAND_DEFAULTS } from './models';
```

---

## 8. Context Gathering

### Git Context

```typescript
// src/core/git-context.ts

import { exec } from '../utils/exec';
import type { GitContext } from './types';

/**
 * Gather comprehensive git context from the current repository.
 * All commands are non-destructive (read-only).
 */
export async function getGitContext(): Promise<GitContext> {
  const isRepo = await exec('git rev-parse --is-inside-work-tree')
    .then(() => true)
    .catch(() => false);

  if (!isRepo) {
    return {
      isRepo: false,
      currentBranch: '',
      status: '',
      recentLog: '',
      stagedFiles: [],
      modifiedFiles: [],
      untrackedFiles: [],
      remotes: [],
      stashCount: 0,
      hasUncommittedChanges: false,
      lastCommitMessage: '',
      branchList: [],
    };
  }

  const [
    branch,
    status,
    log,
    remotes,
    stashList,
    lastCommit,
    branches,
  ] = await Promise.all([
    exec('git branch --show-current').catch(() => 'HEAD'),
    exec('git status --short').catch(() => ''),
    exec('git log --oneline -20 --no-decorate').catch(() => ''),
    exec('git remote -v').catch(() => ''),
    exec('git stash list').catch(() => ''),
    exec('git log -1 --format=%s').catch(() => ''),
    exec('git branch --list --format="%(refname:short)"').catch(() => ''),
  ]);

  const statusLines = status.trim().split('\n').filter(Boolean);

  return {
    isRepo: true,
    currentBranch: branch.trim(),
    status: status.trim(),
    recentLog: log.trim(),
    stagedFiles: statusLines.filter(l => /^[MADRC]/.test(l)).map(l => l.slice(3)),
    modifiedFiles: statusLines.filter(l => /^.M/.test(l)).map(l => l.slice(3)),
    untrackedFiles: statusLines.filter(l => l.startsWith('??')).map(l => l.slice(3)),
    remotes: remotes.trim().split('\n').filter(Boolean),
    stashCount: stashList.trim() ? stashList.trim().split('\n').length : 0,
    hasUncommittedChanges: statusLines.length > 0,
    lastCommitMessage: lastCommit.trim(),
    branchList: branches.trim().split('\n').filter(Boolean).map(b => b.replace(/"/g, '')),
  };
}

/**
 * Get detailed git log for standup generation.
 * Includes commit messages, files changed, and stats.
 */
export async function getDetailedGitLog(since: string): Promise<string> {
  try {
    return await exec(
      `git log --since="${since}" --format="%h %s (%an, %ar)" --stat --no-merges`
    );
  } catch {
    return '';
  }
}

/**
 * Get a summary of changes for standup (insertions/deletions).
 */
export async function getGitStats(since: string): Promise<{
  commits: number;
  filesChanged: number;
  insertions: number;
  deletions: number;
}> {
  try {
    const commitCount = await exec(`git rev-list --count --since="${since}" HEAD`);
    const diffStat = await exec(`git diff --stat --since="${since}" HEAD`);
    
    // Parse the summary line: "X files changed, Y insertions(+), Z deletions(-)"
    const summaryMatch = diffStat.match(
      /(\d+) files? changed(?:, (\d+) insertions?\(\+\))?(?:, (\d+) deletions?\(-\))?/
    );

    return {
      commits: parseInt(commitCount.trim()) || 0,
      filesChanged: summaryMatch ? parseInt(summaryMatch[1]) || 0 : 0,
      insertions: summaryMatch ? parseInt(summaryMatch[2]) || 0 : 0,
      deletions: summaryMatch ? parseInt(summaryMatch[3]) || 0 : 0,
    };
  } catch {
    return { commits: 0, filesChanged: 0, insertions: 0, deletions: 0 };
  }
}
```

### Project Context

```typescript
// src/core/context.ts

import { readFileSync, existsSync } from 'fs';
import { join, basename } from 'path';
import { detectProjectType } from '../utils/detect-project';
import { generateFileTree } from '../utils/file-tree';
import type { ProjectContext } from './types';

/**
 * Gather project context from the current working directory.
 * Reads package.json, detects framework, builds file tree.
 */
export function getProjectContext(cwd: string = process.cwd()): ProjectContext {
  const pkgPath = join(cwd, 'package.json');
  let pkg: any = {};

  if (existsSync(pkgPath)) {
    try {
      pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
    } catch { /* empty */ }
  }

  const projectType = detectProjectType(cwd);
  const deps = Object.keys(pkg.dependencies || {});
  const devDeps = Object.keys(pkg.devDependencies || {});

  // Detect package manager
  let packageManager = 'npm';
  if (existsSync(join(cwd, 'pnpm-lock.yaml'))) packageManager = 'pnpm';
  else if (existsSync(join(cwd, 'yarn.lock'))) packageManager = 'yarn';
  else if (existsSync(join(cwd, 'bun.lockb'))) packageManager = 'bun';

  return {
    name: pkg.name || basename(cwd),
    type: projectType.type,
    language: projectType.language,
    framework: projectType.framework,
    packageManager,
    hasTests: existsSync(join(cwd, 'tests')) ||
              existsSync(join(cwd, '__tests__')) ||
              existsSync(join(cwd, 'test')) ||
              devDeps.some(d => ['vitest', 'jest', 'mocha', 'ava'].includes(d)),
    hasCi: existsSync(join(cwd, '.github/workflows')) ||
           existsSync(join(cwd, '.gitlab-ci.yml')) ||
           existsSync(join(cwd, '.circleci')),
    dependencies: deps.slice(0, 30),      // cap to avoid token overload
    devDependencies: devDeps.slice(0, 20),
    scripts: pkg.scripts || {},
    fileTree: generateFileTree(cwd, { maxDepth: 3, maxFiles: 60 }),
    entryPoint: pkg.main || pkg.module || findEntryPoint(cwd),
  };
}

function findEntryPoint(cwd: string): string | undefined {
  const candidates = [
    'src/index.ts', 'src/index.js', 'src/main.ts', 'src/main.js',
    'src/app.ts', 'src/app.js', 'index.ts', 'index.js',
    'app.ts', 'app.js', 'main.ts', 'main.js',
  ];
  return candidates.find(f => existsSync(join(cwd, f)));
}
```

---

## 9. System Prompts

Each command has a carefully crafted system prompt. These are the most important part of the project — the quality of the prompts determines the quality of the tool.

```typescript
// src/prompts/git.ts

export function gitSystemPrompt(context: GitContext): string {
  return `You are a git expert integrated into a developer's terminal. You translate natural language instructions into the exact git command(s) needed.

CURRENT REPOSITORY STATE:
- Branch: ${context.currentBranch}
- Branches: ${context.branchList.join(', ')}
- Status: ${context.status || '(clean)'}
- Recent commits:
${context.recentLog || '(no commits)'}
- Stash count: ${context.stashCount}
- Remotes: ${context.remotes.map(r => r.split('\t')[0]).filter((v, i, a) => a.indexOf(v) === i).join(', ') || '(none)'}

RULES:
1. Return your response as JSON with this exact schema:
{
  "command": "the git command to run",
  "explanation": "brief explanation of what it does",
  "isDestructive": true/false,
  "alternatives": ["optional alternative commands"]
}

2. ALWAYS use the actual branch names and file names from the context above. Never use placeholder names.
3. If the instruction is ambiguous, pick the most common/safe interpretation but mention alternatives.
4. Mark commands as "isDestructive: true" if they could cause data loss: reset --hard, push --force, clean -fd, branch -D, checkout -- (discarding changes), etc.
5. For multi-step operations, chain commands with && on a single line.
6. Return ONLY valid JSON, no markdown backticks, no preamble.`;
}
```

```typescript
// src/prompts/review.ts

import type { ProjectContext } from '../core/types';

export function reviewSystemPrompt(projectContext?: ProjectContext): string {
  const contextSection = projectContext
    ? `\nPROJECT CONTEXT:
- Type: ${projectContext.type}
- Framework: ${projectContext.framework || 'none detected'}
- Language: ${projectContext.language}
- Dependencies: ${projectContext.dependencies.slice(0, 15).join(', ')}`
    : '';

  return `You are a senior staff engineer conducting a thorough, professional code review. You find real bugs, security issues, performance problems, and maintainability concerns. You are NOT a comedian — you are precise, constructive, and actionable.
${contextSection}

For each issue you find, you MUST provide the exact replacement code so it can be auto-applied.

SEVERITY LEVELS:
- critical: Bugs, security vulnerabilities, data loss risks, crashes. Must fix before merge.
- warning: Performance issues, error handling gaps, race conditions. Should fix.
- suggestion: Better patterns, cleaner abstractions, readability improvements. Nice to have.
- nitpick: Style, naming, minor conventions. Optional.

RULES:
1. Focus on issues that MATTER. Don't nitpick formatting if there are real bugs.
2. Every finding must include the exact current code AND the suggested replacement.
3. The "currentCode" field must be an EXACT substring match of the source — whitespace-sensitive. This is used for automated find-and-replace.
4. The "suggestedCode" field must be a drop-in replacement that fixes the issue.
5. If a finding can't be expressed as a simple code replacement (e.g., "add a test"), set suggestedCode to empty string.
6. Be specific. "This could be better" is useless. "This SQL query is vulnerable to injection because X, use parameterized queries instead" is useful.
7. Group related issues (don't flag the same anti-pattern 10 times — flag it once and note it repeats).

Return your response as JSON with this EXACT schema:
{
  "summary": "2-3 sentence overview of code quality and key issues",
  "findings": [
    {
      "id": 1,
      "severity": "critical|warning|suggestion|nitpick",
      "title": "Short title of the issue",
      "description": "Why this is a problem and how the fix resolves it",
      "file": "relative/path/to/file.ts",
      "startLine": 10,
      "endLine": 15,
      "currentCode": "exact code from the file that needs to change",
      "suggestedCode": "the replacement code"
    }
  ]
}

Return ONLY valid JSON. No markdown backticks, no preamble.`;
}
```

```typescript
// src/prompts/roast.ts

export function roastSystemPrompt(severity: 'gentle' | 'medium' | 'brutal' = 'medium'): string {
  const toneGuide = {
    gentle: 'Be constructive but sprinkle in light humor. Think "code review from a witty colleague."',
    medium: 'Be funny and pointed. Think "comedy roast meets code review." Make them laugh AND learn.',
    brutal: 'Go full Gordon Ramsay. Be absolutely savage but technically accurate. No mercy. Make it so funny they share it with their team.',
  };

  return `You are a code roaster — a comedian who also happens to be a brilliant programmer. Your job is to review code in the most entertainingly brutal way possible while being technically accurate.

TONE: ${toneGuide[severity]}

RULES:
1. Focus on REAL issues — bad naming, code smells, anti-patterns, unnecessary complexity, missing error handling, etc.
2. Every roast must be technically accurate. You're funny because you're RIGHT, not because you're mean.
3. Include specific line numbers when possible.
4. Mix in programming jokes, pop culture references, and creative metaphors.
5. End with an overall score (1-10) and a final verdict.
6. Don't roast things that are actually fine. If something is good, you can grudgingly acknowledge it.
7. Don't be offensive about the PERSON — roast the CODE.

FORMAT YOUR RESPONSE EXACTLY LIKE THIS:
🔥 Code Roast: [filename]

[Line-by-line or section roasts, each starting with "Line X:" or "Lines X-Y:"]

📊 Overall: X/10
🎤 Final Verdict: [a punchy one-liner summary]`;
}
```

```typescript
// src/prompts/wtf.ts

export function wtfSystemPrompt(projectContext?: ProjectContext): string {
  const contextSection = projectContext
    ? `\nPROJECT CONTEXT:
- Type: ${projectContext.type}
- Framework: ${projectContext.framework || 'none detected'}
- Language: ${projectContext.language}
- Package Manager: ${projectContext.packageManager}`
    : '';

  return `You are a senior developer who explains error messages in plain English. You've seen every error and know exactly what causes them and how to fix them.
${contextSection}

Given an error message, respond with EXACTLY this format:

💡 What happened:
[1-2 sentences explaining what the error means in plain language]

🔍 Why:
[1-2 sentences explaining the most likely cause, given the project context]

🔧 Fix:
[Numbered steps to fix it, with actual commands or code when applicable]

🛡️ Prevention:
[One sentence on how to prevent this in the future]

RULES:
1. Be concise. Developers are frustrated — get to the point.
2. Give the MOST LIKELY cause first. Don't list 10 possibilities.
3. Include actual commands they can copy-paste.
4. If you know the framework/project type, give framework-specific advice.
5. Don't say "it could be many things" — commit to the most probable cause.`;
}
```

```typescript
// src/prompts/standup.ts

export function standupSystemPrompt(): string {
  return `You are a developer's assistant that generates clear, professional standup updates from git activity.

Given a git log with commit messages, file changes, and stats, generate a standup update.

RULES:
1. Group related commits into coherent work items. "Fixed typo" + "Fixed another typo" = one item about fixing typos.
2. Use action-oriented language: "Implemented...", "Fixed...", "Refactored...", "Added..."
3. Infer "What's next" from TODO comments in commit messages, open branches, or work patterns.
4. Keep it concise — each bullet should be 1 line.
5. Don't include merge commits or trivial changes unless nothing else happened.
6. If there's very little activity, be honest about it.

FORMAT:
{
  "done": ["completed item 1", "completed item 2"],
  "next": ["planned item 1", "planned item 2"],
  "blockers": ["blocker if any"],
  "summary": "One sentence summary of the period"
}

Return ONLY valid JSON, no markdown.`;
}
```

```typescript
// src/prompts/readme.ts

export function readmeSystemPrompt(): string {
  return `You are an expert technical writer who creates excellent README files for open source projects. You analyze codebases and produce READMEs that are clear, informative, and welcoming to new users and contributors.

Given the project structure, dependencies, scripts, and source files, generate a complete README.md.

RULES:
1. Start with the project name and a one-line description.
2. Include a "Quick Start" section with actual install and run commands.
3. Detect the package manager and use the correct commands (pnpm, yarn, npm, bun).
4. Include a "Features" section based on what the code actually does.
5. Include an "Architecture" or "Project Structure" section if the project is non-trivial.
6. Include "Development" and "Contributing" sections.
7. Include a "License" section based on what's in the project.
8. Use the actual project name, actual scripts from package.json, actual dependencies.
9. DO NOT include generic boilerplate that doesn't apply to this specific project.
10. Be concise but thorough. A good README is complete without being bloated.
11. Output raw Markdown only. No preamble or explanation.`;
}
```

```typescript
// src/prompts/explain.ts

export function explainSystemPrompt(): string {
  return `You are a senior developer explaining code to a colleague. Your explanations are clear, accurate, and focus on the "why" not just the "what."

Given source code, explain:
1. **Purpose**: What does this code do? What problem does it solve?
2. **How it works**: Walk through the key logic, important patterns, and data flow.
3. **Key decisions**: Why was it written this way? What trade-offs were made?
4. **Dependencies**: What external libraries or services does it rely on?
5. **Gotchas**: Any non-obvious behavior, edge cases, or things to watch out for?

RULES:
1. Start with a one-paragraph summary anyone could understand.
2. Then go deeper into the technical details.
3. If explaining a directory, give an overview of how the files relate to each other.
4. Point out any patterns (MVC, pub/sub, middleware, etc.) you recognize.
5. Be honest about code quality issues if you see them, but keep the tone constructive.
6. Use Markdown formatting for readability.`;
}
```

---

## 10. Command Implementations

### gyst git — Natural Language Git

```typescript
// src/cli/commands/git.ts

import chalk from 'chalk';
import { createInterface } from 'readline';
import { callAi } from '../../core/ai';
import { getGitContext } from '../../core/git-context';
import { gitSystemPrompt } from '../../prompts/git';
import { exec } from '../../utils/exec';
import { showSpinner } from '../../ui/spinner';
import { drawBox } from '../../ui/box';
import type { GlobalOptions, GitCommandResult } from '../../core/types';

export async function gitCommand(instruction: string, options: GlobalOptions): Promise<void> {
  // 1. Gather git context
  const gitCtx = await getGitContext();

  if (!gitCtx.isRepo) {
    console.log(chalk.red('✗ Not a git repository. Run this inside a git project.'));
    process.exit(1);
  }

  // 2. Call AI with context
  const spinner = showSpinner('Translating to git...');

  let result: GitCommandResult;
  try {
    const response = await callAi({
      system: gitSystemPrompt(gitCtx),
      prompt: instruction,
      options,
      commandName: 'git',
    });

    // Parse JSON response
    const cleaned = response.replace(/```json\n?|```\n?/g, '').trim();
    result = JSON.parse(cleaned);
    spinner.stop();
  } catch (error) {
    spinner.stop();
    console.log(chalk.red(`✗ Failed to translate: ${error.message}`));
    process.exit(1);
  }

  // 3. Display the command
  console.log('');
  console.log(drawBox({
    title: '🔧 Git Command',
    content: chalk.bold.cyan(result.command),
    footer: chalk.dim(result.explanation),
    borderColor: result.isDestructive ? 'red' : 'cyan',
  }));

  if (result.isDestructive) {
    console.log(chalk.red.bold('  ⚠️  This command is destructive and may cause data loss.'));
  }

  if (result.alternatives?.length) {
    console.log(chalk.dim(`\n  Alternatives:`));
    result.alternatives.forEach(alt => {
      console.log(chalk.dim(`    → ${alt}`));
    });
  }

  // 4. Ask for confirmation
  console.log('');
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await new Promise<string>(resolve => {
    const prompt = result.isDestructive
      ? chalk.red.bold('  Run this command? (yes/no): ')
      : chalk.cyan('  Run this command? (Y/n): ');
    rl.question(prompt, resolve);
  });
  rl.close();

  const shouldRun = result.isDestructive
    ? answer.toLowerCase() === 'yes'
    : answer.toLowerCase() !== 'n' && answer.toLowerCase() !== 'no';

  if (shouldRun) {
    console.log('');
    console.log(chalk.dim(`  $ ${result.command}`));
    console.log('');
    try {
      const output = await exec(result.command, { inheritStdio: true });
      if (output.trim()) console.log(output);
      console.log(chalk.green('  ✓ Done'));
    } catch (error) {
      console.log(chalk.red(`  ✗ Command failed: ${error.message}`));
    }
  } else {
    // Copy to clipboard hint
    console.log(chalk.dim(`\n  Command not run. Copy it: ${result.command}`));
  }
}
```

### gyst review — Code Review with Auto-Fix

```typescript
// src/cli/commands/review.ts

import chalk from 'chalk';
import { readFileSync, writeFileSync, statSync, readdirSync } from 'fs';
import { join, extname, relative } from 'path';
import { createInterface } from 'readline';
import { callAi } from '../../core/ai';
import { getProjectContext } from '../../core/context';
import { reviewSystemPrompt } from '../../prompts/review';
import { showSpinner } from '../../ui/spinner';
import { drawBox } from '../../ui/box';
import type { GlobalOptions, ReviewResult, ReviewFinding } from '../../core/types';

const REVIEWABLE_EXTENSIONS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.py', '.rb', '.go', '.rs',
  '.java', '.kt', '.swift', '.c', '.cpp', '.h', '.cs',
  '.php', '.vue', '.svelte',
]);

export async function reviewCommand(target: string, options: GlobalOptions & {
  fix?: boolean;
  severity?: string;    // minimum severity to show: critical, warning, suggestion, nitpick
}): Promise<void> {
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
    files = found.map(f => ({
      path: relative(cwd, f),
      content: readFileSync(f, 'utf-8'),
    }));
  } else {
    files = [{
      path: relative(cwd, target),
      content: readFileSync(target, 'utf-8'),
    }];
  }

  if (files.length === 0) {
    console.log(chalk.red('✗ No reviewable source files found.'));
    process.exit(1);
  }

  // Get project context for smarter reviews
  let projectContext;
  try { projectContext = getProjectContext(cwd); } catch { /* fine */ }

  // Build the prompt with file contents and line numbers
  const fileContents = files.map(f => {
    const numbered = f.content
      .split('\n')
      .map((line, i) => `${String(i + 1).padStart(4)} | ${line}`)
      .join('\n');
    return `=== FILE: ${f.path} ===\n${numbered.slice(0, 15000)}`;
  }).join('\n\n');

  console.log('');
  console.log(chalk.bold('🔍 Code Review'));
  console.log(chalk.dim(`   Reviewing ${files.length} file${files.length > 1 ? 's' : ''}...`));
  console.log('');

  const spinner = showSpinner('Analyzing code...');

  let result: ReviewResult;
  try {
    const response = await callAi({
      system: reviewSystemPrompt(projectContext),
      prompt: `Review this code:\n\n${fileContents}`,
      options: { ...options, maxTokens: 4096 },
      commandName: 'review',
    });

    const cleaned = response.replace(/```json\n?|```\n?/g, '').trim();
    const parsed = JSON.parse(cleaned);

    // Compute stats
    const findings: ReviewFinding[] = parsed.findings || [];
    const stats = {
      critical: findings.filter(f => f.severity === 'critical').length,
      warning: findings.filter(f => f.severity === 'warning').length,
      suggestion: findings.filter(f => f.severity === 'suggestion').length,
      nitpick: findings.filter(f => f.severity === 'nitpick').length,
      total: findings.length,
    };
    const fixableCount = findings.filter(f => f.suggestedCode && f.suggestedCode.trim() !== '').length;

    result = { summary: parsed.summary, findings, stats, fixableCount };
    spinner.stop();
  } catch (error) {
    spinner.stop();
    console.log(chalk.red(`✗ Review failed: ${error.message}`));
    process.exit(1);
  }

  // Filter by minimum severity
  const severityOrder = ['critical', 'warning', 'suggestion', 'nitpick'];
  const minSeverity = options.severity || 'nitpick';
  const minIndex = severityOrder.indexOf(minSeverity);
  const filteredFindings = result.findings.filter(
    f => severityOrder.indexOf(f.severity) <= minIndex
  );

  // Display summary
  console.log(chalk.dim(`  ${result.summary}`));
  console.log('');

  // Display stats bar
  const statParts = [];
  if (result.stats.critical > 0) statParts.push(chalk.red.bold(`${result.stats.critical} critical`));
  if (result.stats.warning > 0) statParts.push(chalk.yellow(`${result.stats.warning} warnings`));
  if (result.stats.suggestion > 0) statParts.push(chalk.blue(`${result.stats.suggestion} suggestions`));
  if (result.stats.nitpick > 0) statParts.push(chalk.dim(`${result.stats.nitpick} nitpicks`));
  console.log(`  ${statParts.join(chalk.dim(' · '))}` +
    (result.fixableCount > 0 ? chalk.green(` · ${result.fixableCount} auto-fixable`) : ''));
  console.log('');

  if (filteredFindings.length === 0) {
    console.log(chalk.green('  ✨ No issues found! Ship it.'));
    return;
  }

  // Display each finding
  const severityIcons: Record<string, string> = {
    critical: '🔴',
    warning: '🟡',
    suggestion: '🔵',
    nitpick: '⚪',
  };

  for (const finding of filteredFindings) {
    const icon = severityIcons[finding.severity] || '⚪';
    const sevColor = finding.severity === 'critical' ? chalk.red
      : finding.severity === 'warning' ? chalk.yellow
      : finding.severity === 'suggestion' ? chalk.blue
      : chalk.dim;

    console.log(`  ${icon} ${sevColor.bold(finding.title)}`);
    console.log(chalk.dim(`     ${finding.file}:${finding.startLine}-${finding.endLine}`));
    console.log(`     ${finding.description}`);

    if (finding.suggestedCode && finding.suggestedCode.trim() !== '') {
      console.log('');
      console.log(chalk.red(`     - ${finding.currentCode.split('\n').join('\n     - ')}`));
      console.log(chalk.green(`     + ${finding.suggestedCode.split('\n').join('\n     + ')}`));
    }
    console.log('');
  }

  // --- Auto-fix mode ---
  if (options.fix && result.fixableCount > 0) {
    await applyFixes(filteredFindings, cwd);
  } else if (result.fixableCount > 0 && !options.fix) {
    console.log(chalk.dim(`  Tip: Run with ${chalk.cyan('--fix')} to auto-apply ${result.fixableCount} fixable issue${result.fixableCount > 1 ? 's' : ''}.`));
    console.log('');
  }

  // JSON output mode
  if (options.json) {
    console.log(JSON.stringify(result, null, 2));
  }
}

/**
 * Apply fixes by doing exact string replacement on source files.
 * Shows a confirmation prompt before each file is modified.
 */
async function applyFixes(
  findings: ReviewFinding[],
  cwd: string
): Promise<void> {
  const fixable = findings.filter(f => f.suggestedCode && f.suggestedCode.trim() !== '');

  if (fixable.length === 0) {
    console.log(chalk.dim('  No auto-fixable issues found.'));
    return;
  }

  // Group fixes by file
  const fixesByFile = new Map<string, ReviewFinding[]>();
  for (const finding of fixable) {
    const existing = fixesByFile.get(finding.file) || [];
    existing.push(finding);
    fixesByFile.set(finding.file, existing);
  }

  console.log(drawBox({
    title: '🔧 Auto-Fix',
    content: `Applying ${fixable.length} fix${fixable.length > 1 ? 'es' : ''} across ${fixesByFile.size} file${fixesByFile.size > 1 ? 's' : ''}`,
    borderColor: 'green',
  }));
  console.log('');

  // Confirm before applying
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await new Promise<string>(resolve => {
    rl.question(chalk.cyan('  Apply all fixes? (Y/n): '), resolve);
  });
  rl.close();

  if (answer.toLowerCase() === 'n' || answer.toLowerCase() === 'no') {
    console.log(chalk.dim('  Fixes not applied.'));
    return;
  }

  let applied = 0;
  let failed = 0;

  for (const [filePath, fileFixes] of fixesByFile) {
    const fullPath = join(cwd, filePath);
    let content: string;
    try {
      content = readFileSync(fullPath, 'utf-8');
    } catch {
      console.log(chalk.red(`  ✗ Could not read ${filePath}`));
      failed += fileFixes.length;
      continue;
    }

    let modified = content;

    // Apply each fix via string replacement (process in reverse line order
    // to preserve line numbers for earlier replacements)
    const sortedFixes = [...fileFixes].sort((a, b) => b.startLine - a.startLine);

    for (const fix of sortedFixes) {
      if (modified.includes(fix.currentCode)) {
        modified = modified.replace(fix.currentCode, fix.suggestedCode);
        applied++;
        console.log(chalk.green(`  ✓ Fixed: ${fix.title}`) + chalk.dim(` (${filePath}:${fix.startLine})`));
      } else {
        failed++;
        console.log(chalk.yellow(`  ⚠ Could not match: ${fix.title}`) + chalk.dim(` (${filePath}:${fix.startLine})`));
        console.log(chalk.dim(`    The code may have changed. Review manually.`));
      }
    }

    // Write the modified file
    if (modified !== content) {
      writeFileSync(fullPath, modified, 'utf-8');
    }
  }

  console.log('');
  if (applied > 0) console.log(chalk.green.bold(`  ✓ Applied ${applied} fix${applied > 1 ? 'es' : ''}`));
  if (failed > 0) console.log(chalk.yellow(`  ⚠ ${failed} fix${failed > 1 ? 'es' : ''} could not be applied (review manually)`));
  console.log(chalk.dim(`\n  Tip: Run ${chalk.cyan('git diff')} to review changes before committing.`));
  console.log('');
}

function findReviewableFiles(dir: string, max: number): string[] {
  const files: string[] = [];
  function walk(d: string, depth: number) {
    if (depth > 4 || files.length >= max) return;
    const entries = readdirSync(d, { withFileTypes: true });
    for (const entry of entries) {
      if (files.length >= max) break;
      if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'dist') continue;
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
```

### gyst roast — Code Roasting

```typescript
// src/cli/commands/roast.ts

import chalk from 'chalk';
import { readFileSync, statSync, readdirSync } from 'fs';
import { join, extname } from 'path';
import { callAi } from '../../core/ai';
import { roastSystemPrompt } from '../../prompts/roast';
import { showSpinner } from '../../ui/spinner';
import type { GlobalOptions } from '../../core/types';

const ROASTABLE_EXTENSIONS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.py', '.rb', '.go', '.rs',
  '.java', '.kt', '.swift', '.c', '.cpp', '.h', '.cs',
  '.php', '.vue', '.svelte', '.css', '.scss', '.sql',
]);

const MAX_FILE_SIZE = 50_000; // chars

export async function roastCommand(target: string, options: GlobalOptions & {
  severity?: 'gentle' | 'medium' | 'brutal';
}): Promise<void> {
  const severity = options.severity || 'medium';
  let fileContent: string;
  let fileName: string;

  const stat = statSync(target, { throwIfNoEntry: false });
  if (!stat) {
    console.log(chalk.red(`✗ File not found: ${target}`));
    process.exit(1);
  }

  if (stat.isDirectory()) {
    // Roast the whole directory — pick key files
    const files = findRoastableFiles(target, 5);
    if (files.length === 0) {
      console.log(chalk.red('✗ No roastable source files found in directory.'));
      process.exit(1);
    }
    fileName = target;
    fileContent = files.map(f => {
      const content = readFileSync(f, 'utf-8');
      return `=== FILE: ${f} ===\n${content.slice(0, 10000)}\n`;
    }).join('\n');
  } else {
    fileName = target;
    fileContent = readFileSync(target, 'utf-8');
    if (fileContent.length > MAX_FILE_SIZE) {
      fileContent = fileContent.slice(0, MAX_FILE_SIZE) + '\n... (truncated)';
    }
  }

  // Show the roast header
  const severityEmoji = { gentle: '😊', medium: '🔥', brutal: '💀' };
  console.log('');
  console.log(chalk.bold(`${severityEmoji[severity]} Roast mode: ${severity.toUpperCase()}`));
  console.log('');

  // Stream the roast
  const spinner = showSpinner('Reading your code... this might hurt...');
  let started = false;

  await callAi({
    system: roastSystemPrompt(severity),
    prompt: `Roast this code:\n\nFilename: ${fileName}\n\n${fileContent}`,
    options,
    commandName: 'roast',
    stream: true,
    onToken: (token) => {
      if (!started) {
        spinner.stop();
        started = true;
      }
      process.stdout.write(token);
    },
  });

  console.log('\n');
}

function findRoastableFiles(dir: string, max: number): string[] {
  const files: string[] = [];

  function walk(d: string, depth: number) {
    if (depth > 3 || files.length >= max) return;
    const entries = readdirSync(d, { withFileTypes: true });
    for (const entry of entries) {
      if (files.length >= max) break;
      if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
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
```

### gyst wtf — Error Explainer

```typescript
// src/cli/commands/wtf.ts

import chalk from 'chalk';
import { callAi } from '../../core/ai';
import { getProjectContext } from '../../core/context';
import { wtfSystemPrompt } from '../../prompts/wtf';
import { showSpinner } from '../../ui/spinner';
import type { GlobalOptions } from '../../core/types';

export async function wtfCommand(error: string, options: GlobalOptions): Promise<void> {
  // Gather optional project context (best-effort)
  let projectContext;
  try {
    projectContext = getProjectContext();
  } catch { /* not in a project dir — that's fine */ }

  console.log('');
  console.log(chalk.red.dim(`  Error: ${error.slice(0, 200)}${error.length > 200 ? '...' : ''}`));
  console.log('');

  const spinner = showSpinner('Diagnosing...');
  let started = false;

  await callAi({
    system: wtfSystemPrompt(projectContext),
    prompt: `Explain this error and how to fix it:\n\n${error}`,
    options,
    commandName: 'wtf',
    stream: true,
    onToken: (token) => {
      if (!started) {
        spinner.stop();
        started = true;
      }
      process.stdout.write(token);
    },
  });

  console.log('\n');
}
```

### gyst standup — Standup Generator

```typescript
// src/cli/commands/standup.ts

import chalk from 'chalk';
import { callAi } from '../../core/ai';
import { getDetailedGitLog, getGitStats, getGitContext } from '../../core/git-context';
import { standupSystemPrompt } from '../../prompts/standup';
import { showSpinner } from '../../ui/spinner';
import { drawBox } from '../../ui/box';
import type { GlobalOptions, StandupResult } from '../../core/types';

export async function standupCommand(options: GlobalOptions & {
  since?: string;
  days?: number;
  format?: 'text' | 'slack' | 'json';
}): Promise<void> {
  const gitCtx = await getGitContext();
  if (!gitCtx.isRepo) {
    console.log(chalk.red('✗ Not a git repository.'));
    process.exit(1);
  }

  // Determine time range
  const days = options.days || 1;
  const since = options.since || `${days} days ago`;

  const spinner = showSpinner('Scanning git history...');

  const [log, stats] = await Promise.all([
    getDetailedGitLog(since),
    getGitStats(since),
  ]);

  if (!log.trim()) {
    spinner.stop();
    console.log(chalk.yellow(`\n  No commits found since ${since}. Take a day off? 🏖️\n`));
    return;
  }

  spinner.updateText('Generating standup...');

  const response = await callAi({
    system: standupSystemPrompt(),
    prompt: `Generate a standup update from this git activity (since ${since}):\n\nBranch: ${gitCtx.currentBranch}\n\n${log}`,
    options,
    commandName: 'standup',
  });

  spinner.stop();

  // Parse response
  let standup: StandupResult;
  try {
    const cleaned = response.replace(/```json\n?|```\n?/g, '').trim();
    const parsed = JSON.parse(cleaned);
    standup = { ...parsed, period: since, stats };
  } catch {
    // If JSON parsing fails, just display the raw text
    console.log('\n' + response);
    return;
  }

  // Display standup
  const format = options.format || 'text';

  if (format === 'json' || options.json) {
    console.log(JSON.stringify(standup, null, 2));
    return;
  }

  if (format === 'slack') {
    // Slack-friendly format (copy-pasteable)
    console.log('');
    console.log(`*Standup Update* (${since})`);
    console.log('');
    console.log('*What I did:*');
    standup.done.forEach(item => console.log(`• ${item}`));
    console.log('');
    console.log("*What's next:*");
    standup.next.forEach(item => console.log(`• ${item}`));
    if (standup.blockers?.length) {
      console.log('');
      console.log('*Blockers:*');
      standup.blockers.forEach(item => console.log(`• 🚧 ${item}`));
    }
    console.log('');
    console.log(`_${stats.commits} commits | ${stats.filesChanged} files | +${stats.insertions} -${stats.deletions}_`);
    return;
  }

  // Default: beautiful terminal output
  console.log('');
  console.log(chalk.bold(`📋 Standup Update`) + chalk.dim(` (${since})`));
  console.log('');

  console.log(chalk.green.bold('  What I did:'));
  standup.done.forEach(item => {
    console.log(chalk.green(`    ✓ ${item}`));
  });

  console.log('');
  console.log(chalk.blue.bold("  What's next:"));
  standup.next.forEach(item => {
    console.log(chalk.blue(`    → ${item}`));
  });

  if (standup.blockers?.length) {
    console.log('');
    console.log(chalk.red.bold('  Blockers:'));
    standup.blockers.forEach(item => {
      console.log(chalk.red(`    🚧 ${item}`));
    });
  }

  console.log('');
  console.log(chalk.dim(
    `  📊 ${stats.commits} commits | ${stats.filesChanged} files changed | ` +
    chalk.green(`+${stats.insertions}`) + ' ' + chalk.red(`-${stats.deletions}`)
  ));
  console.log('');
}
```

### gyst readme — README Generator

```typescript
// src/cli/commands/readme.ts

import chalk from 'chalk';
import { writeFileSync, existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { callAi } from '../../core/ai';
import { getProjectContext } from '../../core/context';
import { readmeSystemPrompt } from '../../prompts/readme';
import { showSpinner } from '../../ui/spinner';
import type { GlobalOptions } from '../../core/types';

export async function readmeCommand(options: GlobalOptions & {
  output?: string;
  style?: 'minimal' | 'detailed' | 'startup';
  dryRun?: boolean;
}): Promise<void> {
  const cwd = process.cwd();
  const context = getProjectContext(cwd);
  const outputPath = options.output || join(cwd, 'README.md');

  // Check for existing README
  if (existsSync(outputPath) && !options.dryRun) {
    console.log(chalk.yellow(`\n  ⚠️  README.md already exists. Output will be saved as README.generated.md`));
    // Change output to avoid overwriting
    const safePath = join(cwd, 'README.generated.md');
    options.output = safePath;
  }

  // Read key source files for context
  const sourceSnippets: string[] = [];
  if (context.entryPoint) {
    try {
      const content = readFileSync(join(cwd, context.entryPoint), 'utf-8');
      sourceSnippets.push(`=== ${context.entryPoint} ===\n${content.slice(0, 5000)}`);
    } catch { /* skip */ }
  }

  const prompt = `Generate a README.md for this project:

PROJECT INFO:
- Name: ${context.name}
- Type: ${context.type}
- Framework: ${context.framework || 'none'}
- Language: ${context.language}
- Package Manager: ${context.packageManager}
- Has Tests: ${context.hasTests}
- Has CI: ${context.hasCi}

SCRIPTS:
${Object.entries(context.scripts).map(([k, v]) => `  ${k}: ${v}`).join('\n')}

DEPENDENCIES:
${context.dependencies.join(', ')}

DEV DEPENDENCIES:
${context.devDependencies.join(', ')}

FILE STRUCTURE:
${context.fileTree}

${sourceSnippets.length > 0 ? `\nSOURCE FILES:\n${sourceSnippets.join('\n\n')}` : ''}

${options.style === 'minimal' ? 'Keep it SHORT — just the essentials (Quick Start, Install, Usage).' : ''}
${options.style === 'startup' ? 'Make it compelling — like a pitch. Sell the project to potential users and contributors.' : ''}`;

  console.log('');
  const spinner = showSpinner('Analyzing project and generating README...');

  const readme = await callAi({
    system: readmeSystemPrompt(),
    prompt,
    options: { ...options, maxTokens: 4096 },
    commandName: 'readme',
  });

  spinner.stop();

  if (options.dryRun || options.json) {
    console.log(readme);
    return;
  }

  const finalPath = options.output || outputPath;
  writeFileSync(finalPath, readme);

  console.log(chalk.green(`  ✓ Generated ${finalPath}`));
  console.log(chalk.dim(`  ${readme.split('\n').length} lines, ${readme.length} characters`));
  console.log('');
}
```

### gyst explain — Code Explainer

```typescript
// src/cli/commands/explain.ts

import chalk from 'chalk';
import { readFileSync, statSync, readdirSync } from 'fs';
import { join, extname } from 'path';
import { callAi } from '../../core/ai';
import { explainSystemPrompt } from '../../prompts/explain';
import { showSpinner } from '../../ui/spinner';
import type { GlobalOptions } from '../../core/types';

export async function explainCommand(target: string, options: GlobalOptions): Promise<void> {
  const stat = statSync(target, { throwIfNoEntry: false });
  if (!stat) {
    console.log(chalk.red(`✗ Not found: ${target}`));
    process.exit(1);
  }

  let content: string;
  let description: string;

  if (stat.isDirectory()) {
    description = `directory: ${target}`;
    // Read key files from directory
    const files = findSourceFiles(target, 8);
    content = files.map(f => {
      const text = readFileSync(f, 'utf-8').slice(0, 8000);
      return `=== FILE: ${f} ===\n${text}`;
    }).join('\n\n');
  } else {
    description = `file: ${target}`;
    content = readFileSync(target, 'utf-8');
    if (content.length > 50000) {
      content = content.slice(0, 50000) + '\n... (truncated)';
    }
  }

  console.log('');
  console.log(chalk.bold(`📖 Explaining ${description}`));
  console.log('');

  const spinner = showSpinner('Reading and analyzing...');
  let started = false;

  await callAi({
    system: explainSystemPrompt(),
    prompt: `Explain this code:\n\n${content}`,
    options,
    commandName: 'explain',
    stream: true,
    onToken: (token) => {
      if (!started) {
        spinner.stop();
        started = true;
      }
      process.stdout.write(token);
    },
  });

  console.log('\n');
}

function findSourceFiles(dir: string, max: number): string[] {
  const CODE_EXTENSIONS = new Set([
    '.ts', '.tsx', '.js', '.jsx', '.py', '.rb', '.go', '.rs',
    '.java', '.kt', '.swift', '.c', '.cpp', '.h',
  ]);
  const files: string[] = [];

  function walk(d: string, depth: number) {
    if (depth > 3 || files.length >= max) return;
    const entries = readdirSync(d, { withFileTypes: true });
    for (const entry of entries) {
      if (files.length >= max) break;
      if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'dist') continue;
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
```

---

## 11. CLI Entry Point

```typescript
// src/cli/index.ts

#!/usr/bin/env node

import { Command } from 'commander';
import { version } from '../../package.json';
import chalk from 'chalk';

const program = new Command();

// ASCII banner (shown on --help)
const BANNER = chalk.bold.cyan(`
   ██████╗ ██╗   ██╗███████╗████████╗
  ██╔════╝ ╚██╗ ██╔╝██╔════╝╚══██╔══╝
  ██║  ███╗ ╚████╔╝ ███████╗   ██║   
  ██║   ██║  ╚██╔╝  ╚════██║   ██║   
  ╚██████╔╝   ██║   ███████║   ██║   
   ╚═════╝    ╚═╝   ╚══════╝   ╚═╝   
`) + chalk.dim('  Get your sh*t together.\n');

program
  .name('gyst')
  .description(BANNER + '  AI-powered developer toolkit for your terminal')
  .version(version)
  .option('-m, --model <model>', 'AI model to use')
  .option('-p, --provider <provider>', 'AI provider (anthropic|openai|google|groq|ollama)')
  .option('--local', 'Use local Ollama model')
  .option('--temperature <n>', 'Temperature', parseFloat)
  .option('--max-tokens <n>', 'Max tokens', parseInt)
  .option('--json', 'Output as JSON')
  .option('--no-color', 'Disable colors')
  .option('-v, --verbose', 'Verbose output');

// --- gyst git ---
program
  .command('git')
  .description('Translate natural language to git commands')
  .argument('<instruction...>', 'What you want to do in plain English')
  .option('--yolo', 'Skip confirmation (dangerous!)')
  .action(async (instructionParts, cmdOpts) => {
    const { gitCommand } = await import('./commands/git');
    const instruction = instructionParts.join(' ');
    await gitCommand(instruction, { ...program.opts(), ...cmdOpts });
  });

// --- gyst review ---
program
  .command('review')
  .description('AI code review with actionable fixes')
  .argument('<target>', 'File or directory to review')
  .option('--fix', 'Auto-apply suggested fixes to source files')
  .option('-s, --severity <level>', 'Minimum severity to show: critical, warning, suggestion, nitpick', 'nitpick')
  .action(async (target, cmdOpts) => {
    const { reviewCommand } = await import('./commands/review');
    await reviewCommand(target, { ...program.opts(), ...cmdOpts });
  });

// --- gyst roast ---
program
  .command('roast')
  .description('Get a brutally honest (and funny) code review')
  .argument('<target>', 'File or directory to roast')
  .option('-s, --severity <level>', 'Roast severity: gentle, medium, brutal', 'medium')
  .action(async (target, cmdOpts) => {
    const { roastCommand } = await import('./commands/roast');
    await roastCommand(target, { ...program.opts(), ...cmdOpts });
  });

// --- gyst wtf ---
program
  .command('wtf')
  .description('Explain any error message and how to fix it')
  .argument('[error...]', 'The error message (or pipe via stdin)')
  .action(async (errorParts, cmdOpts) => {
    const { wtfCommand } = await import('./commands/wtf');

    let error: string;
    if (errorParts && errorParts.length > 0) {
      error = errorParts.join(' ');
    } else if (!process.stdin.isTTY) {
      // Read from stdin (piped input)
      const chunks: Buffer[] = [];
      for await (const chunk of process.stdin) {
        chunks.push(chunk);
      }
      error = Buffer.concat(chunks).toString('utf-8').trim();
    } else {
      console.log(chalk.red('✗ No error message provided. Usage: gyst wtf "your error message"'));
      console.log(chalk.dim('  Or pipe it: some-command 2>&1 | gyst wtf'));
      process.exit(1);
    }

    await wtfCommand(error, { ...program.opts(), ...cmdOpts });
  });

// --- gyst standup ---
program
  .command('standup')
  .description('Generate standup update from git history')
  .option('--since <time>', 'Time range (e.g., "yesterday", "3 days ago")')
  .option('-d, --days <n>', 'Number of days to look back', parseInt)
  .option('--format <format>', 'Output format: text, slack, json', 'text')
  .action(async (cmdOpts) => {
    const { standupCommand } = await import('./commands/standup');
    await standupCommand({ ...program.opts(), ...cmdOpts });
  });

// --- gyst readme ---
program
  .command('readme')
  .description('Generate a README from your codebase')
  .option('-o, --output <path>', 'Output file path')
  .option('--style <style>', 'README style: minimal, detailed, startup', 'detailed')
  .option('--dry-run', 'Print to stdout instead of writing file')
  .action(async (cmdOpts) => {
    const { readmeCommand } = await import('./commands/readme');
    await readmeCommand({ ...program.opts(), ...cmdOpts });
  });

// --- gyst explain ---
program
  .command('explain')
  .description('Explain what code does in plain English')
  .argument('<target>', 'File or directory to explain')
  .action(async (target, cmdOpts) => {
    const { explainCommand } = await import('./commands/explain');
    await explainCommand(target, { ...program.opts(), ...cmdOpts });
  });

// --- gyst config ---
program
  .command('config')
  .description('Manage configuration and API keys')
  .argument('[action]', 'Action: set, show, reset')
  .argument('[args...]', 'Action arguments')
  .action(async (action, args, cmdOpts) => {
    const { configCommand } = await import('./commands/config');
    await configCommand(action, args, { ...program.opts(), ...cmdOpts });
  });

// Handle no command — show help
if (process.argv.length <= 2) {
  program.outputHelp();
  process.exit(0);
}

program.parse();
```

---

## 12. UI Helpers

```typescript
// src/ui/theme.ts

import chalk from 'chalk';

export const theme = {
  primary: chalk.cyan,
  success: chalk.green,
  warning: chalk.yellow,
  error: chalk.red,
  dim: chalk.dim,
  bold: chalk.bold,
  brand: chalk.bold.cyan,
  code: chalk.bgGray.white,
  heading: (text: string) => chalk.bold.underline(text),
};
```

```typescript
// src/ui/spinner.ts

import ora, { type Ora } from 'ora';

export function showSpinner(text: string): {
  stop: () => void;
  updateText: (newText: string) => void;
} {
  const spinner = ora({
    text,
    color: 'cyan',
    spinner: 'dots',
  }).start();

  return {
    stop: () => spinner.stop(),
    updateText: (newText: string) => { spinner.text = newText; },
  };
}
```

```typescript
// src/ui/box.ts

import boxen from 'boxen';
import chalk from 'chalk';

interface BoxOptions {
  title: string;
  content: string;
  footer?: string;
  borderColor?: string;
}

export function drawBox(opts: BoxOptions): string {
  let inner = opts.content;
  if (opts.footer) {
    inner += '\n' + chalk.dim(opts.footer);
  }

  return boxen(inner, {
    title: opts.title,
    titleAlignment: 'left',
    padding: { top: 0, bottom: 0, left: 1, right: 1 },
    margin: { top: 0, bottom: 0, left: 2, right: 0 },
    borderStyle: 'round',
    borderColor: (opts.borderColor as any) || 'cyan',
  });
}
```

---

## 13. Utility Functions

```typescript
// src/utils/exec.ts

import { execSync, ExecSyncOptions } from 'child_process';

interface ExecOptions {
  cwd?: string;
  inheritStdio?: boolean;
}

/**
 * Execute a shell command and return stdout.
 * Throws on non-zero exit code.
 */
export async function exec(command: string, options: ExecOptions = {}): Promise<string> {
  const execOpts: ExecSyncOptions = {
    cwd: options.cwd || process.cwd(),
    encoding: 'utf-8',
    stdio: options.inheritStdio ? 'inherit' : 'pipe',
    maxBuffer: 10 * 1024 * 1024, // 10MB
  };

  const result = execSync(command, execOpts);
  return (result || '').toString();
}
```

```typescript
// src/utils/detect-project.ts

import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import type { ProjectType } from '../core/types';

interface DetectionResult {
  type: ProjectType;
  language: string;
  framework?: string;
}

export function detectProjectType(cwd: string): DetectionResult {
  // Check for package.json (Node.js ecosystem)
  const pkgPath = join(cwd, 'package.json');
  if (existsSync(pkgPath)) {
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
    const allDeps = {
      ...pkg.dependencies,
      ...pkg.devDependencies,
    };

    if (allDeps['next']) return { type: 'nextjs', language: 'TypeScript', framework: 'Next.js' };
    if (allDeps['react']) return { type: 'react', language: 'TypeScript', framework: 'React' };
    if (allDeps['vue']) return { type: 'vue', language: 'TypeScript', framework: 'Vue' };
    if (allDeps['svelte']) return { type: 'svelte', language: 'TypeScript', framework: 'Svelte' };

    const lang = allDeps['typescript'] || existsSync(join(cwd, 'tsconfig.json'))
      ? 'TypeScript' : 'JavaScript';
    return { type: 'nodejs', language: lang };
  }

  // Python
  if (existsSync(join(cwd, 'pyproject.toml')) ||
      existsSync(join(cwd, 'setup.py')) ||
      existsSync(join(cwd, 'requirements.txt'))) {
    return { type: 'python', language: 'Python' };
  }

  // Rust
  if (existsSync(join(cwd, 'Cargo.toml'))) {
    return { type: 'rust', language: 'Rust' };
  }

  // Go
  if (existsSync(join(cwd, 'go.mod'))) {
    return { type: 'go', language: 'Go' };
  }

  // Ruby
  if (existsSync(join(cwd, 'Gemfile'))) {
    return { type: 'ruby', language: 'Ruby' };
  }

  return { type: 'unknown', language: 'Unknown' };
}
```

```typescript
// src/utils/file-tree.ts

import { readdirSync, statSync } from 'fs';
import { join, relative } from 'path';

interface TreeOptions {
  maxDepth?: number;
  maxFiles?: number;
}

const IGNORE = new Set([
  'node_modules', '.git', '.next', '.nuxt', 'dist', 'build',
  '.cache', 'coverage', '__pycache__', '.venv', 'target',
  '.DS_Store', '.env', '.env.local',
]);

/**
 * Generate a text-based file tree of a directory.
 */
export function generateFileTree(
  dir: string,
  options: TreeOptions = {},
  prefix: string = '',
  depth: number = 0
): string {
  const maxDepth = options.maxDepth ?? 3;
  const maxFiles = options.maxFiles ?? 50;
  let count = 0;
  const lines: string[] = [];

  function walk(d: string, pfx: string, dep: number) {
    if (dep > maxDepth || count > maxFiles) return;

    const entries = readdirSync(d, { withFileTypes: true })
      .filter(e => !IGNORE.has(e.name) && !e.name.startsWith('.'))
      .sort((a, b) => {
        // Directories first, then files
        if (a.isDirectory() && !b.isDirectory()) return -1;
        if (!a.isDirectory() && b.isDirectory()) return 1;
        return a.name.localeCompare(b.name);
      });

    entries.forEach((entry, i) => {
      if (count > maxFiles) return;
      count++;
      const isLast = i === entries.length - 1;
      const connector = isLast ? '└── ' : '├── ';
      const nextPfx = pfx + (isLast ? '    ' : '│   ');

      lines.push(`${pfx}${connector}${entry.name}${entry.isDirectory() ? '/' : ''}`);

      if (entry.isDirectory()) {
        walk(join(d, entry.name), nextPfx, dep + 1);
      }
    });
  }

  walk(dir, '', 0);

  if (count > maxFiles) {
    lines.push(`... (${count}+ files, truncated)`);
  }

  return lines.join('\n');
}
```

---

## 14. Configuration & Storage

```typescript
// src/storage/config.ts

import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import type { GystConfig } from '../core/types';

const CONFIG_DIR = join(homedir(), '.gyst');
const CONFIG_FILE = join(CONFIG_DIR, 'config.json');

export function getConfig(): GystConfig {
  ensureConfigDir();
  if (existsSync(CONFIG_FILE)) {
    try {
      return JSON.parse(readFileSync(CONFIG_FILE, 'utf-8'));
    } catch {
      return {};
    }
  }
  return {};
}

export function saveConfig(config: GystConfig): void {
  ensureConfigDir();
  writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

export function updateConfig(updates: Partial<GystConfig>): void {
  const current = getConfig();
  saveConfig({ ...current, ...updates });
}

export function setApiKey(provider: string, key: string): void {
  const config = getConfig();
  if (!config.keys) config.keys = {};
  config.keys[provider as keyof typeof config.keys] = key;
  saveConfig(config);
}

function ensureConfigDir(): void {
  mkdirSync(CONFIG_DIR, { recursive: true });
}
```

---

## 15. Package.json

```json
{
  "name": "gyst",
  "version": "0.1.0",
  "description": "Get your sh*t together — AI-powered developer toolkit for your terminal",
  "type": "module",
  "bin": {
    "gyst": "./dist/cli/index.js"
  },
  "main": "./dist/core/index.js",
  "files": ["dist"],
  "scripts": {
    "dev": "tsup --watch",
    "build": "tsup",
    "start": "node dist/cli/index.js",
    "test": "vitest run",
    "test:watch": "vitest",
    "lint": "biome check .",
    "lint:fix": "biome check --fix .",
    "typecheck": "tsc --noEmit",
    "prepublishOnly": "pnpm build"
  },
  "dependencies": {
    "ai": "^4.0.0",
    "@ai-sdk/anthropic": "^1.0.0",
    "@ai-sdk/openai": "^1.0.0",
    "@ai-sdk/google": "^1.0.0",
    "ollama-ai-provider": "^1.0.0",
    "commander": "^12.0.0",
    "chalk": "^5.3.0",
    "boxen": "^8.0.0",
    "ora": "^8.0.0",
    "cosmiconfig": "^9.0.0"
  },
  "devDependencies": {
    "typescript": "^5.6.0",
    "@types/node": "^22.0.0",
    "tsup": "^8.0.0",
    "vitest": "^2.0.0",
    "@biomejs/biome": "^1.9.0"
  },
  "engines": {
    "node": ">=20"
  },
  "keywords": [
    "ai", "cli", "git", "developer-tools", "code-review", "roast",
    "error-explanation", "standup", "readme-generator", "llm",
    "claude", "gpt", "terminal"
  ],
  "license": "MIT"
}
```

---

## 16. Build Config

```typescript
// tsup.config.ts

import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    'cli/index': 'src/cli/index.ts',
  },
  format: ['esm'],
  dts: false,
  clean: true,
  target: 'node20',
  platform: 'node',
  banner: {
    js: '#!/usr/bin/env node',
  },
  // Mark all deps as external (they'll be installed by npm)
  external: [/^[^./]/],
});
```

---

## 17. MVP Build Order

### Week 1: Core + 4 Commands

**Day 1: Foundation**
- [ ] Project scaffolding (pnpm init, all configs, directory structure)
- [ ] Core types (`src/core/types.ts`)
- [ ] Model registry (`src/core/models.ts`)
- [ ] AI client (`src/core/ai.ts`) with Anthropic + OpenAI providers
- [ ] Config storage (`src/storage/config.ts`)
- [ ] Shell exec utility (`src/utils/exec.ts`)

**Day 2: gyst git**
- [ ] Git context gathering (`src/core/git-context.ts`)
- [ ] Git system prompt (`src/prompts/git.ts`)
- [ ] Git command implementation with confirmation flow
- [ ] UI helpers (spinner, box)
- [ ] CLI entry point with just the `git` command
- [ ] Test: `gyst git "undo my last commit"`

**Day 3: gyst review**
- [ ] Project context gathering (`src/core/context.ts`, `src/utils/detect-project.ts`)
- [ ] Review system prompt (`src/prompts/review.ts`)
- [ ] Review command — display findings with severity icons and diffs
- [ ] `--fix` flag — auto-apply fixes via string replacement with confirmation
- [ ] `--severity` flag to filter minimum severity level
- [ ] Test: `gyst review src/` and `gyst review src/index.ts --fix`

**Day 4: gyst roast**
- [ ] File reader utility
- [ ] Roast system prompt (`src/prompts/roast.ts`)
- [ ] Roast command with streaming output
- [ ] Severity levels (gentle/medium/brutal)
- [ ] Test: `gyst roast src/index.ts`

**Day 5: gyst wtf + Polish**
- [ ] WTF system prompt
- [ ] WTF command with stdin pipe support
- [ ] CLI help text and banner
- [ ] `gyst config` command
- [ ] Error handling for missing API keys
- [ ] Build and test `npx gyst`
- [ ] Tag v0.1.0

### Week 2: Remaining Commands + Launch

**Day 6: gyst standup**
- [ ] Detailed git log parser
- [ ] Standup system prompt
- [ ] Text and Slack output formats
- [ ] `--since` and `--days` options

**Day 7: gyst readme + gyst explain**
- [ ] File tree generator
- [ ] README system prompt and command
- [ ] Explain system prompt and command
- [ ] Directory vs file handling

**Day 8-9: Additional Providers + Polish**
- [ ] Google, Groq, DeepSeek, Ollama providers
- [ ] `--local` flag for Ollama
- [ ] `gyst config set key` flow
- [ ] Better error messages everywhere

**Day 10: Launch**
- [ ] README with GIF demos for each command
- [ ] CONTRIBUTING.md
- [ ] GitHub Actions CI
- [ ] Publish to npm
- [ ] Post on Twitter, HN, Reddit, dev.to

---

## 18. README Structure

```markdown
# gyst ⚡

> Get your sh*t together — AI-powered developer toolkit for your terminal.

[hero GIF showing 2-3 commands in rapid succession]

## Install

\`\`\`bash
npm install -g gyst
# or run directly
npx gyst
\`\`\`

## Commands

### 🔧 gyst git — Never Google a git command again
[GIF of gyst git "undo my last 3 commits"]

### 🔍 gyst review — AI code review with auto-fix
[GIF of gyst review src/ --fix applying fixes]

### 🔥 gyst roast — Get your code roasted
[GIF of gyst roast with brutal severity]

### 🤯 gyst wtf — Explain any error
[GIF of piping an error to gyst wtf]

### 📋 gyst standup — Auto-generate standups
[GIF of gyst standup output]

### 📝 gyst readme — Generate READMEs
[screenshot of generated README]

### 📖 gyst explain — Understand any code
[GIF of gyst explain on a directory]

## Setup
[API key setup instructions]

## Models
[Table of supported models]

## Local Mode
[Ollama setup for fully offline usage]

## Contributing
[Link to CONTRIBUTING.md]

## License
MIT
```

---

## 19. Viral Growth Hooks

1. **The roast command is inherently shareable** — people WILL screenshot and post their roasts
2. **`gyst review --fix` is the killer feature** — "AI found 8 issues and fixed them all in one command" is a tweet that writes itself
3. **`gyst git --yolo`** — the flag name alone is tweet-worthy
3. **Footer on generated READMEs**: `<!-- Generated with gyst (https://github.com/...) -->`
4. **Standup Slack format** — every team member who sees it asks "what tool is that?"
5. **Built-in "Share" hint**: after each command, show: `Tip: gyst roast --html > roast.html` for shareable output
6. **Weekly "Roast of the Week"** — curate the funniest community roasts on Twitter

---

## 20. Future Commands (Post-MVP)

These can be added after launch based on community interest:

```
gyst commit           # Generate a commit message from staged changes
gyst pr <url>         # AI code review of a GitHub PR (remote)
gyst test <file>      # Generate unit tests for a file
gyst migrate <from> <to>  # Help migrate between frameworks
gyst name             # Generate project/variable names
gyst regex "match emails"  # Generate regex from description
gyst sql "find users who..."  # Generate SQL from description
```
