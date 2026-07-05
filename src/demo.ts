import { createPersona, compilePrompt, file, inspectPrompt } from "./index.js";

type ZeroPersona = {
  "身份": string;
  "背景": string;
  "人格": string;
  "初始信息": string;
};

const zero = createPersona<ZeroPersona>({
  "身份": "./demo/zero/identity.md",
  "背景": "./demo/zero/background.md",
  "人格": "./demo/zero/persona.md",
  "初始信息": "./demo/zero/init.md",
});

const compiled = await compilePrompt({
  persona: zero,

  inherit: ["身份", "背景", "人格", "初始信息"],

  system: {
    "世界观": file("./demo/world/base.md"),
    "剧情规则": file("./demo/world/rules.md"),
  },

  input: [
    "根据当前剧情生成下一段 ADV 剧情。",
    file("./demo/story/chapter-01.md"),

    {
      "好感": 70,
      "紧张度": 45,
      "当前场景": "废弃实验室",
      "上一次选择": "触碰开关",
    },
  ],
});

console.log("=".repeat(60));
console.log("SYSTEM");
console.log("=".repeat(60));
console.log(compiled.system);
console.log();

console.log("=".repeat(60));
console.log("PROMPT");
console.log("=".repeat(60));
console.log(compiled.prompt);
console.log();

console.log("=".repeat(60));
console.log("INSPECT");
console.log("=".repeat(60));
inspectPrompt(compiled);
console.log();

console.log("=".repeat(60));
console.log("META");
console.log("=".repeat(60));
console.log(JSON.stringify(compiled.meta, null, 2));
