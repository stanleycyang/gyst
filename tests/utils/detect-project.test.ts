import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { detectProjectType } from "../../src/utils/detect-project.js";

describe("detectProjectType", () => {
  let testDir: string;

  beforeEach(() => {
    testDir = join(tmpdir(), `gyst-test-detect-${Date.now()}`);
    mkdirSync(testDir, { recursive: true });
  });

  afterEach(() => {
    rmSync(testDir, { recursive: true, force: true });
  });

  it("detects Next.js project", () => {
    writeFileSync(
      join(testDir, "package.json"),
      JSON.stringify({ dependencies: { next: "14.0.0", react: "18.0.0" } }),
    );
    const result = detectProjectType(testDir);
    expect(result.type).toBe("nextjs");
    expect(result.framework).toBe("Next.js");
  });

  it("detects React project (without Next)", () => {
    writeFileSync(
      join(testDir, "package.json"),
      JSON.stringify({ dependencies: { react: "18.0.0" } }),
    );
    const result = detectProjectType(testDir);
    expect(result.type).toBe("react");
    expect(result.framework).toBe("React");
  });

  it("detects Vue project", () => {
    writeFileSync(
      join(testDir, "package.json"),
      JSON.stringify({ dependencies: { vue: "3.0.0" } }),
    );
    const result = detectProjectType(testDir);
    expect(result.type).toBe("vue");
  });

  it("detects Svelte project", () => {
    writeFileSync(
      join(testDir, "package.json"),
      JSON.stringify({ devDependencies: { svelte: "4.0.0" } }),
    );
    const result = detectProjectType(testDir);
    expect(result.type).toBe("svelte");
  });

  it("detects plain Node.js TypeScript project", () => {
    writeFileSync(
      join(testDir, "package.json"),
      JSON.stringify({ devDependencies: { typescript: "5.0.0" } }),
    );
    const result = detectProjectType(testDir);
    expect(result.type).toBe("nodejs");
    expect(result.language).toBe("TypeScript");
  });

  it("detects plain Node.js JavaScript project", () => {
    writeFileSync(
      join(testDir, "package.json"),
      JSON.stringify({ dependencies: { express: "4.0.0" } }),
    );
    const result = detectProjectType(testDir);
    expect(result.type).toBe("nodejs");
    expect(result.language).toBe("JavaScript");
  });

  it("detects TypeScript via tsconfig.json", () => {
    writeFileSync(
      join(testDir, "package.json"),
      JSON.stringify({ dependencies: {} }),
    );
    writeFileSync(join(testDir, "tsconfig.json"), "{}");
    const result = detectProjectType(testDir);
    expect(result.language).toBe("TypeScript");
  });

  it("detects Python project via requirements.txt", () => {
    writeFileSync(join(testDir, "requirements.txt"), "flask==2.0.0");
    const result = detectProjectType(testDir);
    expect(result.type).toBe("python");
    expect(result.language).toBe("Python");
  });

  it("detects Python project via pyproject.toml", () => {
    writeFileSync(join(testDir, "pyproject.toml"), "[tool.poetry]");
    const result = detectProjectType(testDir);
    expect(result.type).toBe("python");
  });

  it("detects Python project via setup.py", () => {
    writeFileSync(join(testDir, "setup.py"), "from setuptools import setup");
    const result = detectProjectType(testDir);
    expect(result.type).toBe("python");
  });

  it("detects Rust project", () => {
    writeFileSync(join(testDir, "Cargo.toml"), '[package]\nname = "test"');
    const result = detectProjectType(testDir);
    expect(result.type).toBe("rust");
    expect(result.language).toBe("Rust");
  });

  it("detects Go project", () => {
    writeFileSync(join(testDir, "go.mod"), "module example.com/test");
    const result = detectProjectType(testDir);
    expect(result.type).toBe("go");
    expect(result.language).toBe("Go");
  });

  it("detects Ruby project", () => {
    writeFileSync(join(testDir, "Gemfile"), 'source "https://rubygems.org"');
    const result = detectProjectType(testDir);
    expect(result.type).toBe("ruby");
    expect(result.language).toBe("Ruby");
  });

  it("returns unknown for empty directory", () => {
    const result = detectProjectType(testDir);
    expect(result.type).toBe("unknown");
    expect(result.language).toBe("Unknown");
  });
});
