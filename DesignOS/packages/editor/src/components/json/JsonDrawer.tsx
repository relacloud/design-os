import {
  useState
} from "react";

import {
  PageDocument,
  validatePage
} from "@designos/core";

import {
  useEditorStore
} from "../../store/editor-store";

export function JsonDrawer() {

  const page =
    useEditorStore(
      state => state.page
    );

  const setPage =
    useEditorStore(
      state => state.setPage
    );

  const [editing, setEditing] =
    useState(false);

  const [value, setValue] =
    useState("");

  const [error, setError] =
    useState<
      string | null
    >(null);

  function startEditing() {

    setError(null);

    setValue(
      JSON.stringify(
        page,
        null,
        2
      )
    );

    setEditing(true);
  }

  function apply() {

    try {

      const parsed =
        JSON.parse(
          value
        ) as PageDocument;

      const result =
        validatePage(
          parsed
        );

      if (
        !result.valid
      ) {

        const message =
          result.issues
            .map(
              issue =>
                issue.path
                  ? `${issue.path}: ${issue.message}`
                  : issue.message
            )
            .join("\n");

        setError(
          message
        );

        return;
      }

      setPage(
        parsed
      );

      setError(null);

      setEditing(false);

    } catch (
      error
    ) {

      setError(
        error instanceof Error
          ? error.message
          : "Invalid JSON"
      );

    }
  }

  function cancel() {

    setEditing(false);

    setError(null);

  }

  return (
    <div
      style={{
        height: 300,

        display: "flex",

        flexDirection:
          "column",

        background:
          "#ffffff",

        borderTop:
          "1px solid #e5e7eb"
      }}
    >
      <div
        style={{
          display: "flex",

          justifyContent:
            "space-between",

          alignItems:
            "center",

          padding: 12,

          borderBottom:
            "1px solid #e5e7eb"
        }}
      >
        <strong>
          Page JSON
        </strong>

        <div
          style={{
            display: "flex",

            gap: 8
          }}
        >
          {editing ? (
            <>
              <button
                onClick={
                  apply
                }
              >
                Apply
              </button>

              <button
                onClick={
                  cancel
                }
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              onClick={
                startEditing
              }
            >
              Edit
            </button>
          )}
        </div>
      </div>

      {error && (
        <div
          style={{
            padding: 12,

            background:
              "#fee2e2",

            color:
              "#b91c1c",

            borderBottom:
              "1px solid #fecaca",

            fontSize: 12,

            whiteSpace:
              "pre-wrap"
          }}
        >
          {error}
        </div>
      )}

      {editing ? (
        <textarea
          value={value}
          onChange={e =>
            setValue(
              e.target.value
            )
          }
          spellCheck={
            false
          }
          style={{
            flex: 1,

            border: "none",

            outline:
              "none",

            resize:
              "none",

            padding: 12,

            fontSize: 12,

            fontFamily:
              "monospace"
          }}
        />
      ) : (
        <pre
          style={{
            flex: 1,

            margin: 0,

            padding: 12,

            overflow:
              "auto",

            fontSize: 12
          }}
        >
          {JSON.stringify(
            page,
            null,
            2
          )}
        </pre>
      )}
    </div>
  );
}