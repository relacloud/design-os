import { z } from "zod";
import { FieldDefinitionSchema } from "./field.schema";

export const ComponentCapabilitiesSchema =
  z.object({
    canHaveChildren: z.boolean().optional(),

    draggable: z.boolean().optional(),

    duplicatable: z.boolean().optional(),

    deletable: z.boolean().optional()
  });

export const ComponentManifestSchema =
  z.object({
    type: z.string(),

    displayName: z.string(),

    category: z.string().optional(),

    fields: z.array(
      FieldDefinitionSchema
    ),

    capabilities:
      ComponentCapabilitiesSchema.optional()
  });

export type ComponentManifestInput =
  z.infer<typeof ComponentManifestSchema>;