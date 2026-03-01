import { describe, expect, it } from "vitest";
import type { ProjectContext } from "../../src/core/types.js";
import { wtfSystemPrompt } from "../../src/prompts/wtf.js";

describe("wtfSystemPrompt", () => {
  it("returns prompt without context", () => {
    const prompt = wtfSystemPrompt();
    expect(prompt).toContain("What happened");
    expect(prompt).toContain("Fix");
    expect(prompt).toContain("Prevention");
    expect(prompt).not.toContain("PROJECT CONTEXT");
  });

  it("includes project context when provided", () => {
    const ctx: ProjectContext = {
      name: "my-app",
      type: "react",
      language: "TypeScript",
      framework: "React",
      packageManager: "yarn",
      hasTests: false,
      hasCi: false,
      dependencies: [],
      devDependencies: [],
      scripts: {},
      fileTree: "",
    };
    const prompt = wtfSystemPrompt(ctx);
    expect(prompt).toContain("PROJECT CONTEXT");
    expect(prompt).toContain("React");
    expect(prompt).toContain("yarn");
  });
});
