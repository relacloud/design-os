import { ComponentRegistry, type ComponentManifest } from "@designos/core";
import generatedManifests from "../dist/designos/react/manifests.json";

const registry = new ComponentRegistry();
for (const manifest of Object.values(generatedManifests as Record<string, ComponentManifest>)) {
  registry.register(manifest);
}

export default registry;
