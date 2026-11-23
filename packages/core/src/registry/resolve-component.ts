import { ComponentRegistry } from "./component-registry";
import { ComponentManifest } from "../types/component";

export function resolveComponent(
  registry: ComponentRegistry,
  type: string
): ComponentManifest {

  const manifest =
    registry.get(type);

  if (!manifest) {

    throw new Error(
      `Unknown component '${type}'`
    );
  }

  return manifest;
}