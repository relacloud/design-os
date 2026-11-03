import {
  ComponentRegistry,
  createNodeFromManifest
} from "@designos/core";

import {
  useEditorStore
} from "../store/editor-store";

import {
  Toolbar
} from "./toolbar/Toolbar";

import {
  Sidebar
} from "./layout/Sidebar";

import {
  MainPanel
} from "./layout/MainPanel";

import {
  InspectorPanel
} from "./layout/InspectorPanel";

import {
  EditorLayout
} from "./layout/EditorLayout";

import {
  ComponentLibrary
} from "./sidebar/ComponentLibrary";

import {
  LayersPanel
} from "./sidebar/LayersPanel";

import {
  Canvas
} from "./canvas/Canvas";

import {
  JsonDrawer
} from "./json/JsonDrawer";

import {
  PropertyPanel
} from "./inspector/PropertyPanel";

import {
  useKeyboardShortcuts
} from "../hooks/useKeyboardShortcuts";

import {
  useAutosave
} from "../hooks/useAutosave";

import {
  useRestorePage
} from "../hooks/useRestorePage";

interface Props {

  registry:
    ComponentRegistry;

  components:
    Record<
      string,
      React.ComponentType<any>
    >;
}

export function Editor({
  registry,
  components
}: Props) {
  
  useKeyboardShortcuts();

  useAutosave();

  useRestorePage();

  const page =
    useEditorStore(
      state => state.page
    );

  const addNode =
    useEditorStore(
      state =>
        state.addNode
    );

  const jsonDrawerOpen =
    useEditorStore(
      state =>
        state.jsonDrawerOpen
    );

  const handleAdd =
    (
      componentType:
        string
    ) => {

      const manifest =
        registry.getOrThrow(
          componentType
        );

      const node =
        createNodeFromManifest(
          manifest
        );

      addNode(
        "root",
        node
      );
    };

  return (
    <>
      <Toolbar />

      <EditorLayout

        sidebar={
          <Sidebar

            components={
              <ComponentLibrary
                registry={
                  registry
                }
                onAdd={
                  handleAdd
                }
              />
            }

            layers={
              <LayersPanel />
            }

          />
        }

        canvas={
          <MainPanel>

            <Canvas
              page={page}
              components={
                components
              }
            />

            {jsonDrawerOpen && (
              <JsonDrawer />
            )}

          </MainPanel>
        }

        inspector={
          <InspectorPanel>

            <PropertyPanel
              registry={
                registry
              }
            />

          </InspectorPanel>
        }

      />
    </>
  );
}