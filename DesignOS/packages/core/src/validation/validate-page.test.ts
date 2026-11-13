import { describe, expect, it } from "vitest";
import { validatePage } from "./validate-page";

describe("validatePage", () => {
  it("rejects duplicate node ids across children and named slots", () => {
    const result = validatePage({
      version: "1.0.0",
      meta: {},
      root: {
        id: "root",
        type: "Page",
        props: {},
        children: [{ id: "shared", type: "Text", props: {}, children: [] }],
        slots: {
          footer: [{ id: "shared", type: "Text", props: {}, children: [] }],
        },
      },
    });

    expect(result.valid).toBe(false);
    expect(result.issues).toContainEqual({
      path: "root.slots.footer[0]",
      message: "Duplicate node id 'shared'; first used at root.children[0]",
    });
  });
});
