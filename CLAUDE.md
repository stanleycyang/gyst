# CLAUDE.md — gyst Project

## What This Is
`gyst` (Get Your Sh*t Together) is an all-in-one AI developer CLI with 7 commands: natural language git, AI code review with auto-fix, code roasting, error explanation, standup generation, README generation, and code explanation. It uses Vercel AI SDK for multi-provider support and streams beautiful terminal output.

## Implementation Spec
The complete spec is in `docs/SPEC.md`. **Read it fully before writing any code.** It contains every type definition, system prompt, command implementation, and UI component you need.

## Tech Stack (do not deviate)
- **Runtime:** Node.js >= 20, TypeScript (strict)
- **Build:** tsup
- **CLI:** Commander.js
- **Terminal UI:** chalk 5 + boxen 8 + ora 8 (NOT Ink — this is a streaming CLI, not a TUI)
- **AI:** Vercel AI SDK (`ai` + `@ai-sdk/anthropic` + `@ai-sdk/openai` + `@ai-sdk/google` + `ollama-ai-provider`)
- **Config:** cosmiconfig
- **Testing:** Vitest
- **Linting:** Biome
- **Package Manager:** pnpm

## Project Structure
```
src/
├── cli/
│   ├── index.ts          # Commander setup, all 6 commands
│   └── commands/         # git.ts, review.ts, roast.ts, wtf.ts, standup.ts, readme.ts, explain.ts, config.ts
├── core/
│   ├── types.ts          # All TypeScript interfaces
│   ├── ai.ts             # Unified AI client (Vercel AI SDK)
│   ├── models.ts         # Model registry + aliases
│   ├── context.ts        # Project context gathering
│   ├── git-context.ts    # Git repo context (status, log, branches)
│   └── file-reader.ts    # Smart file reading
├── prompts/              # System prompts for each command
│   ├── git.ts, review.ts, roast.ts, wtf.ts, standup.ts, readme.ts, explain.ts
├── ui/
│   ├── theme.ts          # chalk color theme
│   ├── spinner.ts        # ora wrapper
│   ├── box.ts            # boxen wrapper
│   └── stream.ts         # Streaming text display
├── utils/
│   ├── exec.ts           # Shell execution
│   ├── detect-project.ts # Framework detection
│   └── file-tree.ts      # Directory tree generator
└── storage/
    └── config.ts         # ~/.gyst/config.json management
```

## Build Order (follow this exactly)

### Phase 1: Foundation
1. Project scaffolding (package.json, tsconfig, tsup, biome configs)
2. `src/core/types.ts` — all interfaces
3. `src/core/models.ts` — model registry with aliases
4. `src/core/ai.ts` — unified AI client using Vercel AI SDK
5. `src/utils/exec.ts` — shell execution helper
6. `src/storage/config.ts` — config file management
7. `src/ui/theme.ts`, `src/ui/spinner.ts`, `src/ui/box.ts` — UI helpers

### Phase 2: gyst git (first command)
8. `src/core/git-context.ts` — gather git status, log, branches
9. `src/prompts/git.ts` — system prompt with repo context
10. `src/cli/commands/git.ts` — translate + confirm + execute flow
11. `src/cli/index.ts` — Commander setup with git command
12. Build and test: `node dist/cli/index.js git "undo my last commit"`

### Phase 3: gyst review (the killer feature)
13. `src/prompts/review.ts` — review system prompt (returns structured JSON with exact code replacements)
14. `src/cli/commands/review.ts` — review display + `--fix` auto-apply via string replacement
15. Test: `gyst review src/` and `gyst review src/index.ts --fix`

### Phase 4: gyst roast
16. `src/prompts/roast.ts` — roast system prompt with severity levels
17. `src/cli/commands/roast.ts` — file reading + streaming output
18. Test: `gyst roast src/index.ts --severity brutal`

