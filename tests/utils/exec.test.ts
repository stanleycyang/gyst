import { describe, expect, it } from "vitest";
import { exec } from "../../src/utils/exec.js";

describe("exec", () => {
  it("executes a simple command and returns output", async () => {
    const result = await exec("echo hello");
    expect(result.trim()).toBe("hello");
  });

  it("returns multiline output", async () => {
    const result = await exec('printf "line1\\nline2"');
    expect(result).toContain("line1");
    expect(result).toContain("line2");
  });

  it("throws on non-zero exit code", async () => {
    await expect(exec("exit 1")).rejects.toThrow();
  });

  it("throws on unknown command", async () => {
    await expect(exec("definitely_not_a_real_command_xyz")).rejects.toThrow();
  });

  it("accepts cwd option", async () => {
    const result = await exec("pwd", { cwd: "/tmp" });
    expect(result.trim()).toMatch(/\/tmp|\/private\/tmp/);
  });
});
