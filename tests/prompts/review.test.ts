import { describe, expect, it } from "vitest";
import type { ProjectContext } from "../../src/core/types.js";
import { reviewSystemPrompt } from "../../src/prompts/review.js";

describe("reviewSystemPrompt", () => {
  it("returns a prompt without project context", () => {
    const prompt = reviewSystemPrompt();
    expect(prompt).toContain("senior staff engineer");
    expect(prompt).toContain("currentCode");
    expect(prompt).toContain("suggestedCode");
    expect(prompt).not.toContain("PROJECT CONTEXT");
  });

  it("includes project context when provided", () => {
    const ctx: ProjectContext = {
      name: "test-project",
      type: "nextjs",
      language: "TypeScript",
      framework: "Next.js",
      packageManager: "pnpm",
      hasTests: true,
      hasCi: true,
      dependencies: ["react", "next"],
      devDependencies: ["typescript"],
      scripts: {},
      fileTree: "",
    };
    const prompt = reviewSystemPrompt(ctx);
    expect(prompt).toContain("PROJECT CONTEXT");
    expect(prompt).toContain("Next.js");
    expect(prompt).toContain("TypeScript");
    expect(prompt).toContain("react, next");
  });

  it("includes all severity levels", () => {
    const prompt = reviewSystemPrompt();
    expect(prompt).toContain("critical");
    expect(prompt).toContain("warning");
    expect(prompt).toContain("suggestion");
    expect(prompt).toContain("nitpick");
  });

  it("includes JSON schema", () => {
    const prompt = reviewSystemPrompt();
    expect(prompt).toContain('"summary"');
    expect(prompt).toContain('"findings"');
    expect(prompt).toContain('"severity"');
  });
});
