import { createMitosisTarget, TargetRegistry, generateWithMitosis } from "@designos/compiler-core";
import type { GenerationContext, GenerationResult } from "@designos/compiler-core";

export function generateAngular(context: GenerationContext): GenerationResult {
  return generateWithMitosis({ ...context, target: "angular" });
}
export const angularTarget = createMitosisTarget("angular");
export function createAngularCompiler(): TargetRegistry {
  const registry = new TargetRegistry();
  registry.register(angularTarget);
  return registry;
}
export { compileComponent } from "@designos/compiler-core";
export type { ComponentIR } from "@designos/compiler-core";
