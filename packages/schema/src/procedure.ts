import { z } from "zod";
import { IdSchema, MeasurementSchema, ReviewSchema, SlugSchema, SourceSchema } from "./common.js";

export const ProcedureDecisionKindSchema = z.enum([
  "tool",
  "torque",
  "order",
  "verification",
  "safety",
]);

export const ProcedureDecisionOptionSchema = z
  .object({
    id: IdSchema,
    text: z.string().min(1),
    correct: z.boolean(),
    misconception: z.string().min(1).optional(),
    feedback: z.string().min(1),
    /** Consequência prática de escolher esta opção (obrigatória em distratores). */
    consequence: z.string().min(1).optional(),
    contentRefs: z.array(IdSchema).default([]),
    sourceIds: z.array(SourceSchema.shape.id).default([]),
  })
  .strict();

export const ProcedureDecisionSchema = z
  .object({
    id: IdSchema,
    kind: ProcedureDecisionKindSchema,
    prompt: z.string().min(1),
    options: z.array(ProcedureDecisionOptionSchema).min(3).max(4),
    explanation: z.string().min(1),
    skillIds: z.array(IdSchema).min(1),
    sourceIds: z.array(SourceSchema.shape.id).default([]),
  })
  .strict();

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
    decisions: z.array(ProcedureDecisionSchema).default([]),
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
export type ProcedureDecision = z.infer<typeof ProcedureDecisionSchema>;
export type ProcedureDecisionOption = z.infer<typeof ProcedureDecisionOptionSchema>;
export type ProcedureDecisionKind = z.infer<typeof ProcedureDecisionKindSchema>;