### Phase 5: gyst wtf
19. `src/prompts/wtf.ts` — error explanation prompt
20. `src/cli/commands/wtf.ts` — stdin pipe support + streaming
21. Test: `gyst wtf "ENOENT: no such file"` and `echo "error" | gyst wtf`

### Phase 6: gyst standup
22. `src/core/git-context.ts` — add getDetailedGitLog, getGitStats
23. `src/prompts/standup.ts` — standup generation prompt
24. `src/cli/commands/standup.ts` — text + slack + json formats

### Phase 7: gyst readme + gyst explain
25. `src/utils/file-tree.ts` — directory tree generator
26. `src/prompts/readme.ts` + `src/cli/commands/readme.ts`
27. `src/prompts/explain.ts` + `src/cli/commands/explain.ts`

### Phase 8: Config + Polish
28. `src/cli/commands/config.ts` — API key management
29. All remaining providers (Google, Groq, DeepSeek, Ollama)
30. Error handling, help text, ASCII banner

## Key Implementation Notes

### AI Client Pattern
Every command uses the same `callAi()` function from `src/core/ai.ts`. This function:
- Resolves the model alias to a provider + model ID
- Gets or creates the provider client
- Supports both streaming (onToken callback) and non-streaming modes
- Uses Vercel AI SDK's `streamText` and `generateText`

### Streaming Output
Most commands stream their output token-by-token for a great UX:
```typescript
await callAi({
  system: '...',
  prompt: '...',
  options,
  commandName: 'roast',
  stream: true,
  onToken: (token) => process.stdout.write(token),
});
```

### Git Command JSON Parsing
The git command expects the LLM to return JSON. Always strip markdown code fences before parsing:
```typescript
const cleaned = response.replace(/```json\n?|```\n?/g, '').trim();
const result = JSON.parse(cleaned);
```

### Review Command --fix Flow
The review command is the most complex. Key implementation details:
1. The LLM returns structured JSON with `currentCode` and `suggestedCode` for each finding
2. `currentCode` must be an **exact substring** of the source file (the prompt instructs the LLM to do this)
3. `--fix` applies fixes using `String.replace(currentCode, suggestedCode)` — simple and reliable
4. Fixes are applied in **reverse line order** within each file to preserve line numbers
5. Always confirm with the user before writing files
6. After applying, suggest running `git diff` to review changes
7. If a `currentCode` substring isn't found in the file, skip it and warn (code may have changed)
8. Group fixes by file — read each file once, apply all fixes, write once

### Stdin Pipe Support
The `wtf` command supports piping errors from other commands:
```bash
npm run build 2>&1 | gyst wtf
```
Check `!process.stdin.isTTY` to detect piped input.

### Project Type Detection
Detect project type by checking for framework-specific files:
- package.json with `next` dep → Next.js
- Cargo.toml → Rust
- go.mod → Go
- requirements.txt → Python
etc.

### Model Aliases (map exactly)
- claude-sonnet → claude-sonnet-4-20250514
- claude-haiku → claude-haiku-4-5-20251001
- claude-opus → claude-opus-4-6
- gpt-4o → gpt-4o
- gpt-4.1 → gpt-4.1
- gemini-pro → gemini-2.0-pro
- llama3 → llama-3.1-70b-versatile (via Groq)
- local:* → Ollama models

### Provider Key Resolution
1. Check environment variable (ANTHROPIC_API_KEY, OPENAI_API_KEY, etc.)
2. Fall back to ~/.gyst/config.json
3. Fail with helpful error message pointing to `gyst config set key`

## Testing
- Use Vitest
- Mock AI calls in tests (don't hit real APIs)
- Test git context parsing, project detection, config management
- Test CLI argument parsing with Commander

## What NOT to Do
- Don't use Ink (React for CLI) — use chalk + boxen + ora instead
- Don't add a database — flat JSON files only
- Don't use LangChain or any heavy AI framework
- Don't make any command interactive by default (except git confirmation)
- Don't add web UI — terminal only
- Don't overthink it — ship fast, iterate based on feedback
