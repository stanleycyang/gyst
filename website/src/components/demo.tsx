export function Demo() {
  return (
    <section className="py-16 md:py-24">
      <div className="mx-auto max-w-4xl px-6">
        <div className="terminal-window">
          <div className="terminal-header">
            <div className="terminal-dot" style={{ background: "#ff5f57" }} />
            <div className="terminal-dot" style={{ background: "#febc2e" }} />
            <div className="terminal-dot" style={{ background: "#28c840" }} />
            <span className="ml-3 text-xs text-muted font-mono">~/my-project</span>
          </div>
          <div className="terminal-body space-y-6">
            {/* Git command */}
            <div>
              <div className="text-muted">
                <span className="text-green-400">$</span>{" "}
                <span className="text-cyan-400">gyst git</span>{" "}
                <span className="text-foreground">&quot;undo my last commit but keep the changes&quot;</span>
              </div>
              <div className="mt-2 ml-2 rounded border border-cyan-900/50 bg-cyan-950/20 px-3 py-2">
                <div className="text-xs text-muted mb-1">🔧 Git Command</div>
                <div className="text-cyan-400 font-bold">git reset --soft HEAD~1</div>
                <div className="text-muted text-xs mt-1">Undoes the last commit while preserving all changes in the staging area</div>
              </div>
              <div className="mt-1 text-xs text-muted ml-2">
                <span className="text-cyan-400">Run this command? (Y/n):</span> Y
              </div>
              <div className="text-green-400 text-sm ml-2">✓ Done</div>
            </div>

            {/* Review command */}
            <div>
              <div className="text-muted">
                <span className="text-green-400">$</span>{" "}
                <span className="text-cyan-400">gyst review</span>{" "}
                <span className="text-foreground">src/api/auth.ts</span>{" "}
                <span className="text-yellow-400">--fix</span>
              </div>
              <div className="mt-2 ml-2 space-y-1">
                <div className="text-sm">
                  <span>🔴</span>{" "}
                  <span className="text-red-400 font-bold">SQL Injection Vulnerability</span>
                </div>
                <div className="text-xs text-muted ml-5">src/api/auth.ts:42-45</div>
                <div className="text-xs ml-5">User input directly concatenated into SQL query</div>
                <div className="mt-1 ml-5">
                  <div className="text-red-400 text-xs">- {"`SELECT * FROM users WHERE id = '${userId}'`"}</div>
                  <div className="text-green-400 text-xs">+ {"`SELECT * FROM users WHERE id = $1`, [userId]"}</div>
                </div>
              </div>
              <div className="mt-2 ml-2 text-xs">
                <span className="text-red-400 font-bold">1 critical</span>
                <span className="text-muted"> · </span>
                <span className="text-yellow-400">2 warnings</span>
                <span className="text-muted"> · </span>
                <span className="text-green-400">3 auto-fixable</span>
              </div>
            </div>

            {/* Roast command */}
            <div>
              <div className="text-muted">
                <span className="text-green-400">$</span>{" "}
                <span className="text-cyan-400">gyst roast</span>{" "}
                <span className="text-foreground">index.js</span>{" "}
                <span className="text-yellow-400">--severity brutal</span>
              </div>
              <div className="mt-2 ml-2 text-sm">
                <div>💀 <span className="font-bold">Roast mode: BRUTAL</span></div>
                <div className="mt-1 text-muted">
                  Line 1: <span className="text-foreground">{"`var express = require('express')`"}</span> — Using <code className="text-yellow-400">var</code> in 2026?
                  This code is a time capsule. Someone call the archaeology department.
                </div>
                <div className="mt-2 text-muted">📊 <span className="text-foreground">Overall: 3/10</span></div>
                <div className="text-muted">🎤 <span className="text-foreground italic">This code doesn&apos;t just have bugs — it IS the bug.</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
