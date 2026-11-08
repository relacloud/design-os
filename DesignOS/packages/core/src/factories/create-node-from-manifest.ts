import type { ComponentManifest } from "../types/component";
import type { PageNode } from "../types/node";
import { cloneNode } from "../tree/clone-node";
import { createId } from "../utils/create-id";
import { buildDefaultProps } from "./build-default-props";

export function createNodeFromManifest(manifest: ComponentManifest): PageNode {
  const slots = manifest.slots?.length
    ? Object.fromEntries(
        manifest.slots.map((slot) => [slot.name, (slot.defaultChildren ?? []).map(cloneNode)]),
      )
    : undefined;

  return {
    id: createId(manifest.type),
    type: manifest.type,
    props: buildDefaultProps(manifest),
    meta: { label: manifest.displayName },
    children: [],
    ...(slots ? { slots } : {}),
  };
}
