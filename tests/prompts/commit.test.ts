import { describe, expect, it } from "vitest";
import { commitSystemPrompt } from "../../src/prompts/commit.js";

describe("commitSystemPrompt", () => {
  it("includes conventional commit types", () => {
    const prompt = commitSystemPrompt();
    expect(prompt).toContain("feat");
    expect(prompt).toContain("fix");
    expect(prompt).toContain("refactor");
    expect(prompt).toContain("docs");
    expect(prompt).toContain("test");
    expect(prompt).toContain("chore");
  });

  it("includes JSON format instructions", () => {
    const prompt = commitSystemPrompt();
    expect(prompt).toContain('"subject"');
    expect(prompt).toContain('"body"');
  });

  it("includes subject line length constraint", () => {
    const prompt = commitSystemPrompt();
    expect(prompt).toContain("72");
  });

  it("requires imperative mood", () => {
    const prompt = commitSystemPrompt();
    expect(prompt).toContain("imperative");
  });
});
