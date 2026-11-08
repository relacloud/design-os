import { z } from "zod";
import { FieldDefinitionSchema } from "./field.schema";
import { PageNodeSchema } from "./node.schema";

export const ComponentCapabilitiesSchema = z.object({
  canHaveChildren: z.boolean().optional(),
  draggable: z.boolean().optional(),
  duplicatable: z.boolean().optional(),
  deletable: z.boolean().optional(),
});

export const ComponentSlotDefinitionSchema = z.object({
  name: z.string(),
  label: z.string(),
  minChildren: z.number().int().nonnegative().optional(),
  maxChildren: z.number().int().nonnegative().optional(),
  allowedComponents: z.array(z.string()).optional(),
  disallowedComponents: z.array(z.string()).optional(),
  defaultChildren: z.array(PageNodeSchema).optional(),
});

export const ComponentManifestSchema = z.object({
  type: z.string(),
  displayName: z.string(),
  category: z.string().optional(),
  fields: z.array(FieldDefinitionSchema),
  slots: z.array(ComponentSlotDefinitionSchema).optional(),
  capabilities: ComponentCapabilitiesSchema.optional(),
});

export type ComponentManifestInput = z.infer<typeof ComponentManifestSchema>;
