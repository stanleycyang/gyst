import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { detectProjectType } from "../utils/detect-project.js";
import { generateFileTree } from "../utils/file-tree.js";
import type { ProjectContext } from "./types.js";

/**
 * Gather project context from the current working directory.
 */
export function getProjectContext(cwd: string = process.cwd()): ProjectContext {
  const pkgPath = join(cwd, "package.json");
  // biome-ignore lint/suspicious/noExplicitAny: package.json has dynamic shape
  let pkg: Record<string, any> = {};

  if (existsSync(pkgPath)) {
    try {
      pkg = JSON.parse(readFileSync(pkgPath, "utf-8"));
    } catch {
      /* empty */
    }
  }

  const projectType = detectProjectType(cwd);
  const deps = Object.keys(pkg.dependencies || {});
  const devDeps = Object.keys(pkg.devDependencies || {});

  let packageManager = "npm";
  if (existsSync(join(cwd, "pnpm-lock.yaml"))) packageManager = "pnpm";
  else if (existsSync(join(cwd, "yarn.lock"))) packageManager = "yarn";
  else if (existsSync(join(cwd, "bun.lockb"))) packageManager = "bun";

  return {
    name: pkg.name || basename(cwd),
    type: projectType.type,
    language: projectType.language,
    framework: projectType.framework,
    packageManager,
    hasTests:
      existsSync(join(cwd, "tests")) ||
      existsSync(join(cwd, "__tests__")) ||
      existsSync(join(cwd, "test")) ||
      devDeps.some((d) => ["vitest", "jest", "mocha", "ava"].includes(d)),
    hasCi:
      existsSync(join(cwd, ".github/workflows")) ||
      existsSync(join(cwd, ".gitlab-ci.yml")) ||
      existsSync(join(cwd, ".circleci")),
    dependencies: deps.slice(0, 30),
    devDependencies: devDeps.slice(0, 20),
    scripts: pkg.scripts || {},
    fileTree: generateFileTree(cwd, { maxDepth: 3, maxFiles: 60 }),
    entryPoint: pkg.main || pkg.module || findEntryPoint(cwd),
  };
}

function findEntryPoint(cwd: string): string | undefined {
  const candidates = [
    "src/index.ts",
    "src/index.js",
    "src/main.ts",
    "src/main.js",
    "src/app.ts",
    "src/app.js",
    "index.ts",
    "index.js",
    "app.ts",
    "app.js",
    "main.ts",
    "main.js",
  ];
  return candidates.find((f) => existsSync(join(cwd, f)));
}
