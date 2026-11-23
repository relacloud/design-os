import { ComponentRegistry, type ComponentManifest } from "@designos/core";
import generatedManifests from "../dist/designos/react/manifests.json";

const registry = new ComponentRegistry();
const manifests = generatedManifests as Record<string, ComponentManifest>;
for (const manifest of Object.values(manifests)) registry.register(manifest);
export default registry;
