import { z } from "zod";
import { IdSchema } from "./common.js";

export const ExplodeVectorSchema = z
  .object({
    x: z.number(),
    y: z.number(),
    z: z.number(),
  })
  .strict();

export const ModelRefSchema = z
  .object({
    glb: z.string().min(1).optional(),
    nodeName: z.string().min(1).optional(),
  })
  .strict();

export const AssemblySchema = z
  .object({
    id: IdSchema,
    parentId: IdSchema.optional(),
    name: z.string().min(1),
    slug: z.string().min(1),
    description: z.string().min(1),
    order: z.number().int().nonnegative(),
    explode: ExplodeVectorSchema.optional(),
    model: ModelRefSchema.optional(),
  })
  .strict();

export const SystemSchema = z
  .object({
    id: IdSchema,
    vehicleId: IdSchema,
    name: z.string().min(1),
    slug: z.string().min(1),
    description: z.string().min(1),
    order: z.number().int().nonnegative(),
    assemblies: z.array(AssemblySchema).min(1),
  })
  .strict();

export const SystemListSchema = z.array(SystemSchema).min(1);

export type Assembly = z.infer<typeof AssemblySchema>;
export type System = z.infer<typeof SystemSchema>;
export type ExplodeVector = z.infer<typeof ExplodeVectorSchema>;
