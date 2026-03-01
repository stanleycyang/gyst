import { describe, expect, it } from "vitest";
import { standupSystemPrompt } from "../../src/prompts/standup.js";

describe("standupSystemPrompt", () => {
  it("returns a standup generation prompt", () => {
    const prompt = standupSystemPrompt();
    expect(prompt).toContain("standup");
    expect(prompt).toContain("done");
    expect(prompt).toContain("next");
    expect(prompt).toContain("blockers");
  });

  it("instructs JSON output format", () => {
    const prompt = standupSystemPrompt();
    expect(prompt).toContain("JSON");
  });

  it("instructs to group related commits", () => {
    const prompt = standupSystemPrompt();
    expect(prompt).toContain("Group related commits");
  });
});
