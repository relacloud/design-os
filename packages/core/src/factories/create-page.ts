import { PAGE_SCHEMA_VERSION } from "../constants/versions";
import { PageDocument } from "../types/page";

export function createPage(
  title = "Untitled Page"
): PageDocument {
  return {
    version:
      PAGE_SCHEMA_VERSION,

    meta: {
      title
    },

    root: {
      id: "root",

      type: "Page",

      props: {},

      meta: {},

      children: []
    }
  };
}