import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { FileRef, PromptSource } from "./types.js";

export function isFileRef(value: unknown): value is FileRef {
  return (
    typeof value === "object" &&
    value !== null &&
    "kind" in value &&
    (value as FileRef).kind === "file" &&
    typeof (value as FileRef).path === "string"
  );
}

export function resolvePath(filePath: string, cwd: string): string {
  return resolve(cwd, filePath);
}

export async function readFileContent(filePath: string): Promise<string> {
  return readFile(filePath, "utf-8");
}

export async function resolveSource(
  source: PromptSource,
  cwd: string,
): Promise<{ content: string; filePath: string | null }> {
  if (isFileRef(source)) {
    const resolved = resolvePath(source.path, cwd);
    const content = await readFileContent(resolved);
    return { content, filePath: resolved };
  }
  return { content: source, filePath: null };
}
