import { PageNode } from "../types/node";
import { createId } from "../utils/create-id";

export interface CreateNodeOptions {
  type: string;

  props?: Record<
    string,
    unknown
  >;
}

export function createNode(
  options: CreateNodeOptions
): PageNode {

  return {
    id: createId(),

    type: options.type,

    props: options.props ?? {},

    meta: {},

    children: []
  };
}