import { z } from "zod";

const PageNodeMetaSchema =
  z.object({
    label: z.string().optional(),

    hidden: z.boolean().optional(),

    locked: z.boolean().optional()
  });

export const PageNodeSchema:
  z.ZodType<any> = z.lazy(() =>
    z.object({
      id: z.string(),

      type: z.string(),

      props: z.record(
        z.string(),
        z.unknown()
      ),

      meta:
        PageNodeMetaSchema.optional(),

      children: z.array(
        PageNodeSchema
      )
    })
  );