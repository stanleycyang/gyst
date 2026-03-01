import { describe, expect, it } from "vitest";
import { explainSystemPrompt } from "../../src/prompts/explain.js";

describe("explainSystemPrompt", () => {
  it("returns a code explanation prompt", () => {
    const prompt = explainSystemPrompt();
    expect(prompt).toContain("Purpose");
    expect(prompt).toContain("How it works");
    expect(prompt).toContain("Key decisions");
    expect(prompt).toContain("Dependencies");
    expect(prompt).toContain("Gotchas");
  });

  it("uses Markdown formatting", () => {
    const prompt = explainSystemPrompt();
    expect(prompt).toContain("Markdown");
  });
});
