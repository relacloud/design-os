import { createContext, useContext } from "react";

export interface RuntimeNodeLocation {
  propsKey: string;
  dataKey: string;
  parentId?: string;
  slotName?: string;
  refreshKey: string;
}
export type RuntimeResolutionSession = Map<string, RuntimeNodeLocation>;
export const RuntimeResolutionSessionContext = createContext<RuntimeResolutionSession | undefined>(undefined);
export function useRuntimeResolutionSession() {
  return useContext(RuntimeResolutionSessionContext);
}
