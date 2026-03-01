import { describe, expect, it } from "vitest";
import { drawBox } from "../../src/ui/box.js";

describe("drawBox", () => {
  it("renders content inside a box", () => {
    const result = drawBox({ title: "Test", content: "Hello" });
    expect(result).toContain("Hello");
    expect(result).toContain("Test");
  });

  it("includes footer when provided", () => {
    const result = drawBox({
      title: "Title",
      content: "Body",
      footer: "Footer text",
    });
    expect(result).toContain("Footer text");
  });

  it("works without footer", () => {
    const result = drawBox({ title: "T", content: "C" });
    expect(result).toContain("C");
  });

  it("accepts borderColor option", () => {
    const result = drawBox({
      title: "T",
      content: "C",
      borderColor: "red",
    });
    expect(typeof result).toBe("string");
  });
});
