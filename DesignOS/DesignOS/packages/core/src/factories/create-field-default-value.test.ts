import { describe, expect, it } from "vitest";
import { buildDefaultProps } from "./build-default-props";
import { createArrayItemDefaultValue } from "./create-field-default-value";
import { FieldDefinitionSchema } from "../schemas/field.schema";
import { validateFieldValue } from "../validation/validate-field-value";

const cardField = {
  name: "cards",
  label: "Cards",
  type: "array" as const,
  item: {
    name: "card",
    label: "Card",
    type: "object" as const,
    fields: [
      { name: "title", label: "Title", type: "text" as const, defaultValue: "Untitled", required: true },
      {
        name: "tags",
        label: "Tags",
        type: "array" as const,
        item: { name: "tag", label: "Tag", type: "text" as const, defaultValue: "New tag" },
      },
    ],
  },
  defaultValue: [{ title: "First", tags: ["One"] }],
  defaultItem: { title: "Untitled", tags: ["New tag"] },
};

describe("recursive field defaults and validation", () => {
  it("creates fresh deep defaults for each component instance", () => {
    const manifest = { type: "cards", displayName: "Cards", fields: [cardField] };
    const first = buildDefaultProps(manifest);
    const second = buildDefaultProps(manifest);

    expect(first.cards).toEqual([{ title: "First", tags: ["One"] }]);
    expect(first.cards).not.toBe(second.cards);
    (first.cards as Array<{ tags: string[] }>)[0].tags.push("Changed");
    expect(second.cards).toEqual([{ title: "First", tags: ["One"] }]);
  });

  it("creates a nested item from defaultItem without sharing references", () => {
    const one = createArrayItemDefaultValue(cardField);
    const two = createArrayItemDefaultValue(cardField);
    expect(one).toEqual({ title: "Untitled", tags: ["New tag"] });
    expect(one).not.toBe(two);
    (one as { tags: string[] }).tags.push("Changed");
    expect(two).toEqual({ title: "Untitled", tags: ["New tag"] });
  });

  it("validates nested values and reports the failing item path", () => {
    const errors = validateFieldValue(cardField, [{ title: "", tags: [7] }]);
    expect(errors).toContain("cards[0].title: Required");
    expect(errors).toContain("cards[0].tags[0]: Must be a string");
  });

  it("enforces collection constraints and accepts serialized item defaults", () => {
    const constrained = { ...cardField, minItems: 1, maxItems: 2 };
    expect(validateFieldValue(constrained, [])).toContain("cards: Must contain at least 1 item(s)");
    expect(validateFieldValue(constrained, [{ title: "A", tags: [] }, { title: "B", tags: [] }, { title: "C", tags: [] }]))
      .toContain("cards: Must contain at most 2 item(s)");
    expect(FieldDefinitionSchema.safeParse(constrained).success).toBe(true);
  });
});
