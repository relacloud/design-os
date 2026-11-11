import type { VueComponentMap } from "@designos/renderer-vue";
import generatedComponents from "../dist/designos/vue/components";

/** Framework-specific component map emitted from the neutral DesignOS project at build/dev time. */
export const vueComponents = generatedComponents as VueComponentMap;
