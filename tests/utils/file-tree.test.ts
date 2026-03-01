import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { generateFileTree } from "../../src/utils/file-tree.js";

describe("generateFileTree", () => {
  let testDir: string;

  beforeEach(() => {
    testDir = join(tmpdir(), `gyst-test-tree-${Date.now()}`);
    mkdirSync(testDir, { recursive: true });
  });

  afterEach(() => {
    rmSync(testDir, { recursive: true, force: true });
  });

  it("generates a tree for a simple directory", () => {
    writeFileSync(join(testDir, "index.ts"), "");
    writeFileSync(join(testDir, "utils.ts"), "");
    const tree = generateFileTree(testDir);
    expect(tree).toContain("index.ts");
    expect(tree).toContain("utils.ts");
  });

  it("shows directories with trailing slash", () => {
    mkdirSync(join(testDir, "src"));
    writeFileSync(join(testDir, "src", "main.ts"), "");
    const tree = generateFileTree(testDir);
    expect(tree).toContain("src/");
    expect(tree).toContain("main.ts");
  });

  it("ignores node_modules and .git", () => {
    mkdirSync(join(testDir, "node_modules"));
    writeFileSync(join(testDir, "node_modules", "pkg.js"), "");
    mkdirSync(join(testDir, ".git"));
    writeFileSync(join(testDir, ".git", "config"), "");
    writeFileSync(join(testDir, "app.ts"), "");
    const tree = generateFileTree(testDir);
    expect(tree).not.toContain("node_modules");
    expect(tree).not.toContain(".git");
    expect(tree).toContain("app.ts");
  });

  it("respects maxDepth option", () => {
    mkdirSync(join(testDir, "a", "b", "c", "d"), { recursive: true });
    writeFileSync(join(testDir, "a", "b", "c", "d", "deep.ts"), "");
    const tree = generateFileTree(testDir, { maxDepth: 1 });
    expect(tree).toContain("a/");
    expect(tree).not.toContain("deep.ts");
  });

  it("respects maxFiles option", () => {
    for (let i = 0; i < 10; i++) {
      writeFileSync(join(testDir, `file${i}.ts`), "");
    }
    const tree = generateFileTree(testDir, { maxFiles: 3 });
    expect(tree).toContain("truncated");
  });

  it("returns empty string for empty directory", () => {
    const tree = generateFileTree(testDir);
    expect(tree).toBe("");
  });

  it("sorts directories before files", () => {
    writeFileSync(join(testDir, "zebra.ts"), "");
    mkdirSync(join(testDir, "alpha"));
    writeFileSync(join(testDir, "alpha", "inner.ts"), "");
    const tree = generateFileTree(testDir);
    const lines = tree.split("\n");
    const dirIndex = lines.findIndex((l) => l.includes("alpha/"));
    const fileIndex = lines.findIndex((l) => l.includes("zebra.ts"));
    expect(dirIndex).toBeLessThan(fileIndex);
  });
});
