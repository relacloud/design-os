import { create } from "zustand";

import {
  PageDocument,
  createPage,
  addNode,
  removeNode,
  updateNode,
  moveNode,
  reorderNode,
  duplicateNode,
  findNode,
  cloneNode
} from "@designos/core";

import {
  EditorState
} from "../types/editor-state";



const createEmptyPage =
(): PageDocument =>
  createPage(
    "Untitled Page"
  );

function clonePage(
  page: PageDocument
): PageDocument {

  return structuredClone(
    page
  );
}

export const useEditorStore =
  create<EditorState>(
    (set) => ({

      page:
        createEmptyPage(),

      selectedNodeId:
        undefined,

      viewport:
        "desktop",

      jsonDrawerOpen:
        false,

      past: [],

      future: [],

      canUndo:
        false,

      canRedo:
        false,

      copiedNode: null,

      setPage:
        page =>
          set(state => ({
            page,

            past: [
              ...state.past,
              clonePage(
                state.page
              )
            ],

            future: [],

            canUndo: true,

            canRedo: false
          })),

      setViewport:
        viewport =>
          set({
            viewport
          }),

      toggleJsonDrawer:
        () =>
          set(state => ({
            jsonDrawerOpen:
              !state.jsonDrawerOpen
          })),

      selectNode:
        nodeId =>
          set({
            selectedNodeId:
              nodeId
          }),

      addNode:
        (
          parentId,
          node,
          slotName
        ) =>
          set(state => ({
            page: {
              ...state.page,

              root: addNode(
                state.page.root,
                parentId,
                node,
                slotName
              )
            },

            past: [
              ...state.past,
              clonePage(
                state.page
              )
            ],

            future: [],

            canUndo: true,

            canRedo: false
          })),

      removeNode:
        nodeId =>
          set(state => ({
            page: {
              ...state.page,

              root: removeNode(
                state.page.root,
                nodeId
              )
            },

            selectedNodeId:
              state.selectedNodeId ===
              nodeId
                ? undefined
                : state.selectedNodeId,

            past: [
              ...state.past,
              clonePage(
                state.page
              )
            ],

            future: [],

            canUndo: true,

            canRedo: false
          })),

      updateNodeProps:
        (
          nodeId,
          props
        ) =>
          set(state => ({
            page: {
              ...state.page,

              root: updateNode(
                state.page.root,
                nodeId,
                node => ({
                  ...node,

                  props: {
                    ...node.props,
                    ...props
                  }
                })
              )
            },

            past: [
              ...state.past,
              clonePage(
                state.page
              )
            ],

            future: [],

            canUndo: true,

            canRedo: false
          })),

      moveNode:
        (
          nodeId,
          destinationId,
          slotName
        ) =>
          set(state => ({
            page: {
              ...state.page,

              root: moveNode(
                state.page.root,
                nodeId,
                destinationId,
                slotName
              )
            },

            past: [
              ...state.past,
              clonePage(
                state.page
              )
            ],

            future: [],

            canUndo: true,

            canRedo: false
          })),

      reorderNode:
          (
            parentId,
            sourceIndex,
            targetIndex,
            slotName
          ) =>
            set(state => ({
              page: {
                ...state.page,

                root: reorderNode(
                  state.page.root,
                  parentId,
                  sourceIndex,
                  targetIndex,
                  slotName
                )
              },

              past: [
                ...state.past,
                clonePage(
                  state.page
                )
              ],

              future: [],

              canUndo: true,

              canRedo: false
            })),

      duplicateNode:
        nodeId =>
          set(state => ({
            page: {
              ...state.page,

              root: duplicateNode(
                state.page.root,
                nodeId
              )
            },

            past: [
              ...state.past,
              clonePage(
                state.page
              )
            ],

            future: [],

            canUndo: true,

            canRedo: false
          })),

      copySelectedNode:
        () =>
          set(state => {

            if (
              !state.selectedNodeId
            ) {
              return state;
            }

            const node =
              findNode(
                state.page.root,
                state.selectedNodeId
              );

            if (!node) {
              return state;
            }

            return {
              copiedNode:
                cloneNode(node.node)
            };
          }),
          
      pasteNode:
        () =>
          set(state => {

            if (
              !state.copiedNode
            ) {
              return state;
            }

            const pasted =
              cloneNode(
                state.copiedNode
              );

            return {

              page: {
                ...state.page,

                root: addNode(
                  state.page.root,
                  "root",
                  pasted
                )
              },

              past: [
                ...state.past,
                clonePage(
                  state.page
                )
              ],

              future: [],

              canUndo: true,

              canRedo: false
            };

          }),

      undo:
        () =>
          set(state => {

            if (
              state.past.length === 0
            ) {
              return state;
            }

            const previous =
              state.past[
                state.past.length - 1
              ];

            return {

              page:
                clonePage(
                  previous
                ),

              past:
                state.past.slice(
                  0,
                  -1
                ),

              future: [
                clonePage(
                  state.page
                ),
                ...state.future
              ],

              canUndo:
                state.past.length >
                1,

              canRedo: true
            };

          }),

      redo:
        () =>
          set(state => {

            if (
              state.future.length === 0
            ) {
              return state;
            }

            const next =
              state.future[0];

            return {

              page:
                clonePage(
                  next
                ),

              future:
                state.future.slice(
                  1
                ),

              past: [
                ...state.past,
                clonePage(
                  state.page
                )
              ],

              canUndo: true,

              canRedo:
                state.future.length >
                1
            };

          }),

      reset:
        () =>
          set({
            page:
              createEmptyPage(),

            selectedNodeId:
              undefined,

            viewport:
              "desktop",

            jsonDrawerOpen:
              false,

            past: [],

            future: [],

            canUndo:
              false,

            canRedo:
              false
          })

    })
  );
