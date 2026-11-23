import { parseJsx } from "@builder.io/mitosis";
import type { MitosisComponent } from "@builder.io/mitosis/types";

export interface ParseMitosisSourceOptions {
  filePath?: string;
  /** Preserve JSX blocks nested in component props when the upstream parser supports them. */
  enableBlocksSlots?: boolean;
}

interface DesignOSSourceProp {
  name: string;
  optional: boolean;
  defaultValue?: unknown;
}

function parseLiteral(value: string): unknown {
  try {
    return JSON.parse(value.trim().replace(/'/g, '"'));
  } catch {
    return undefined;
  }
}

function findTypeDeclarationBody(source: string, propsTypeRef: string): string | undefined {
  const declaration = source.match(new RegExp(`(?:interface|type)\\s+${propsTypeRef}\\s*(?:=)?\\s*\\{`));
  if (!declaration || declaration.index === undefined) return undefined;
  const start = declaration.index + declaration[0].length - 1;
  let depth = 0;
  let quote: string | undefined;
  let escaped = false;
  for (let index = start; index < source.length; index += 1) {
    const character = source[index];
    if (quote) {
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === quote) quote = undefined;
      continue;
    }
    if (character === "'" || character === '"' || character === "`") {
      quote = character;
      continue;
    }
    if (character === "{") depth += 1;
    else if (character === "}" && --depth === 0) return source.slice(start + 1, index);
  }
  return undefined;
}

function splitTopLevelFields(body: string): string[] {
  const fields: string[] = [];
  let start = 0;
  let depth = 0;
  for (let index = 0; index < body.length; index += 1) {
    if (body[index] === "{" || body[index] === "[" || body[index] === "<") depth += 1;
    else if (body[index] === "}" || body[index] === "]" || body[index] === ">") depth = Math.max(0, depth - 1);
    else if (body[index] === ";" && depth === 0) {
      fields.push(body.slice(start, index));
      start = index + 1;
    }
  }
  fields.push(body.slice(start));
  return fields;
}

function extractDesignOSSourceProps(source: string, propsTypeRef: string | undefined): DesignOSSourceProp[] {
  if (!propsTypeRef) return [];
  const body = findTypeDeclarationBody(source, propsTypeRef);
  if (body === undefined) return [];
  const props = new Map<string, DesignOSSourceProp>();
  for (const field of splitTopLevelFields(body)) {
    const match = field.trim().match(/^([A-Za-z_$][\w$]*)\s*(\?)?\s*:\s*([^\n]+)$/);
    if (!match) continue;
    props.set(match[1], { name: match[1], optional: Boolean(match[2]) });
  }
  const destructured = source.match(/function\s+\w+\s*\(\s*\{([\s\S]*?)\}\s*(?::[^)]*)?\)/);
  if (destructured) {
    for (const part of destructured[1].split(",")) {
      const match = part.trim().match(/^([A-Za-z_$][\w$]*)\s*=\s*(.+)$/);
      if (!match || !props.has(match[1])) continue;
      const value = parseLiteral(match[2]);
      if (value !== undefined) props.get(match[1])!.defaultValue = value;
    }
  }
  return [...props.values()];
}

/**
 * Parse developer-authored TSX with the same Mitosis parser used by its compiler.
 * The returned Mitosis component is retained intact; it is not reverse-mapped
 * through DesignOS ComponentIR, which cannot represent every Mitosis feature.
 */
export function parseMitosisSource(source: string, options: ParseMitosisSourceOptions = {}): MitosisComponent {
  if (typeof source !== "string") throw new TypeError("Mitosis source must be a string");

  try {
    const component = parseJsx(source, {
      typescript: true,
      enableBlocksSlots: options.enableBlocksSlots ?? true,
      ...(options.filePath ? { filePath: options.filePath } : {}),
    });
    const designosProps = extractDesignOSSourceProps(source, component.propsTypeRef);
    if (designosProps.length > 0) component.meta = { ...component.meta, designosProps: designosProps as any };
    return component;
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : String(cause);
    throw new Error(`Unable to parse DesignOS TSX${options.filePath ? ` at ${options.filePath}` : ""}: ${message}`, { cause });
  }
}
