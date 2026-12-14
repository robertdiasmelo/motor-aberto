import { z } from "zod";
import {
  ConfidenceSchema,
  IdSchema,
  MediaSchema,
  ReviewSchema,
  SlugSchema,
  SourceSchema,
} from "./common.js";

export const PartSchema = z
  .object({
    id: IdSchema,
    systemId: IdSchema,
    assemblyId: IdSchema,
    name: z.string().min(1),
    slug: SlugSchema,
    aliases: z.array(z.string().min(1)).default([]),
    function: z.string().min(1),
    location: z.string().min(1),
    material: z.string().min(1).optional(),
    oemNumbers: z.array(z.string().min(1)).default([]),
    serviceNotes: z.array(z.string().min(1)).default([]),
    tools: z.array(z.string().min(1)).default([]),
    warnings: z.array(z.string().min(1)).default([]),
    difficulty: z.number().int().min(1).max(5).optional(),
    media: z.array(MediaSchema).default([]),
    sources: z.array(SourceSchema.shape.id).default([]),
    review: ReviewSchema,
    confidence: ConfidenceSchema,
    tags: z.array(z.string().min(1)).default([]),
  })
  .strict();

export const PartListSchema = z.array(PartSchema).min(1);

export type Part = z.infer<typeof PartSchema>;
