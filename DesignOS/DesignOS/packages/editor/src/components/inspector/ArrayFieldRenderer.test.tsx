// @vitest-environment jsdom
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ArrayFieldDefinition } from "@designos/core";
import { ArrayFieldRenderer } from "./ArrayFieldRenderer";

const cardsField: ArrayFieldDefinition = {
  name: "cards",
  label: "Cards",
  type: "array",
  item: {
    name: "card",
    label: "Card",
    type: "object",
    fields: [
      { name: "title", label: "Title", type: "text", defaultValue: "Untitled", required: true },
      {
        name: "tags",
        label: "Tags",
        type: "array",
        item: { name: "tag", label: "Tag", type: "text" },
        defaultValue: [],
        defaultItem: "New tag",
      },
    ],
  },
  defaultValue: [],
  defaultItem: { title: "Draft card", tags: ["Starter"] },
};

function StatefulArray({ onChange }: { onChange(value: unknown[]): void }) {
  const [value, setValue] = useState<unknown[]>([]);
  return <ArrayFieldRenderer field={cardsField} value={value} onChange={(next) => { onChange(next); setValue(next); }} />;
}

describe("ArrayFieldRenderer", () => {
  afterEach(cleanup);

  it("adds a schema-derived editable object and emits nested edits", () => {
    const onChange = vi.fn();
    render(<StatefulArray onChange={onChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Add Card" }));
    expect(onChange).toHaveBeenLastCalledWith([{ title: "Draft card", tags: ["Starter"] }]);
    fireEvent.click(screen.getByRole("button", { name: "Add Tag" }));
    expect(onChange).toHaveBeenLastCalledWith([{ title: "Draft card", tags: ["Starter", "New tag"] }]);
    fireEvent.change(screen.getByDisplayValue("Draft card"), { target: { value: "Updated card" } });
    expect(onChange).toHaveBeenLastCalledWith([{ title: "Updated card", tags: ["Starter", "New tag"] }]);
  });

  it("removes an item without changing its siblings", () => {
    const onChange = vi.fn();
    const value = [{ title: "First", tags: ["A"] }, { title: "Second", tags: ["B"] }];
    render(<ArrayFieldRenderer field={cardsField} value={value} onChange={onChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Remove Card 1" }));
    expect(onChange).toHaveBeenCalledWith([{ title: "Second", tags: ["B"] }]);
    expect(value).toHaveLength(2);
  });

  it("honors minimum and maximum item counts", () => {
    const field: ArrayFieldDefinition = { ...cardsField, minItems: 1, maxItems: 1 };
    render(<ArrayFieldRenderer field={field} value={[{ title: "Existing", tags: [] }]} onChange={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Add Card" }).hasAttribute("disabled")).toBe(true);
    expect(screen.getByRole("button", { name: "Remove Card 1" }).hasAttribute("disabled")).toBe(true);
  });
});
