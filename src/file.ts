import type { FileRef } from "./types.js";

export function file(path: string): FileRef {
  return {
    kind: "file",
    path,
  };
}
