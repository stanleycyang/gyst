import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ProjectType } from "../core/types.js";

interface DetectionResult {
  type: ProjectType;
  language: string;
  framework?: string;
}

export function detectProjectType(cwd: string): DetectionResult {
  const pkgPath = join(cwd, "package.json");
  if (existsSync(pkgPath)) {
    const pkg = JSON.parse(readFileSync(pkgPath, "utf-8"));
    const allDeps = {
      ...pkg.dependencies,
      ...pkg.devDependencies,
    };

    if (allDeps.next)
      return { type: "nextjs", language: "TypeScript", framework: "Next.js" };
    if (allDeps.react)
      return { type: "react", language: "TypeScript", framework: "React" };
    if (allDeps.vue)
      return { type: "vue", language: "TypeScript", framework: "Vue" };
    if (allDeps.svelte)
      return { type: "svelte", language: "TypeScript", framework: "Svelte" };

    const lang =
      allDeps.typescript || existsSync(join(cwd, "tsconfig.json"))
        ? "TypeScript"
        : "JavaScript";
    return { type: "nodejs", language: lang };
  }

  if (
    existsSync(join(cwd, "pyproject.toml")) ||
    existsSync(join(cwd, "setup.py")) ||
    existsSync(join(cwd, "requirements.txt"))
  ) {
    return { type: "python", language: "Python" };
  }

  if (existsSync(join(cwd, "Cargo.toml"))) {
    return { type: "rust", language: "Rust" };
  }

  if (existsSync(join(cwd, "go.mod"))) {
    return { type: "go", language: "Go" };
  }

  if (existsSync(join(cwd, "Gemfile"))) {
    return { type: "ruby", language: "Ruby" };
  }

  return { type: "unknown", language: "Unknown" };
}
