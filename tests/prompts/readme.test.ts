import { describe, expect, it } from "vitest";
import { readmeSystemPrompt } from "../../src/prompts/readme.js";

describe("readmeSystemPrompt", () => {
  it("returns a README generation prompt", () => {
    const prompt = readmeSystemPrompt();
    expect(prompt).toContain("README");
    expect(prompt).toContain("Quick Start");
    expect(prompt).toContain("Features");
  });

  it("instructs to detect package manager", () => {
    const prompt = readmeSystemPrompt();
    expect(prompt).toContain("package manager");
  });

  it("instructs raw markdown output", () => {
    const prompt = readmeSystemPrompt();
    expect(prompt).toContain("raw Markdown");
  });
});
