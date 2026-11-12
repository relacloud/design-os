import { parseJsx } from "@builder.io/mitosis";
import type { MitosisComponent } from "@builder.io/mitosis/types";

export interface ParseMitosisSourceOptions {
  filePath?: string;
  /** Preserve JSX blocks nested in component props when the upstream parser supports them. */
  enableBlocksSlots?: boolean;
}

/**
 * Parse developer-authored TSX with the same Mitosis parser used by its compiler.
 * The returned Mitosis component is retained intact; it is not reverse-mapped
 * through DesignOS ComponentIR, which cannot represent every Mitosis feature.
 */
export function parseMitosisSource(source: string, options: ParseMitosisSourceOptions = {}): MitosisComponent {
  if (typeof source !== "string") throw new TypeError("Mitosis source must be a string");

  try {
    return parseJsx(source, {
      typescript: true,
      enableBlocksSlots: options.enableBlocksSlots ?? true,
      ...(options.filePath ? { filePath: options.filePath } : {}),
    });
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : String(cause);
    throw new Error(`Unable to parse DesignOS TSX${options.filePath ? ` at ${options.filePath}` : ""}: ${message}`, { cause });
  }
}
