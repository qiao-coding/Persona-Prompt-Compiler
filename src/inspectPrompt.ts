import type { CompiledPrompt } from "./types.js";

export function inspectPrompt(compiled: CompiledPrompt): void {
  const { meta } = compiled;

  const lines: string[] = [];

  if (meta.persona.length > 0) {
    lines.push("Persona:");
    for (const p of meta.persona) {
      lines.push(`  - ${p}`);
    }
    lines.push("");
  }

  if (meta.system.length > 0) {
    lines.push("System:");
    for (const s of meta.system) {
      lines.push(`  - ${s}`);
    }
    lines.push("");
  }

  lines.push("Input:");
  for (const i of meta.input) {
    lines.push(`  - ${i}`);
  }
  lines.push("");

  if (meta.files.length > 0) {
    lines.push("Files:");
    for (const f of meta.files) {
      lines.push(`  - ${f}`);
    }
    lines.push("");
  }

  console.log(lines.join("\n"));
}
