"use client";
import { useState } from "react";

const providers = [
  {
    name: "Anthropic (Claude)",
    env: "ANTHROPIC_API_KEY",
    configCmd: "gyst config set key anthropic sk-ant-...",
  },
  {
    name: "OpenAI (GPT)",
    env: "OPENAI_API_KEY",
    configCmd: "gyst config set key openai sk-...",
  },
  {
    name: "Google (Gemini)",
    env: "GOOGLE_GENERATIVE_AI_API_KEY",
    configCmd: "gyst config set key google ...",
  },
  {
    name: "Groq (Llama)",
    env: "GROQ_API_KEY",
    configCmd: "gyst config set key groq gsk-...",
  },
  {
    name: "Ollama (Local)",
    env: null,
    configCmd: "gyst git --local 'show recent commits'",
  },
];

export function Install() {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="install" className="py-16 md:py-24 bg-surface/50">
      <div className="mx-auto max-w-4xl px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground md:text-4xl">
            Up and running in 30 seconds
          </h2>
        </div>

        {/* Install Steps */}
        <div className="space-y-8">
          {/* Step 1: Install */}
          <div className="rounded-xl border border-border bg-surface p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-background font-bold text-sm">
                1
              </div>
              <h3 className="text-lg font-semibold text-foreground">Install globally</h3>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 rounded-lg bg-background border border-border px-4 py-3 font-mono text-sm">
                <span className="text-muted">$ </span>
                <span className="text-accent">npm install -g gyst-ai</span>
              </div>
              <button
                onClick={() => copyToClipboard("npm install -g gyst-ai")}
                className="shrink-0 rounded-lg border border-border px-3 py-3 text-sm text-muted transition-colors hover:border-accent hover:text-accent"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <div className="mt-3 flex gap-4 text-xs text-muted">
              <span>or: <code className="text-accent/80">pnpm add -g gyst-ai</code></span>
              <span>or: <code className="text-accent/80">yarn global add gyst-ai</code></span>
            </div>
          </div>

          {/* Step 2: Configure */}
          <div className="rounded-xl border border-border bg-surface p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-background font-bold text-sm">
                2
              </div>
              <h3 className="text-lg font-semibold text-foreground">Run the setup wizard</h3>
            </div>
            <div className="rounded-lg bg-background border border-border px-4 py-3 font-mono text-sm mb-4">
              <span className="text-muted">$ </span>
              <span className="text-accent">gyst setup</span>
            </div>
            <p className="text-sm text-muted mb-4">
              The interactive wizard walks you through provider selection, API key configuration, and preferences.
              Or set your key manually:
            </p>
            <div className="space-y-3">
              {providers.map((p) => (
                <div
                  key={p.name}
                  className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-lg bg-background border border-border px-4 py-3"
                >
                  <span className="text-sm font-medium text-foreground w-40 shrink-0">
                    {p.name}
                  </span>
                  <code className="text-xs text-muted font-mono truncate">
                    {p.env ? `export ${p.env}=...` : p.configCmd}
                  </code>
                </div>
              ))}
            </div>
          </div>

          {/* Step 3: Use */}
          <div className="rounded-xl border border-border bg-surface p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-background font-bold text-sm">
                3
              </div>
              <h3 className="text-lg font-semibold text-foreground">Start using it</h3>
            </div>
            <div className="space-y-2 font-mono text-sm">
              <div className="rounded-lg bg-background border border-border px-4 py-2">
                <span className="text-muted">$ </span>
                <span className="text-cyan-400">gyst git</span>{" "}
                <span className="text-foreground">&quot;show me what changed this week&quot;</span>
              </div>
              <div className="rounded-lg bg-background border border-border px-4 py-2">
                <span className="text-muted">$ </span>
                <span className="text-teal-400">gyst commit</span>
              </div>
              <div className="rounded-lg bg-background border border-border px-4 py-2">
                <span className="text-muted">$ </span>
                <span className="text-green-400">gyst review</span>{" "}
                <span className="text-foreground">src/ --fix</span>
              </div>
              <div className="rounded-lg bg-background border border-border px-4 py-2">
                <span className="text-muted">$ </span>
                <span className="text-indigo-400">gyst pr</span>{" "}
                <span className="text-foreground">--copy</span>
              </div>
              <div className="rounded-lg bg-background border border-border px-4 py-2">
                <span className="text-muted">$ </span>
                <span className="text-red-400">gyst wtf</span>{" "}
                <span className="text-foreground">&quot;ECONNREFUSED 127.0.0.1:5432&quot;</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
