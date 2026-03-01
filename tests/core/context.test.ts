import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getProjectContext } from "../../src/core/context.js";

describe("getProjectContext", () => {
  let testDir: string;

  beforeEach(() => {
    testDir = join(tmpdir(), `gyst-test-context-${Date.now()}`);
    mkdirSync(testDir, { recursive: true });
  });

  afterEach(() => {
    rmSync(testDir, { recursive: true, force: true });
  });

  it("gathers context from a Node.js project", () => {
    writeFileSync(
      join(testDir, "package.json"),
      JSON.stringify({
        name: "test-project",
        main: "src/index.js",
        scripts: { build: "tsc", test: "vitest" },
        dependencies: { express: "4.0.0" },
        devDependencies: { vitest: "2.0.0", typescript: "5.0.0" },
      }),
    );
    mkdirSync(join(testDir, "src"));
    writeFileSync(join(testDir, "src", "index.js"), "console.log('hi')");
    writeFileSync(join(testDir, "pnpm-lock.yaml"), "");

    const ctx = getProjectContext(testDir);
    expect(ctx.name).toBe("test-project");
    expect(ctx.type).toBe("nodejs");
    expect(ctx.language).toBe("TypeScript");
    expect(ctx.packageManager).toBe("pnpm");
    expect(ctx.hasTests).toBe(true);
    expect(ctx.dependencies).toContain("express");
    expect(ctx.devDependencies).toContain("vitest");
    expect(ctx.scripts.build).toBe("tsc");
    expect(ctx.entryPoint).toBe("src/index.js");
  });

  it("detects yarn package manager", () => {
    writeFileSync(
      join(testDir, "package.json"),
      JSON.stringify({ name: "test" }),
    );
    writeFileSync(join(testDir, "yarn.lock"), "");
    const ctx = getProjectContext(testDir);
    expect(ctx.packageManager).toBe("yarn");
  });

  it("detects bun package manager", () => {
    writeFileSync(
      join(testDir, "package.json"),
      JSON.stringify({ name: "test" }),
    );
    writeFileSync(join(testDir, "bun.lockb"), "");
    const ctx = getProjectContext(testDir);
    expect(ctx.packageManager).toBe("bun");
  });

  it("defaults to npm package manager", () => {
    writeFileSync(
      join(testDir, "package.json"),
      JSON.stringify({ name: "test" }),
    );
    const ctx = getProjectContext(testDir);
    expect(ctx.packageManager).toBe("npm");
  });

  it("detects CI presence", () => {
    writeFileSync(
      join(testDir, "package.json"),
      JSON.stringify({ name: "test" }),
    );
    mkdirSync(join(testDir, ".github", "workflows"), { recursive: true });
    const ctx = getProjectContext(testDir);
    expect(ctx.hasCi).toBe(true);
  });

  it("detects tests directory", () => {
    writeFileSync(
      join(testDir, "package.json"),
      JSON.stringify({ name: "test" }),
    );
    mkdirSync(join(testDir, "tests"));
    const ctx = getProjectContext(testDir);
    expect(ctx.hasTests).toBe(true);
  });

  it("finds entry point from candidates", () => {
    writeFileSync(
      join(testDir, "package.json"),
      JSON.stringify({ name: "test" }),
    );
    mkdirSync(join(testDir, "src"));
    writeFileSync(join(testDir, "src", "index.ts"), "export default {}");
    const ctx = getProjectContext(testDir);
    expect(ctx.entryPoint).toBe("src/index.ts");
  });

  it("uses directory name when no package.json name", () => {
    writeFileSync(join(testDir, "package.json"), JSON.stringify({}));
    const ctx = getProjectContext(testDir);
    expect(ctx.name).toBeTruthy();
  });

  it("handles missing package.json", () => {
    writeFileSync(join(testDir, "go.mod"), "module test");
    const ctx = getProjectContext(testDir);
    expect(ctx.type).toBe("go");
    expect(ctx.dependencies).toEqual([]);
  });

  it("generates a file tree", () => {
    writeFileSync(
      join(testDir, "package.json"),
      JSON.stringify({ name: "test" }),
    );
    mkdirSync(join(testDir, "src"));
    writeFileSync(join(testDir, "src", "app.ts"), "");
    const ctx = getProjectContext(testDir);
    expect(ctx.fileTree).toContain("src/");
  });
});
