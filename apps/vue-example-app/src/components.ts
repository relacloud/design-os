import type { VueComponentMap } from "@designos/renderer-vue";
import generatedComponents from "./generated/openpage/vue/components";

/** Framework-specific component map emitted from the neutral DesignOS project at build/dev time. */
export const vueComponents = generatedComponents as VueComponentMap;
