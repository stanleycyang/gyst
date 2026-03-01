import { readdirSync } from "node:fs";
import { join } from "node:path";

interface TreeOptions {
  maxDepth?: number;
  maxFiles?: number;
}

const IGNORE = new Set([
  "node_modules",
  ".git",
  ".next",
  ".nuxt",
  "dist",
  "build",
  ".cache",
  "coverage",
  "__pycache__",
  ".venv",
  "target",
  ".DS_Store",
  ".env",
  ".env.local",
]);

/**
 * Generate a text-based file tree of a directory.
 */
export function generateFileTree(
  dir: string,
  options: TreeOptions = {},
): string {
  const maxDepth = options.maxDepth ?? 3;
  const maxFiles = options.maxFiles ?? 50;
  let count = 0;
  const lines: string[] = [];

  function walk(d: string, pfx: string, dep: number) {
    if (dep > maxDepth || count > maxFiles) return;

    const entries = readdirSync(d, { withFileTypes: true })
      .filter((e) => !IGNORE.has(e.name) && !e.name.startsWith("."))
      .sort((a, b) => {
        if (a.isDirectory() && !b.isDirectory()) return -1;
        if (!a.isDirectory() && b.isDirectory()) return 1;
        return a.name.localeCompare(b.name);
      });

    entries.forEach((entry, i) => {
      if (count > maxFiles) return;
      count++;
      const isLast = i === entries.length - 1;
      const connector = isLast ? "└── " : "├── ";
      const nextPfx = pfx + (isLast ? "    " : "│   ");

      lines.push(
        `${pfx}${connector}${entry.name}${entry.isDirectory() ? "/" : ""}`,
      );

      if (entry.isDirectory()) {
        walk(join(d, entry.name), nextPfx, dep + 1);
      }
    });
  }

  walk(dir, "", 0);

  if (count > maxFiles) {
    lines.push(`... (${count}+ files, truncated)`);
  }

  return lines.join("\n");
}
