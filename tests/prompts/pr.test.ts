import { describe, expect, it } from "vitest";
import { prSystemPrompt } from "../../src/prompts/pr.js";

describe("prSystemPrompt", () => {
  it("includes PR format instructions", () => {
    const prompt = prSystemPrompt();
    expect(prompt).toContain('"title"');
    expect(prompt).toContain('"body"');
  });

  it("includes summary section", () => {
    const prompt = prSystemPrompt();
    expect(prompt).toContain("Summary");
  });

  it("includes testing section", () => {
    const prompt = prSystemPrompt();
    expect(prompt).toContain("Testing");
  });

  it("includes title length constraint", () => {
    const prompt = prSystemPrompt();
    expect(prompt).toContain("70");
  });
});
