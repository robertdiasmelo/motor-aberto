import { z } from "zod";
import { IdSchema, ReviewSchema, SlugSchema, SourceSchema } from "./common.js";

export const DiagnosticCheckSchema = z
  .object({
    id: IdSchema,
    order: z.number().int().positive(),
    title: z.string().min(1),
    test: z.string().min(1),
    expected: z.string().min(1),
    ifFailed: z.string().min(1),
    partIds: z.array(IdSchema).default([]),
    tools: z.array(z.string().min(1)).default([]),
    warning: z.string().min(1).optional(),
  })
  .strict();

export const DiagnosticSchema = z
  .object({
    id: IdSchema,
    vehicleId: IdSchema,
    systemId: IdSchema,
    title: z.string().min(1),
    slug: SlugSchema,
    symptom: z.string().min(1),
    summary: z.string().min(1),
    urgency: z.enum(["low", "medium", "high"]).default("medium"),
    order: z.number().int().nonnegative(),
    checks: z.array(DiagnosticCheckSchema).min(1),
    conclusion: z.string().min(1),
    sources: z.array(SourceSchema.shape.id).default([]),
    review: ReviewSchema,
  })
  .strict();

export const DiagnosticListSchema = z.array(DiagnosticSchema).min(1);

export type Diagnostic = z.infer<typeof DiagnosticSchema>;
export type DiagnosticCheck = z.infer<typeof DiagnosticCheckSchema>;
