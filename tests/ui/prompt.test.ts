import { describe, expect, it, vi, beforeEach } from "vitest";

let readlineAnswer = "1";
vi.mock("node:readline", () => ({
  createInterface: vi.fn(() => ({
    question: vi.fn((_prompt: string, cb: (answer: string) => void) =>
      cb(readlineAnswer),
    ),
    close: vi.fn(),
  })),
}));

const { askChoice, askInput, askConfirm } = await import(
  "../../src/ui/prompt.js"
);

describe("prompt utilities", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "log").mockImplementation(() => {});
    readlineAnswer = "1";
  });

  describe("askChoice", () => {
    it("returns the selected choice value", async () => {
      readlineAnswer = "2";
      const result = await askChoice("Pick one:", [
        { value: "a", label: "Option A" },
        { value: "b", label: "Option B" },
        { value: "c", label: "Option C" },
      ]);
      expect(result).toBe("b");
    });

    it("returns first choice for invalid input", async () => {
      readlineAnswer = "99";
      const result = await askChoice("Pick one:", [
        { value: "a", label: "Option A" },
        { value: "b", label: "Option B" },
      ]);
      expect(result).toBe("a");
    });

    it("returns first choice for empty input", async () => {
      readlineAnswer = "";
      const result = await askChoice("Pick one:", [
        { value: "first", label: "First" },
        { value: "second", label: "Second" },
      ]);
      expect(result).toBe("first");
    });

    it("displays descriptions when provided", async () => {
      readlineAnswer = "1";
      await askChoice("Pick:", [
        { value: "a", label: "A", description: "desc A" },
        { value: "b", label: "B", description: "desc B" },
      ]);
      const logs = vi.mocked(console.log).mock.calls.flat().join(" ");
      expect(logs).toContain("desc A");
    });
  });

  describe("askInput", () => {
    it("returns user input", async () => {
      readlineAnswer = "hello";
      const result = await askInput("Enter name");
      expect(result).toBe("hello");
    });

    it("returns default when input is empty", async () => {
      readlineAnswer = "";
      const result = await askInput("Enter name", { default: "world" });
      expect(result).toBe("world");
    });

    it("trims whitespace", async () => {
      readlineAnswer = "  trimmed  ";
      const result = await askInput("Enter value");
      expect(result).toBe("trimmed");
    });
  });

  describe("askConfirm", () => {
    it("returns true for Y", async () => {
      readlineAnswer = "Y";
      const result = await askConfirm("Continue?");
      expect(result).toBe(true);
    });

    it("returns true for yes", async () => {
      readlineAnswer = "yes";
      const result = await askConfirm("Continue?");
      expect(result).toBe(true);
    });

    it("returns false for n", async () => {
      readlineAnswer = "n";
      const result = await askConfirm("Continue?");
      expect(result).toBe(false);
    });

    it("returns default (true) for empty input", async () => {
      readlineAnswer = "";
      const result = await askConfirm("Continue?", true);
      expect(result).toBe(true);
    });

    it("returns default (false) for empty input when defaultYes=false", async () => {
      readlineAnswer = "";
      const result = await askConfirm("Continue?", false);
      expect(result).toBe(false);
    });
  });
});
