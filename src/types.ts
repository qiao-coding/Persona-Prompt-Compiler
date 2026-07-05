export type FileRef = {
  kind: "file";
  path: string;
};

export type PromptSource = string | FileRef;

export type InputItem = string | FileRef | Record<string, unknown>;

export type Persona<T extends Record<string, string>> = {
  kind: "persona";
  modules: T;
};

export type PersonaKey<P> = P extends Persona<infer T>
  ? Extract<keyof T, string>
  : never;

export type CompilePromptOptions<P extends Persona<any>> = {
  persona?: P;
  inherit?: readonly PersonaKey<P>[];

  system?: Record<string, PromptSource>;

  input?: InputItem | InputItem[];

  cwd?: string;
};

export type CompiledPrompt = {
  system: string;
  prompt: string;

  meta: {
    persona: string[];
    system: string[];
    input: string[];
    files: string[];
  };
};
