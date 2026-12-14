import { z } from "zod";
import { IdSchema, MeasurementSchema, ReviewSchema, SlugSchema, SourceSchema } from "./common.js";

export const ProcedureStepSchema = z
  .object({
    id: IdSchema,
    order: z.number().int().nonnegative(),
    title: z.string().min(1),
    instruction: z.string().min(1),
    partIds: z.array(IdSchema).default([]),
    tools: z.array(z.string().min(1)).default([]),
    torque: MeasurementSchema.optional(),
    warning: z.string().min(1).optional(),
    verification: z.string().min(1).optional(),
  })
  .strict();

export const ProcedureSchema = z
  .object({
    id: IdSchema,
    vehicleId: IdSchema,
    systemId: IdSchema,
    title: z.string().min(1),
    slug: SlugSchema,
    difficulty: z.number().int().min(1).max(5),
    estimatedMinutes: z.number().int().positive(),
    tools: z.array(z.string().min(1)).default([]),
    partIds: z.array(IdSchema).default([]),
    safety: z.array(z.string().min(1)).default([]),
    steps: z.array(ProcedureStepSchema).min(1),
    sources: z.array(SourceSchema.shape.id).default([]),
    review: ReviewSchema,
  })
  .strict();

export const ProcedureListSchema = z.array(ProcedureSchema).min(1);

export type Procedure = z.infer<typeof ProcedureSchema>;
export type ProcedureStep = z.infer<typeof ProcedureStepSchema>;
