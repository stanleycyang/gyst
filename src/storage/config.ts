import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import type { GystConfig } from "../core/types.js";

const CONFIG_DIR = join(homedir(), ".gyst");
const CONFIG_FILE = join(CONFIG_DIR, "config.json");

export function getConfig(): GystConfig {
  ensureConfigDir();
  if (existsSync(CONFIG_FILE)) {
    try {
      return JSON.parse(readFileSync(CONFIG_FILE, "utf-8"));
    } catch {
      return {};
    }
  }
  return {};
}

export function saveConfig(config: GystConfig): void {
  ensureConfigDir();
  writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

export function updateConfig(updates: Partial<GystConfig>): void {
  const current = getConfig();
  saveConfig({ ...current, ...updates });
}

export function setApiKey(provider: string, key: string): void {
  const config = getConfig();
  if (!config.keys) config.keys = {};
  config.keys[provider as keyof typeof config.keys] = key;
  saveConfig(config);
}

export function hasAnyApiKey(): boolean {
  const config = getConfig();
  if (!config.keys) return false;
  return Object.values(config.keys).some(Boolean);
}

function ensureConfigDir(): void {
  mkdirSync(CONFIG_DIR, { recursive: true });
}
