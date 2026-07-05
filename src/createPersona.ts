import type { Persona } from "./types.js";

export function createPersona<T extends Record<string, string>>(
  modules: T,
): Persona<T> {
  return {
    kind: "persona",
    modules,
  };
}
