import { createMitosisTarget, TargetRegistry, generateWithMitosis } from "@designos/compiler-core";
import type { GenerationContext, GenerationResult } from "@designos/compiler-core";

export function generateWeb(context: GenerationContext): GenerationResult {
  return generateWithMitosis({ ...context, target: "html" });
}
export const webTarget = createMitosisTarget("html");
export function createWebCompiler(): TargetRegistry {
  const registry = new TargetRegistry();
  registry.register(webTarget);
  return registry;
}
export { compileComponent } from "@designos/compiler-core";
export type { ComponentIR } from "@designos/compiler-core";
