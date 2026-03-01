import { describe, expect, it } from "vitest";
import { roastSystemPrompt } from "../../src/prompts/roast.js";

describe("roastSystemPrompt", () => {
  it("defaults to medium severity", () => {
    const prompt = roastSystemPrompt();
    expect(prompt).toContain("comedy roast meets code review");
  });

  it("gentle mode is constructive", () => {
    const prompt = roastSystemPrompt("gentle");
    expect(prompt).toContain("constructive");
    expect(prompt).toContain("light humor");
  });

  it("brutal mode is savage", () => {
    const prompt = roastSystemPrompt("brutal");
    expect(prompt).toContain("Gordon Ramsay");
    expect(prompt).toContain("No mercy");
  });

  it("includes scoring instructions", () => {
    const prompt = roastSystemPrompt("medium");
    expect(prompt).toContain("score (1-10)");
    expect(prompt).toContain("Final Verdict");
  });

  it("instructs to roast code not person", () => {
    const prompt = roastSystemPrompt();
    expect(prompt).toContain("roast the CODE");
  });
});
