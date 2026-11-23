import { useMemo, useState } from "react";

import {
  ComponentRegistry,
  ComponentManifest
} from "@designos/core";

import {
  ComponentItem
} from "./ComponentItem";

interface Props {
  registry:
    ComponentRegistry;

  onAdd(
    type: string
  ): void;
}

export function ComponentLibrary({
  registry,
  onAdd
}: Props) {

  const [search, setSearch] =
    useState("");

  const manifests =
    registry.getAll();

  const filtered =
    useMemo(
      () =>
        manifests.filter(
          manifest =>
            manifest.displayName
              .toLowerCase()
              .includes(
                search.toLowerCase()
              ) ||
            manifest.category
              ?.toLowerCase()
              .includes(
                search.toLowerCase()
              )
        ),
      [
        manifests,
        search
      ]
    );

  const grouped =
    useMemo(
      () =>
        filtered.reduce(
          (
            groups,
            manifest
          ) => {

            const category =
              manifest.category ??
              "General";

            if (
              !groups[
                category
              ]
            ) {
              groups[
                category
              ] = [];
            }

            groups[
              category
            ].push(
              manifest
            );

            return groups;

          },
          {} as Record<
            string,
            ComponentManifest[]
          >
        ),
      [filtered]
    );

  return (
    <div
      className="dos-component-library"
      style={{
        display: "flex",

        flexDirection:
          "column",

        height: "100%"
      }}
    >

      <div
        className="dos-component-header"
        style={{
          padding: 16,

          borderBottom:
            "1px solid #e5e7eb"
        }}
      >
        <h3
          style={{
            marginTop: 0,

            marginBottom: 12
          }}
        >
          Components
        </h3>

        <input
          className="dos-component-search"
          type="text"
          placeholder="Search components..."
          value={search}
          onChange={e =>
            setSearch(
              e.target.value
            )
          }
          style={{
            width: "100%",

            padding:
              "8px 12px",

            border:
              "1px solid #d1d5db",

            borderRadius: 6
          }}
        />
      </div>

      <div
        style={{
          flex: 1,

          overflow:
            "auto",

          padding: 16
        }}
      >

        {Object.entries(
          grouped
        ).map(
          ([
            category,
            items
          ]) => (
            <div
              key={category}
              style={{
                marginBottom:
                  24
              }}
            >

              <div
                className="dos-component-category"
                style={{
                  fontSize: 12,

                  fontWeight:
                    700,

                  textTransform:
                    "uppercase",

                  color:
                    "#6b7280",

                  marginBottom:
                    8
                }}
              >
                {category}
              </div>

              {items.map(
                manifest => (
                  <ComponentItem
                    key={
                      manifest.type
                    }
                    manifest={
                      manifest
                    }
                    onAdd={() =>
                      onAdd(
                        manifest.type
                      )
                    }
                  />
                )
              )}

            </div>
          )
        )}

        {filtered.length ===
          0 && (
          <div
            style={{
              color:
                "#6b7280",

              fontSize: 14
            }}
          >
            No matching
            components
          </div>
        )}

      </div>

    </div>
  );
}
