import { z } from "zod";
import { DESIGN_SCHEMA_VERSION } from "../constants/versions";

export const DesignTokenValueSchema = z.union([z.string(), z.number().finite()]);

export const DesignTokenGroupSchema = z.record(DesignTokenValueSchema);

export const DesignDocumentSchema = z.object({
  schemaVersion: z.literal(DESIGN_SCHEMA_VERSION),
  siteId: z.string().min(1),
  revision: z.string().min(1).optional(),
  tokens: z.record(DesignTokenGroupSchema),
});

export type DesignDocumentInput = z.infer<typeof DesignDocumentSchema>;
