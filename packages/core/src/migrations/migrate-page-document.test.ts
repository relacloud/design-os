import { describe, expect, it } from "vitest";
import { ComponentRegistry } from "../registry/component-registry";
import type { PageDocument } from "../types/page";
import { PageMigrationError, migratePageDocument } from "./migrate-page-document";

function registry() {
  const result = new ComponentRegistry();
  result.register({ type: "Page", displayName: "Page", fields: [], capabilities: { canHaveChildren: true } });
  result.register({ type: "Text", displayName: "Text", fields: [] });
  result.register({ type: "Panel", displayName: "Panel", fields: [], slots: [{ name: "content", label: "Content" }] });
  return result;
}

const legacyPage: PageDocument = {
  version: "1.0.0",
  meta: { title: "Legacy" },
  root: {
    id: "root", type: "Page", props: {}, children: [{
      id: "panel", type: "Panel", props: {}, children: [{ id: "text", type: "Text", props: { value: "preserve" }, children: [] }],
    }],
  },
};

describe("migratePageDocument", () => {
  it("runs the ordered 1.0.0 → 1.1.0 migration and validates its result", () => {
    const migrated = migratePageDocument(legacyPage, registry());
    expect(migrated.version).toBe("1.1.0");
    const panel = migrated.root.children[0];
    expect(panel.children).toEqual([]);
    expect(panel.slots?.content?.[0]).toMatchObject({ id: "text", props: { value: "preserve" } });
  });

  it("keeps current documents valid without mutating their content", () => {
    const current: PageDocument = {
      version: "1.1.0", meta: { title: "Current" },
      root: { id: "root", type: "Page", props: {}, children: [{ id: "panel", type: "Panel", props: {}, children: [], slots: { content: [] } }] },
    };
    expect(migratePageDocument(current, registry())).toEqual(current);
  });

  it("rejects malformed and unsupported future documents with structured errors", () => {
    expect(() => migratePageDocument({ version: "1.0.0", meta: {}, root: null }, registry())).toThrow(PageMigrationError);
    expect(() => migratePageDocument({ ...legacyPage, version: "9.0.0" }, registry())).toThrow(/newer than this DesignOS version/);
    expect(() => migratePageDocument({ ...legacyPage, version: "0.9.0" }, registry())).toThrow(/unsupported by this DesignOS version/);
  });
});
