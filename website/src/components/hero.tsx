export function Hero() {
  return (
    <section className="relative overflow-hidden pt-24 pb-16 md:pt-32 md:pb-24">
      {/* Background gradient */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[600px] w-[800px] rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute top-20 right-1/4 h-[300px] w-[400px] rounded-full bg-violet-500/8 blur-[100px]" />
      </div>

      <div className="mx-auto max-w-5xl px-6 text-center">
        {/* ASCII Art Logo */}
        <div className="mb-8 inline-block animate-fade-in">
          <pre className="text-accent animate-glow font-mono text-[10px] leading-tight sm:text-xs md:text-sm select-none">
{`   ██████╗ ██╗   ██╗███████╗████████╗
  ██╔════╝ ╚██╗ ██╔╝██╔════╝╚══██╔══╝
  ██║  ███╗ ╚████╔╝ ███████╗   ██║
  ██║   ██║  ╚██╔╝  ╚════██║   ██║
  ╚██████╔╝   ██║   ███████║   ██║
   ╚═════╝    ╚═╝   ╚══════╝   ╚═╝   `}
          </pre>
        </div>

        {/* Tagline */}
        <h1 className="mb-4 text-4xl font-bold tracking-tight text-foreground md:text-6xl animate-fade-in" style={{ animationDelay: "0.1s" }}>
          Get your sh*t together.
        </h1>
        <p className="mx-auto mb-8 max-w-2xl text-lg text-muted md:text-xl animate-fade-in" style={{ animationDelay: "0.2s" }}>
          7 AI-powered commands for your terminal. Natural language git, code review with auto-fix,
          roasting, error explanations, standup generation, and more.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center animate-fade-in" style={{ animationDelay: "0.3s" }}>
          <a
            href="#install"
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 font-semibold text-background transition-all hover:bg-accent-dim hover:scale-105"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Install Now
          </a>
          <a
            href="https://github.com/user/gyst"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-border px-6 py-3 font-semibold text-foreground transition-all hover:border-accent hover:text-accent"
          >
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
            </svg>
            View on GitHub
          </a>
        </div>

        {/* Quick install */}
        <div className="mt-8 animate-fade-in" style={{ animationDelay: "0.4s" }}>
          <code className="rounded-lg bg-surface border border-border px-4 py-2 font-mono text-sm text-accent">
            npm install -g gyst
          </code>
        </div>

        {/* Badges */}
        <div className="mt-6 flex flex-wrap justify-center gap-3 text-xs text-muted animate-fade-in" style={{ animationDelay: "0.5s" }}>
          <span className="rounded-full bg-surface px-3 py-1 border border-border">TypeScript</span>
          <span className="rounded-full bg-surface px-3 py-1 border border-border">Claude / GPT / Gemini</span>
          <span className="rounded-full bg-surface px-3 py-1 border border-border">Multi-Provider</span>
          <span className="rounded-full bg-surface px-3 py-1 border border-border">Streaming Output</span>
          <span className="rounded-full bg-surface px-3 py-1 border border-border">Local LLM Support</span>
        </div>
      </div>
    </section>
  );
}
