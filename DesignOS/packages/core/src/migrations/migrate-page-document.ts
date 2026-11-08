import { PAGE_SCHEMA_VERSION } from "../constants/versions";
import type { ComponentRegistry } from "../registry/component-registry";
import { PageDocumentSchema } from "../schemas/page.schema";
import type { PageDocument } from "../types/page";
import { validatePage } from "../validation/validate-page";
import { migrateLegacyChildrenToSlots } from "./migrate-legacy-children-to-slots";

export class PageMigrationError extends Error {
  readonly pageVersion: string;
  readonly issues: string[];

  constructor(message: string, pageVersion: string, issues: string[] = []) {
    super(message);
    this.name = "PageMigrationError";
    this.pageVersion = pageVersion;
    this.issues = issues;
  }
}

interface MigrationStep {
  from: string;
  to: string;
  migrate(page: PageDocument, registry: ComponentRegistry): PageDocument;
}

/**
 * Ordered page schema migrations. Append one transition at a time; do not silently
 * skip versions, and validate the serialized contract after every transformation.
 */
const MIGRATIONS: readonly MigrationStep[] = [
  { from: "1.0.0", to: "1.1.0", migrate: migrateLegacyChildrenToSlots },
];

function compareVersions(left: string, right: string): number | undefined {
  const parse = (version: string) => version.split(".").map((segment) => /^\d+$/.test(segment) ? Number(segment) : NaN);
  const a = parse(left);
  const b = parse(right);
  if (a.some(Number.isNaN) || b.some(Number.isNaN)) return undefined;
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    const delta = (a[index] ?? 0) - (b[index] ?? 0);
    if (delta) return Math.sign(delta);
  }
  return 0;
}

function assertValidPage(value: unknown, version: string, stage: string): PageDocument {
  const parsed = PageDocumentSchema.safeParse(value);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((issue) => `${issue.path.join(".") || "page"}: ${issue.message}`);
    throw new PageMigrationError(`Page ${stage} failed schema validation`, version, issues);
  }
  const validation = validatePage(parsed.data as PageDocument);
  if (!validation.valid) {
    const issues = validation.issues.map((issue) => `${issue.path || "page"}: ${issue.message}`);
    throw new PageMigrationError(`Page ${stage} failed structural validation`, version, issues);
  }
  return parsed.data as PageDocument;
}

export function migratePageDocument(value: unknown, registry: ComponentRegistry): PageDocument {
  const firstVersion = typeof value === "object" && value !== null && "version" in value && typeof value.version === "string"
    ? value.version
    : "unknown";
  let page = assertValidPage(value, firstVersion, "input");
  const visited = new Set<string>();

  while (page.version !== PAGE_SCHEMA_VERSION) {
    if (visited.has(page.version)) {
      throw new PageMigrationError(`Page migration cycle detected at schema ${page.version}`, page.version);
    }
    visited.add(page.version);
    const step = MIGRATIONS.find((migration) => migration.from === page.version);
    if (!step) {
      const comparison = compareVersions(page.version, PAGE_SCHEMA_VERSION);
      const direction = comparison === undefined ? "not recognized by" : comparison > 0 ? "newer than" : "unsupported by";
      throw new PageMigrationError(`Page schema ${page.version} is ${direction} this DesignOS version (${PAGE_SCHEMA_VERSION})`, page.version);
    }
    const next = step.migrate(page, registry);
    if (next.version !== step.to) {
      throw new PageMigrationError(`Migration ${step.from} → ${step.to} returned schema ${next.version}`, page.version);
    }
    page = assertValidPage(next, next.version, `after migration ${step.from} → ${step.to}`);
  }
  return page;
}
