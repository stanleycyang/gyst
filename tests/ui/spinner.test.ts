import { describe, expect, it, vi } from "vitest";

vi.mock("ora", () => {
  return {
    default: (opts: { text: string }) => {
      const spinner = {
        text: opts.text,
        start: vi.fn().mockReturnThis(),
        stop: vi.fn().mockReturnThis(),
      };
      return spinner;
    },
  };
});

const { showSpinner } = await import("../../src/ui/spinner.js");

describe("showSpinner", () => {
  it("returns stop and updateText functions", () => {
    const spinner = showSpinner("Loading...");
    expect(typeof spinner.stop).toBe("function");
    expect(typeof spinner.updateText).toBe("function");
  });

  it("stop() does not throw", () => {
    const spinner = showSpinner("Loading...");
    expect(() => spinner.stop()).not.toThrow();
  });

  it("updateText() does not throw", () => {
    const spinner = showSpinner("Loading...");
    expect(() => spinner.updateText("New text")).not.toThrow();
  });
});
