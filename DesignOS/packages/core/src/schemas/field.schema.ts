import { z } from "zod";

export const SelectOptionSchema =
  z.object({
    label: z.string(),

    value: z.union([
      z.string(),
      z.number(),
      z.boolean()
    ])
  });

export const FieldDefinitionSchema:
  z.ZodType<any> = z.lazy(() =>
    z.object({
      name: z.string(),

      label: z.string(),

      type: z.enum([
        "text",
        "textarea",
        "number",
        "boolean",

        "select",
        "radio",
        "checkbox",

        "color",
        "image",

        "object",
        "array",
        "slot",

        "richText",

        "custom"
      ]),

      required:
        z.boolean().optional(),

      visible:
        z.boolean().optional(),

      defaultValue:
        z.unknown().optional(),

      placeholder:
        z.string().optional(),

      description:
        z.string().optional(),

      group:
        z.string().optional(),

      metadata:
        z.record(
          z.string(),
          z.unknown()
        ).optional(),

      options:
        z.array(
          SelectOptionSchema
        ).optional(),

      fields:
        z.array(
          FieldDefinitionSchema
        ).optional(),

      item:
        FieldDefinitionSchema.optional(),

      defaultItem:
        z.unknown().optional(),

      min:
        z.number().optional(),

      max:
        z.number().optional(),

      step:
        z.number().optional(),

      minItems:
        z.number().optional(),

      maxItems:
        z.number().optional(),

      component:
        z.string().optional(),

      allowedComponents:
        z.array(
          z.string()
        ).optional()
    })
  );
