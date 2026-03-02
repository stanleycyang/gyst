const commands = [
  {
    name: "gyst setup",
    description: "Interactive setup wizard — up and running in 2 minutes",
    example: "gyst setup",
    color: "text-emerald-400",
    bgColor: "bg-emerald-400/10",
    details: [
      "Choose from 6 AI providers with guided setup",
      "Validates your API key before saving",
      "Configure default model and preferences",
    ],
  },
  {
    name: "gyst git",
    description: "Translate natural language to git commands",
    example: 'gyst git "squash the last 3 commits"',
    color: "text-cyan-400",
    bgColor: "bg-cyan-400/10",
    details: [
      "Understands your repo context (branch, status, remotes)",
      "Warns about destructive commands",
      "Shows alternatives and confirms before executing",
    ],
  },
  {
    name: "gyst commit",
    description: "AI-generated commit messages from staged changes",
    example: "gyst commit --all",
    color: "text-teal-400",
    bgColor: "bg-teal-400/10",
    details: [
      "Conventional Commits format (feat, fix, refactor, etc.)",
      "Accept, edit in $EDITOR, or cancel",
      "Analyzes diffs for accurate descriptions",
    ],
  },
  {
    name: "gyst pr",
    description: "Generate PR descriptions from branch changes",
    example: "gyst pr --copy",
    color: "text-indigo-400",
    bgColor: "bg-indigo-400/10",
    details: [
      "Auto-detects base branch (main/master)",
      "Summary, Changes, and Testing checklist",
      "Copy to clipboard or create via GitHub CLI",
    ],
  },
  {
    name: "gyst changelog",
    description: "Generate changelogs from git history",
    example: "gyst changelog --since v0.1.0",
    color: "text-amber-400",
    bgColor: "bg-amber-400/10",
    details: [
      "Keep a Changelog format (Added/Changed/Fixed/Removed)",
      "Auto-detects last git tag as range start",
      "Prepends to existing CHANGELOG.md",
    ],
  },
  {
    name: "gyst review",
    description: "AI code review with actionable fixes",
    example: "gyst review src/ --fix",
    color: "text-green-400",
    bgColor: "bg-green-400/10",
    details: [
      "Finds real bugs, security issues, and anti-patterns",
      "Provides exact code replacements for auto-fix",
      "Severity levels: critical, warning, suggestion, nitpick",
    ],
  },
  {
    name: "gyst roast",
    description: "Get a brutally honest code roast",
    example: "gyst roast app.js --severity brutal",
    color: "text-orange-400",
    bgColor: "bg-orange-400/10",
    details: [
      "Three severity levels: gentle, medium, brutal",
      "Technically accurate humor — learns from real issues",
      "Includes a score out of 10 and final verdict",
    ],
  },
  {
    name: "gyst wtf",
    description: "Explain any error message",
    example: 'npm run build 2>&1 | gyst wtf',
    color: "text-red-400",
    bgColor: "bg-red-400/10",
    details: [
      "Pipe errors directly from your build tools",
      "Gets project-specific fix suggestions",
      "Copy-paste ready commands to resolve issues",
    ],
  },
  {
    name: "gyst standup",
    description: "Generate standup updates from git history",
    example: "gyst standup --days 3 --format slack",
    color: "text-violet-400",
    bgColor: "bg-violet-400/10",
    details: [
      "Analyzes your commits and groups related work",
      "Text, Slack, and JSON output formats",
      "Configurable time range with --since or --days",
    ],
  },
  {
    name: "gyst readme",
    description: "Generate a README from your codebase",
    example: "gyst readme --style startup",
    color: "text-yellow-400",
    bgColor: "bg-yellow-400/10",
    details: [
      "Analyzes project structure, deps, and scripts",
      "Styles: minimal, detailed, startup pitch",
      "Won't overwrite existing README (saves as .generated.md)",
    ],
  },
  {
    name: "gyst explain",
    description: "Explain what code does in plain English",
    example: "gyst explain src/core/",
    color: "text-blue-400",
    bgColor: "bg-blue-400/10",
    details: [
      "Works with files and directories",
      "Explains purpose, patterns, and trade-offs",
      "Streaming output for large codebases",
    ],
  },
];

export function Commands() {
  return (
    <section className="py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-foreground md:text-4xl">
            11 commands. Infinite time saved.
          </h2>
          <p className="mt-4 text-lg text-muted max-w-2xl mx-auto">
            Every command is designed to do one thing well, with beautiful output and smart defaults.
          </p>
        </div>
        <div className="space-y-6">
          {commands.map((cmd) => (
            <div
              key={cmd.name}
              className="group rounded-xl border border-border bg-surface overflow-hidden transition-all hover:border-accent/30"
            >
              <div className="flex flex-col md:flex-row md:items-start gap-6 p-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <code className={`font-mono font-bold text-lg ${cmd.color}`}>
                      {cmd.name}
                    </code>
                  </div>
                  <p className="text-foreground mb-3">{cmd.description}</p>
                  <ul className="space-y-1">
                    {cmd.details.map((detail) => (
                      <li key={detail} className="flex items-start gap-2 text-sm text-muted">
                        <span className={cmd.color}>-</span>
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="md:w-80 shrink-0">
                  <div className={`rounded-lg ${cmd.bgColor} border border-border px-4 py-3 font-mono text-sm`}>
                    <span className="text-muted">$ </span>
                    <span className={cmd.color}>{cmd.example}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
