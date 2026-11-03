import {
  ComponentRegistry
} from "@designos/core";

import {
  FieldRenderer
} from "./FieldRenderer";

import {
  useSelectedNode
} from "../../hooks/useSelectedNode";

import {
  useEditorStore
} from "../../store/editor-store";

import {
  FieldGroup
} from "./FieldGroup";

import {
  groupFields
} from "@designos/core";


interface Props {
  registry: ComponentRegistry;
}

export function PropertyPanel({
  registry
}: Props) {

  const node =
    useSelectedNode();

  const updateNodeProps =
    useEditorStore(
      state =>
        state.updateNodeProps
    );

  if (!node) {
    return (
      <div
        style={{
          padding: 16
        }}
      >
        Select a component
      </div>
    );
  }

  const manifest =
    registry.get(node.type);

  if (!manifest) {
    return (
      <div
        style={{
          padding: 16
        }}
      >
        Component not registered:
        {" "}
        {node.type}
      </div>
    );
  }

const visibleFields =
  manifest.fields.filter(
    field =>
      field.visible !== false
  );

const groupedFields =
  groupFields(
    visibleFields
  );

  return (
    <div
      style={{
        padding: 16
      }}
    >
      <h3
        style={{
          marginTop: 0,
          marginBottom: 16
        }}
      >
        {
          manifest.displayName
        }
      </h3>

      {Object.entries(
        groupedFields
      ).map(
        ([group, fields]) => (

          <FieldGroup
            key={group}
            title={group}
          >

            {fields.map(
              field => {

                const value =
                  node.props[
                    field.name
                  ] as unknown;

                return (
                  <div
                    key={
                      field.name
                    }
                    style={{
                      marginBottom: 16,

                      display:
                        "flex",

                      flexDirection:
                        "column",

                      gap: 6
                    }}
                  >
                    <label
                      style={{
                        fontSize:
                          14,

                        fontWeight:
                          600
                      }}
                    >
                      {
                        field.label
                      }
                    </label>

                    <FieldRenderer
                      field={
                        field
                      }
                      value={value}
                      onChange={
                        newValue =>
                          updateNodeProps(
                            node.id,
                            {
                              [field.name]:
                                newValue
                            }
                          )
                      }
                    />

                    {field.description && (
                      <small
                        style={{
                          color:
                            "#6b7280"
                        }}
                      >
                        {
                          field.description
                        }
                      </small>
                    )}
                  </div>
                );
              }
            )}

          </FieldGroup>

        )
      )}
    </div>
  );
}