import { type ExecSyncOptions, execSync } from "node:child_process";

interface ExecOptions {
  cwd?: string;
  inheritStdio?: boolean;
}

/**
 * Execute a shell command and return stdout.
 * Throws on non-zero exit code.
 */
export async function exec(
  command: string,
  options: ExecOptions = {},
): Promise<string> {
  const execOpts: ExecSyncOptions = {
    cwd: options.cwd || process.cwd(),
    encoding: "utf-8",
    stdio: options.inheritStdio ? "inherit" : "pipe",
    maxBuffer: 10 * 1024 * 1024, // 10MB
  };

  const result = execSync(command, execOpts);
  return (result || "").toString();
}
