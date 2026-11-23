import { useState } from "react";
import {
  ComponentRegistry,
  createNodeFromManifest,
  groupFields,
} from "@designos/core";
import { useSelectedNode } from "../../hooks/useSelectedNode";
import { useEditorStore } from "../../store/editor-store";
import { FieldGroup } from "./FieldGroup";
import { FieldRenderer } from "./FieldRenderer";

interface Props {
  registry: ComponentRegistry;
}

export function PropertyPanel({ registry }: Props) {
  const node = useSelectedNode();
  const [selectedSlotTypes, setSelectedSlotTypes] = useState<Record<string, string>>({});
  const updateNodeProps = useEditorStore((state) => state.updateNodeProps);
  const addNode = useEditorStore((state) => state.addNode);
  const removeNode = useEditorStore((state) => state.removeNode);
  const reorderNode = useEditorStore((state) => state.reorderNode);

  if (!node) {
    return <div style={{ padding: 16 }}>Select a component</div>;
  }

  const manifest = registry.get(node.type);
  if (!manifest) {
    return <div style={{ padding: 16 }}>Component not registered: {node.type}</div>;
  }

  const visibleFields = manifest.fields.filter((field) => field.visible !== false);
  const groupedFields = groupFields(visibleFields);

  return (
    <div style={{ padding: 16 }}>
      <h3 style={{ marginTop: 0, marginBottom: 16 }}>{manifest.displayName}</h3>

      {Object.entries(groupedFields).map(([group, fields]) => (
        <FieldGroup key={group} title={group}>
          {fields.map((field) => (
            <div key={field.name} style={{ marginBottom: 16, display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 14, fontWeight: 600 }}>{field.label}</label>
              <FieldRenderer
                field={field}
                value={node.props[field.name] as unknown}
                onChange={(newValue) => updateNodeProps(node.id, { [field.name]: newValue })}
              />
              {field.description && <small style={{ color: "#6b7280" }}>{field.description}</small>}
            </div>
          ))}
        </FieldGroup>
      ))}

      {(manifest.slots ?? []).length > 0 && (
        <section aria-label="Named content slots" style={{ marginTop: 20, borderTop: "1px solid #e5e7eb", paddingTop: 16 }}>
          <h4 style={{ margin: "0 0 12px" }}>Content regions</h4>
          {(manifest.slots ?? []).map((slot) => {
            const children = node.slots?.[slot.name] ?? [];
            const candidates = registry.getAll().filter((candidate) =>
              (!slot.allowedComponents || slot.allowedComponents.includes(candidate.type)) &&
              !slot.disallowedComponents?.includes(candidate.type),
            );
            const requestedType = selectedSlotTypes[slot.name];
            const selectedType = candidates.some((candidate) => candidate.type === requestedType)
              ? requestedType
              : candidates[0]?.type ?? "";
            const atCapacity = slot.maxChildren !== undefined && children.length >= slot.maxChildren;

            return (
              <div key={slot.name} style={{ marginBottom: 16, padding: 10, border: "1px solid #e5e7eb", borderRadius: 6 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 8 }}>
                  <strong>{slot.label}</strong>
                  <small aria-label={`${slot.label} child count`} style={{ color: "#6b7280" }}>
                    {children.length}{slot.minChildren !== undefined ? ` / min ${slot.minChildren}` : ""}
                    {slot.maxChildren !== undefined ? ` / max ${slot.maxChildren}` : ""}
                  </small>
                </div>

                {children.length === 0 && <small style={{ display: "block", color: "#6b7280", marginBottom: 8 }}>Empty region</small>}
                {children.map((child, index) => (
                  <div key={child.id} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                    <span style={{ flex: 1, fontSize: 13 }}>{child.meta?.label ?? child.type}</span>
                    <button
                      type="button"
                      aria-label={`Move ${slot.label} item ${index + 1} up`}
                      disabled={index === 0}
                      onClick={() => reorderNode(node.id, index, index - 1, slot.name)}
                    >↑</button>
                    <button
                      type="button"
                      aria-label={`Move ${slot.label} item ${index + 1} down`}
                      disabled={index === children.length - 1}
                      onClick={() => reorderNode(node.id, index, index + 1, slot.name)}
                    >↓</button>
                    <button type="button" aria-label={`Remove ${slot.label} item ${index + 1}`} disabled={slot.minChildren !== undefined && children.length <= slot.minChildren} onClick={() => removeNode(child.id)}>Remove</button>
                  </div>
                ))}

                <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                  <select
                    aria-label={`Component for ${slot.label}`}
                    value={selectedType}
                    disabled={candidates.length === 0}
                    onChange={(event) => setSelectedSlotTypes((current) => ({ ...current, [slot.name]: event.target.value }))}
                  >
                    {candidates.map((candidate) => <option key={candidate.type} value={candidate.type}>{candidate.displayName}</option>)}
                  </select>
                  <button
                    type="button"
                    aria-label={`Add to ${slot.label}`}
                    disabled={!selectedType || atCapacity}
                    onClick={() => addNode(node.id, createNodeFromManifest(registry.getOrThrow(selectedType)), slot.name)}
                  >Add</button>
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
