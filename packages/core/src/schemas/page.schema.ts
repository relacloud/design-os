import { z } from "zod";
import { PageNodeSchema } from "./node.schema";

export const PageMetaSchema = z.object({
  title: z.string().optional(),

  slug: z.string().optional(),

  description: z.string().optional(),

  createdAt: z.string().optional(),

  updatedAt: z.string().optional()
});

export const PageDocumentSchema =
  z.object({
    version: z.string(),

    meta: PageMetaSchema,

    root: PageNodeSchema
  });

export type PageDocumentInput =
  z.infer<
    typeof PageDocumentSchema
  >;