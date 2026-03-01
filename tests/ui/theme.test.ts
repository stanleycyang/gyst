import { describe, expect, it } from "vitest";
import { theme } from "../../src/ui/theme.js";

describe("theme", () => {
  it("exports all expected color functions", () => {
    expect(typeof theme.primary).toBe("function");
    expect(typeof theme.success).toBe("function");
    expect(typeof theme.warning).toBe("function");
    expect(typeof theme.error).toBe("function");
    expect(typeof theme.dim).toBe("function");
    expect(typeof theme.bold).toBe("function");
    expect(typeof theme.brand).toBe("function");
    expect(typeof theme.code).toBe("function");
    expect(typeof theme.heading).toBe("function");
  });

  it("heading function returns a string", () => {
    const result = theme.heading("test heading");
    expect(typeof result).toBe("string");
    expect(result).toContain("test heading");
  });

  it("all theme functions return strings", () => {
    for (const [key, fn] of Object.entries(theme)) {
      const result = fn("test");
      expect(typeof result).toBe("string");
    }
  });
});
