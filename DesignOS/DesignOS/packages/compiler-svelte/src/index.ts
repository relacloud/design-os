import { createMitosisTarget, TargetRegistry, generateWithMitosis } from "@designos/compiler-core";
import type { GenerationContext, GenerationResult } from "@designos/compiler-core";

export function generateSvelte(context: GenerationContext): GenerationResult {
  return generateWithMitosis({ ...context, target: "svelte" });
}
export const svelteTarget = createMitosisTarget("svelte");
export function createSvelteCompiler(): TargetRegistry {
  const registry = new TargetRegistry();
  registry.register(svelteTarget);
  return registry;
}
export { compileComponent } from "@designos/compiler-core";
export type { ComponentIR } from "@designos/compiler-core";
