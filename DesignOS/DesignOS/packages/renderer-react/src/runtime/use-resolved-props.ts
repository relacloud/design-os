import { useEffect, useMemo, useRef, useState } from "react";
import { createRuntimeDataCacheKey } from "@designos/core";
import type { PageNode, RuntimeDataResolver, RuntimeResolvedProps, RuntimeResolveTrigger, RuntimeResolverDefinition, RuntimeResolverMap } from "@designos/core";
import { useRuntimeResolutionSession } from "./render-session";

export interface ResolveLocation { parentId?: string; slotName?: string }
export interface ResolvedPropsState {
  resolvedProps: RuntimeResolvedProps;
  status: "idle" | "loading" | "ready" | "error";
  error?: Error;
  requestKey?: string;
}

function serialize(value: unknown): string {
  try { return JSON.stringify(value) ?? "undefined"; }
  catch { return "[unserializable]"; }
}

function definitionFor(value: RuntimeDataResolver | RuntimeResolverDefinition): RuntimeResolverDefinition {
  return typeof value === "function" ? { resolve: value } : value;
}

export function useResolvedProps(
  node: PageNode,
  resolvers: RuntimeResolverMap | undefined,
  dataContext: unknown,
  location: ResolveLocation,
  refreshKey: string | number | undefined,
  onError?: (error: Error, node: PageNode) => void,
): ResolvedPropsState {
  const resolverValue = resolvers?.[node.type];
  const resolveFunction = typeof resolverValue === "function" ? resolverValue : resolverValue?.resolve;
  const resolverCache = typeof resolverValue === "function" ? undefined : resolverValue?.cache;
  const cacheTtlMs = typeof resolverValue === "function" ? undefined : resolverValue?.cacheTtlMs;
  const definition = useMemo(() => resolverValue ? definitionFor(resolverValue) : undefined, [resolveFunction, resolverCache, cacheTtlMs]);
  const propsKey = serialize(node.props);
  const dataKey = serialize(dataContext);
  const refreshKeyValue = String(refreshKey ?? "");
  let cacheKey: string;
  let cacheKeyAvailable = true;
  try {
    cacheKey = createRuntimeDataCacheKey({
      componentType: node.type,
      nodeId: node.id,
      authoredProps: node.props,
      dataContext,
      parentId: location.parentId,
      slotName: location.slotName,
    });
  } catch {
    cacheKeyAvailable = false;
    cacheKey = `${node.type}:${node.id}:${propsKey}:${dataKey}:${location.parentId ?? ""}:${location.slotName ?? ""}`;
  }
  const [state, setState] = useState<ResolvedPropsState>({ resolvedProps: {}, status: definition ? "loading" : "idle" });
  const session = useRuntimeResolutionSession();
  const localPrevious = useRef<{ propsKey: string; dataKey: string; parentId?: string; slotName?: string; refreshKey: string } | undefined>(undefined);

  useEffect(() => {
    if (!definition) {
      setState({ resolvedProps: {}, status: "idle" });
      const currentLocation = { propsKey, dataKey, parentId: location.parentId, slotName: location.slotName, refreshKey: refreshKeyValue };
      localPrevious.current = currentLocation;
      session?.set(node.id, currentLocation);
      return;
    }

    const before = session?.get(node.id) ?? localPrevious.current;
    let trigger: RuntimeResolveTrigger = "initial";
    if (before) {
      if (before.refreshKey !== refreshKeyValue) trigger = "forced";
      else if (before.propsKey !== propsKey || before.dataKey !== dataKey) trigger = "props-change";
      else if (before.parentId !== location.parentId || before.slotName !== location.slotName) trigger = "move";
    }
    const currentLocation = { propsKey, parentId: location.parentId, slotName: location.slotName, refreshKey: refreshKeyValue, dataKey };
    localPrevious.current = currentLocation;
    session?.set(node.id, currentLocation);

    const controller = new AbortController();
    let active = true;
    const canUseCache = trigger !== "forced" && trigger !== "move";
    const cached = canUseCache && cacheKeyAvailable ? definition.cache?.get(cacheKey) : undefined;
    if (cached) {
      setState({ resolvedProps: cached, status: "ready", requestKey: cacheKey });
      return () => { active = false; controller.abort(); };
    }

    setState({ resolvedProps: {}, status: "loading", requestKey: cacheKey });
    Promise.resolve().then(() => definition.resolve({
      node,
      authoredProps: node.props,
      trigger,
      parentId: location.parentId,
      slotName: location.slotName,
      dataContext,
      signal: controller.signal,
    })).then((resolved) => {
      if (!active || controller.signal.aborted) return;
      const safeResult = { ...resolved };
      if (cacheKeyAvailable) definition.cache?.set(cacheKey, safeResult, definition.cacheTtlMs ?? 30_000);
      setState({ resolvedProps: safeResult, status: "ready", requestKey: cacheKey });
    }).catch((cause: unknown) => {
      if (!active || controller.signal.aborted) return;
      const error = cause instanceof Error ? cause : new Error(String(cause));
      setState({ resolvedProps: {}, status: "error", error, requestKey: cacheKey });
      onError?.(error, node);
    });

    return () => { active = false; controller.abort(); };
  }, [definition, node, propsKey, dataKey, dataContext, location.parentId, location.slotName, refreshKeyValue, cacheKey, cacheKeyAvailable, onError, session]);

  if (!definition) return { resolvedProps: {}, status: "idle" };
  return state.requestKey === cacheKey ? state : { resolvedProps: {}, status: "loading" };
}
