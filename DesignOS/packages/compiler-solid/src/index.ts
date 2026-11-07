import { createMitosisTarget, TargetRegistry, generateWithMitosis } from "@designos/compiler-core";
import type { GenerationContext, GenerationResult } from "@designos/compiler-core";

export function generateSolid(context: GenerationContext): GenerationResult {
  return generateWithMitosis({ ...context, target: "solid" });
}
export const solidTarget = createMitosisTarget("solid");
export function createSolidCompiler(): TargetRegistry {
  const registry = new TargetRegistry();
  registry.register(solidTarget);
  return registry;
}
export { compileComponent } from "@designos/compiler-core";
export type { ComponentIR } from "@designos/compiler-core";
