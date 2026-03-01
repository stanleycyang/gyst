/** Supported AI providers */
export type Provider =
  | "anthropic"
  | "openai"
  | "google"
  | "groq"
  | "ollama"
  | "deepseek";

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
  status: string; // git status --short
  recentLog: string; // git log --oneline -20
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
  name: string;
  type: ProjectType;
  language: string;
  framework?: string;
  packageManager?: string;
  hasTests: boolean;
  hasCi: boolean;
  dependencies: string[];
  devDependencies: string[];
  scripts: Record<string, string>;
  fileTree: string;
  entryPoint?: string;
}

export type ProjectType =
  | "nodejs"
  | "nextjs"
  | "react"
  | "vue"
  | "svelte"
  | "python"
  | "rust"
  | "go"
  | "ruby"
  | "unknown";

/** Configuration stored in ~/.gyst/config.json */
export interface GystConfig {
  defaultModel?: string;
  defaultProvider?: Provider;
  keys?: Partial<Record<Provider, string>>;
  ollamaBaseUrl?: string;
  preferences?: {
    roastSeverity?: "gentle" | "medium" | "brutal";
    standupDays?: number;
    gitAutoExecute?: boolean;
  };
}

/** Result from the git command */
export interface GitCommandResult {
  command: string;
  explanation: string;
  isDestructive: boolean;
  alternatives?: string[];
}

/** Result from the roast command */
export interface RoastResult {
  overallScore: number;
  overallComment: string;
  lineRoasts: {
    line: number;
    code: string;
    roast: string;
  }[];
  verdict: string;
}

/** A single code review finding */
export interface ReviewFinding {
  id: number;
  severity: "critical" | "warning" | "suggestion" | "nitpick";
  title: string;
  description: string;
  file: string;
  startLine: number;
  endLine: number;
  currentCode: string;
  suggestedCode: string;
}

/** Result from the review command */
export interface ReviewResult {
  summary: string;
  findings: ReviewFinding[];
  stats: {
    critical: number;
    warning: number;
    suggestion: number;
    nitpick: number;
    total: number;
  };
  fixableCount: number;
}

/** Result from the wtf command */
export interface WtfResult {
  whatHappened: string;
  why: string;
  fix: string[];
  prevention?: string;
}

/** Result from the standup command */
export interface StandupResult {
  period: string;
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
