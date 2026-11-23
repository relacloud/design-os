import { PageMeta } from "./metadata";
import { PageNode } from "./node";

export interface PageDocument {
  version: string;

  meta: PageMeta;

  root: PageNode;
}