import { createId } from "../utils/create-id";
import { ComponentManifest } from "../types/component";
import { PageNode } from "../types/node";
import { buildDefaultProps } from "./build-default-props";

export function createNodeFromManifest(
  manifest: ComponentManifest
): PageNode {

  return {
    id: createId(
      manifest.type
    ),

    type: manifest.type,

    props: buildDefaultProps(
      manifest
    ),

    meta: {
      label:
        manifest.displayName
    },

    children: []
  };
}