import { createMitosisTarget, TargetRegistry, generateWithMitosis } from "@designos/compiler-core";
import type { GenerationContext, GenerationResult } from "@designos/compiler-core";

export function generateReact(context: GenerationContext): GenerationResult {
  return generateWithMitosis({ ...context, target: "react" });
}
export const reactTarget = createMitosisTarget("react");
export function createReactCompiler(): TargetRegistry {
  const registry = new TargetRegistry();
  registry.register(reactTarget);
  return registry;
}
export { compileComponent } from "@designos/compiler-core";
export type { ComponentIR } from "@designos/compiler-core";
