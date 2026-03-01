export function Footer() {
  return (
    <footer className="border-t border-border py-12">
      <div className="mx-auto max-w-5xl px-6">
        <div className="flex flex-col items-center gap-6 md:flex-row md:justify-between">
          <div className="text-center md:text-left">
            <div className="font-mono text-lg font-bold text-accent">gyst</div>
            <p className="mt-1 text-sm text-muted">
              Get your sh*t together. AI-powered developer toolkit.
            </p>
          </div>
          <div className="flex gap-6 text-sm text-muted">
            <a
              href="https://github.com/stanleycyang/gyst"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-accent"
            >
              GitHub
            </a>
            <a
              href="https://www.npmjs.com/package/gyst-ai"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-accent"
            >
              npm
            </a>
            <a
              href="https://github.com/stanleycyang/gyst/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-accent"
            >
              Report Issue
            </a>
          </div>
        </div>
        <div className="mt-8 text-center text-xs text-muted">
          <p>
            Built with TypeScript, Vercel AI SDK, and way too much caffeine.
          </p>
          <p className="mt-1">MIT License</p>
        </div>
      </div>
    </footer>
  );
}
