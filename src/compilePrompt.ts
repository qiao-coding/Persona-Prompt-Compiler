import type {
  CompilePromptOptions,
  CompiledPrompt,
  InputItem,
  Persona,
  PromptSource,
} from "./types.js";
import { isFileRef, readFileContent, resolvePath, resolveSource } from "./utils.js";

export async function compilePrompt<P extends Persona<any>>(
  options: CompilePromptOptions<P>,
): Promise<CompiledPrompt> {
  const cwd = options.cwd ?? process.cwd();

  const meta = {
    persona: [] as string[],
    system: [] as string[],
    input: [] as string[],
    files: [] as string[],
  };

  // --- Build system string ---
  const systemParts: string[] = [];

  // Persona section
  if (options.persona) {
    const personaKeys = resolveInheritKeys(options);
    if (personaKeys.length > 0) {
      systemParts.push("# Persona");
      systemParts.push("");

      for (const key of personaKeys) {
        const modulePath = options.persona.modules[key];
        // Persona modules are always file paths — read them directly
        const resolved = resolvePath(modulePath, cwd);
        const content = await readFileContent(resolved);

        systemParts.push(`## ${key}`);
        systemParts.push(content);
        systemParts.push("");

        meta.persona.push(key);
        meta.files.push(resolved);
      }
    }
  }

  // System section
  if (options.system) {
    systemParts.push("# System");
    systemParts.push("");

    for (const [key, source] of Object.entries(options.system)) {
      const { content, filePath } = await resolveSource(source, cwd);

      systemParts.push(`## ${key}`);
      systemParts.push(content);
      systemParts.push("");

      meta.system.push(key);
      if (filePath) meta.files.push(filePath);
    }
  }

  const systemStr = systemParts.join("\n").replace(/\n{3,}$/g, "\n").trimEnd() || "";

  // --- Build prompt string ---
  const promptParts: string[] = ["# Input", ""];

  const inputs = normalizeInput(options.input);

  for (const item of inputs) {
    if (typeof item === "string") {
      promptParts.push(item);
      promptParts.push("");
      meta.input.push(`inline: ${truncate(item, 60)}`);
    } else if (isFileRef(item)) {
      const { content, filePath } = await resolveSource(item, cwd);
      promptParts.push(`## File: ${item.path}`);
      promptParts.push("");
      promptParts.push(content);
      promptParts.push("");
      meta.input.push(`file: ${item.path}`);
      if (filePath) meta.files.push(filePath);
    } else {
      // Record<string, unknown>
      promptParts.push("## Data");
      promptParts.push("");
      promptParts.push("```json");
      promptParts.push(JSON.stringify(item, null, 2));
      promptParts.push("```");
      promptParts.push("");
      meta.input.push(`data: ${Object.keys(item).join(", ")}`);
    }
  }

  const promptStr = promptParts.join("\n").replace(/\n{3,}$/g, "\n").trimEnd() || "";

  return {
    system: systemStr,
    prompt: promptStr,
    meta,
  };
}

function resolveInheritKeys<P extends Persona<any>>(
  options: CompilePromptOptions<P>,
): string[] {
  if (!options.persona) return [];

  const allKeys = Object.keys(options.persona.modules);

  // inherit omitted → all keys
  if (options.inherit === undefined) {
    return allKeys;
  }

  // inherit: [] → none; inherit: ["身份"] → only specified
  return options.inherit.filter((k) => allKeys.includes(k as string)) as string[];
}

function normalizeInput(input: CompilePromptOptions<any>["input"]): InputItem[] {
  if (input === undefined) return [];
  return Array.isArray(input) ? input : [input];
}

function truncate(text: string, maxLen: number): string {
  const normalized = text.replace(/\n/g, " ");
  return normalized.length <= maxLen
    ? normalized
    : normalized.slice(0, maxLen - 3) + "...";
}
