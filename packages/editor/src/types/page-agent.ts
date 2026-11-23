import type { ComponentManifest, ComponentRegistry, PageDocument } from "@designos/core";
import type { PageHistoryEntry } from "./page-history";

export interface PageAgentPermissions {
  canEditContent?: boolean;
  canEditImages?: boolean;
  canEditLinks?: boolean;
  canChangeVariants?: boolean;
  canAddComponents?: boolean;
  canRemoveComponents?: boolean;
  canReorderComponents?: boolean;
  allowedComponentTypes?: string[];
  lockedNodeIds?: string[];
  maxNodes?: number;
}

export interface PublicFieldDefinition {
  name: string;
  label: string;
  type: string;
  required?: boolean;
  description?: string;
  defaultValue?: unknown;
  options?: Array<{ label: string; value: string | number | boolean }>;
  fields?: PublicFieldDefinition[];
  item?: PublicFieldDefinition;
}

export interface PublicComponentDefinition {
  type: string;
  displayName: string;
  category?: string;
  fields: PublicFieldDefinition[];
  slots: Array<{
    name: string;
    label: string;
    allowedComponents?: string[];
  }>;
  canHaveChildren: boolean;
}

export interface PageAgentContext {
  pageId?: string;
  page: PageDocument;
  selectedNodeId?: string;
  components: PublicComponentDefinition[];
  permissions: PageAgentPermissions;
  history: PageHistoryEntry[];
  baseRevision?: string;
}

export interface PageChangeSummary {
  path: string;
  before?: unknown;
  after?: unknown;
  kind: "added" | "removed" | "changed";
}

export interface PageAgentDiagnostic {
  path: string;
  message: string;
  severity: "error" | "warning";
}

export interface ApplyPageStateInput {
  page: PageDocument;
  summary: string;
  baseRevision?: string;
}

export interface ApplyPageStateResult {
  status: "applied" | "rejected";
  versionId?: string;
  summary?: string;
  changes: PageChangeSummary[];
  diagnostics: PageAgentDiagnostic[];
}

export interface PageAgentChatResult {
  message: string;
  applied?: ApplyPageStateResult;
}

export interface PageAgentChatInput extends PageAgentContext {
  request: string;
  applyPageState(input: ApplyPageStateInput): ApplyPageStateResult;
}

/**
 * Host-owned page assistant. The host supplies the model/chat implementation;
 * the editor supplies a narrow, validated applyPageState tool callback.
 */
export interface PageAgent {
  chat(input: PageAgentChatInput): Promise<PageAgentChatResult>;
}

function projectField(field: any): PublicFieldDefinition {
  const result: PublicFieldDefinition = {
    name: field.name,
    label: field.label,
    type: field.type,
    required: field.required,
    description: field.description,
    defaultValue: field.defaultValue,
  };
  if ("options" in field) result.options = field.options;
  if (field.type === "object") result.fields = field.fields.map(projectField);
  if (field.type === "array") result.item = projectField(field.item);
  return result;
}

export function projectPublicComponents(
  registry: ComponentRegistry,
  permissions: PageAgentPermissions = {},
): PublicComponentDefinition[] {
  const allowed = permissions.allowedComponentTypes;
  return registry.getAll()
    .filter((manifest) => !allowed || allowed.includes(manifest.type))
    .map((manifest: ComponentManifest) => ({
      type: manifest.type,
      displayName: manifest.displayName,
      category: manifest.category,
      fields: manifest.fields.filter((field) => field.visible !== false).map(projectField),
      slots: (manifest.slots ?? []).map((slot) => ({
        name: slot.name,
        label: slot.label,
        allowedComponents: slot.allowedComponents,
      })),
      canHaveChildren: Boolean(manifest.capabilities?.canHaveChildren),
    }));
}
