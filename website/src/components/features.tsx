const features = [
  {
    icon: "🚀",
    title: "2-Minute Setup",
    description:
      "Interactive setup wizard gets you running instantly. Validates your API key, sets defaults, and configures preferences — all guided.",
  },
  {
    icon: "🧠",
    title: "Multi-Provider AI",
    description:
      "Works with Claude, GPT-4, Gemini, Llama (via Groq), DeepSeek, and local Ollama models. Switch providers with a single flag.",
  },
  {
    icon: "⚡",
    title: "Streaming Output",
    description:
      "Responses stream token-by-token for instant feedback. No staring at a blank screen waiting for the full response.",
  },
  {
    icon: "🔧",
    title: "Auto-Fix Code",
    description:
      "The review command doesn't just find bugs — it provides exact code replacements that can be auto-applied with --fix.",
  },
  {
    icon: "🎯",
    title: "Context-Aware",
    description:
      "Detects your project type, framework, package manager, and git state to give you relevant, specific answers.",
  },
  {
    icon: "🏠",
    title: "Local LLM Support",
    description:
      "Run entirely offline with Ollama. Use --local or configure any model with local:model-name prefix.",
  },
  {
    icon: "🎨",
    title: "Beautiful Terminal UI",
    description:
      "Colorful, well-formatted output with boxes, spinners, severity icons, and diff-style code suggestions.",
  },
];

export function Features() {
  return (
    <section className="py-16 md:py-24 bg-surface/50">
      <div className="mx-auto max-w-6xl px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-foreground md:text-4xl">
            Built for developers who ship fast
          </h2>
          <p className="mt-4 text-lg text-muted max-w-2xl mx-auto">
            Every feature is designed to save you time and make your terminal experience better.
          </p>
        </div>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group rounded-xl border border-border bg-surface p-6 transition-all hover:border-accent/50 hover:bg-surface-light"
            >
              <div className="mb-4 text-3xl">{feature.icon}</div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
