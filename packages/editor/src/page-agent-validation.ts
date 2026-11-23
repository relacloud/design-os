import { validatePage, validatePageAgainstRegistry } from "@designos/core";
import type { ComponentRegistry, PageDocument, PageNode } from "@designos/core";
import type {
  PageAgentDiagnostic,
  PageAgentPermissions,
  PageChangeSummary,
} from "./types/page-agent";

function walk(node: PageNode, visit: (node: PageNode, path: string) => void, path = "root") {
  visit(node, path);
  node.children.forEach((child, index) => walk(child, visit, `${path}.children[${index}]`));
  Object.entries(node.slots ?? {}).forEach(([name, children]) => {
    children.forEach((child, index) => walk(child, visit, `${path}.slots.${name}[${index}]`));
  });
}

function countNodes(root: PageNode): number {
  let count = 0;
  walk(root, () => { count += 1; });
  return count;
}

function sameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function summarizeNodeChanges(before: PageNode | undefined, after: PageNode | undefined, path: string, changes: PageChangeSummary[]) {
  if (!before && after) {
    changes.push({ path, after: after.type, kind: "added" });
    return;
  }
  if (before && !after) {
    changes.push({ path, before: before.type, kind: "removed" });
    return;
  }
  if (!before || !after) return;
  if (before.type !== after.type) changes.push({ path: `${path}.type`, before: before.type, after: after.type, kind: "changed" });
  const propNames = new Set([...Object.keys(before.props), ...Object.keys(after.props)]);
  for (const name of propNames) {
    if (!sameValue(before.props[name], after.props[name])) {
      changes.push({ path: `${path}.props.${name}`, before: before.props[name], after: after.props[name], kind: before.props[name] === undefined ? "added" : after.props[name] === undefined ? "removed" : "changed" });
    }
  }
}

export function summarizePageChanges(before: PageDocument, after: PageDocument): PageChangeSummary[] {
  const beforeNodes = new Map<string, { node: PageNode; path: string }>();
  const afterNodes = new Map<string, { node: PageNode; path: string }>();
  walk(before.root, (node, path) => beforeNodes.set(node.id, { node, path }));
  walk(after.root, (node, path) => afterNodes.set(node.id, { node, path }));
  const ids = new Set([...beforeNodes.keys(), ...afterNodes.keys()]);
  const changes: PageChangeSummary[] = [];
  for (const id of ids) {
    const oldEntry = beforeNodes.get(id);
    const newEntry = afterNodes.get(id);
    summarizeNodeChanges(oldEntry?.node, newEntry?.node, newEntry?.path ?? oldEntry?.path ?? `root.${id}`, changes);
  }
  return changes;
}

export interface PageAgentValidationResult {
  valid: boolean;
  diagnostics: PageAgentDiagnostic[];
  changes: PageChangeSummary[];
}

export function validatePageAgentState(
  current: PageDocument,
  candidate: PageDocument,
  registry: ComponentRegistry,
  permissions: PageAgentPermissions = {},
): PageAgentValidationResult {
  const diagnostics: PageAgentDiagnostic[] = [];
  const structural = validatePage(candidate);
  const registryIssues = structural.valid
    ? (registry.has(candidate.root.type)
      ? validatePageAgainstRegistry(candidate.root, registry)
      : candidate.root.children.flatMap((child) => validatePageAgainstRegistry(child, registry)))
    : [];
  for (const issue of [...structural.issues, ...registryIssues]) {
    diagnostics.push({ path: issue.path, message: issue.message, severity: "error" });
  }

  const allowed = permissions.allowedComponentTypes;
  const locked = new Set(permissions.lockedNodeIds ?? []);
  const beforeNodes = new Map<string, PageNode>();
  walk(current.root, (node) => beforeNodes.set(node.id, node));
  walk(candidate.root, (node, path) => {
    if (allowed && !allowed.includes(node.type)) diagnostics.push({ path, message: `Component '${node.type}' is not available to this user`, severity: "error" });
    if (locked.has(node.id) && !sameValue(beforeNodes.get(node.id), node)) diagnostics.push({ path, message: `Node '${node.id}' is locked`, severity: "error" });
  });
  if (permissions.maxNodes !== undefined && countNodes(candidate.root) > permissions.maxNodes) {
    diagnostics.push({ path: "root", message: `Page exceeds the maximum of ${permissions.maxNodes} components`, severity: "error" });
  }
  const changes = summarizePageChanges(current, candidate);
  if (permissions.canAddComponents === false && changes.some((change) => change.kind === "added")) diagnostics.push({ path: "root", message: "Adding components is not permitted", severity: "error" });
  if (permissions.canRemoveComponents === false && changes.some((change) => change.kind === "removed")) diagnostics.push({ path: "root", message: "Removing components is not permitted", severity: "error" });
  if (permissions.canEditContent === false && changes.some((change) => change.path.includes(".props."))) diagnostics.push({ path: "root", message: "Editing component properties is not permitted", severity: "error" });
  if (permissions.canChangeVariants === false && changes.some((change) => change.path.endsWith(".props.variant"))) diagnostics.push({ path: "root", message: "Changing component variants is not permitted", severity: "error" });
  if (permissions.canEditImages === false && changes.some((change) => /\.props\.(image|imageUrl|src|images)(\.|$)/.test(change.path))) diagnostics.push({ path: "root", message: "Editing images is not permitted", severity: "error" });
  if (permissions.canEditLinks === false && changes.some((change) => /\.props\.(href|url|link|links|primaryCta|secondaryCta)(\.|$)/.test(change.path))) diagnostics.push({ path: "root", message: "Editing links is not permitted", severity: "error" });
  if (permissions.canReorderComponents === false && changes.some((change) => change.path.includes("children") || change.path.includes("slots"))) diagnostics.push({ path: "root", message: "Reordering components is not permitted", severity: "error" });
  return { valid: diagnostics.every((diagnostic) => diagnostic.severity !== "error"), diagnostics, changes };
}
