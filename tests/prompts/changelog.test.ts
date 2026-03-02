import { describe, expect, it } from "vitest";
import { changelogSystemPrompt } from "../../src/prompts/changelog.js";

describe("changelogSystemPrompt", () => {
  it("includes Keep a Changelog sections", () => {
    const prompt = changelogSystemPrompt();
    expect(prompt).toContain("Added");
    expect(prompt).toContain("Changed");
    expect(prompt).toContain("Fixed");
    expect(prompt).toContain("Removed");
    expect(prompt).toContain("Security");
  });

  it("includes version in header when provided", () => {
    const prompt = changelogSystemPrompt("1.0.0");
    expect(prompt).toContain("[1.0.0]");
  });

  it("uses Unreleased when no version provided", () => {
    const prompt = changelogSystemPrompt();
    expect(prompt).toContain("[Unreleased]");
  });

  it("includes today's date", () => {
    const today = new Date().toISOString().split("T")[0];
    const prompt = changelogSystemPrompt("1.0.0");
    expect(prompt).toContain(today);
  });

  it("instructs imperative mood", () => {
    const prompt = changelogSystemPrompt();
    expect(prompt).toContain("imperative");
  });
});
