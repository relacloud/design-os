import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import type { RuntimeActionDispatcher, RuntimeActionRequest, RuntimeActionResult } from "@designos/core";

interface RuntimeNodeContext { nodeId: string; componentType: string; dataContext?: unknown }
const Context = createContext<{ dispatcher?: RuntimeActionDispatcher; node?: RuntimeNodeContext }>({});

export function RuntimeActionProvider({ dispatcher, node, children }: {
  dispatcher?: RuntimeActionDispatcher;
  node?: RuntimeNodeContext;
  children: ReactNode;
}) {
  return <Context.Provider value={{ dispatcher, node }}>{children}</Context.Provider>;
}

/** Called by runtime components; handler implementation and credentials remain host-owned. */
export function useDesignOSAction() {
  const { dispatcher, node } = useContext(Context);
  return async (action: Pick<RuntimeActionRequest, "name" | "payload">): Promise<RuntimeActionResult> => {
    if (!action.name.trim()) return { ok: false, error: "Action name is required", code: "INVALID_ACTION" };
    if (!dispatcher || !node) return { ok: false, error: "No host action dispatcher is configured", code: "ACTION_UNAVAILABLE" };
    try {
      return await dispatcher({ ...action, nodeId: node.nodeId, componentType: node.componentType, dataContext: node.dataContext });
    } catch (cause) {
      return { ok: false, error: cause instanceof Error ? cause.message : "Action failed", code: "ACTION_FAILED" };
    }
  };
}
