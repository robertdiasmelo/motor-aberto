import { z } from "zod";
import { IdSchema, SlugSchema } from "./common.js";

export const GuidedPathActionKindSchema = z.enum([
  "part",
  "system3d",
  "procedure",
  "diagnostic",
  "quiz",
]);

export const GuidedPathActionSchema = z
  .object({
    label: z.string().min(1),
    kind: GuidedPathActionKindSchema,
    targetId: IdSchema.optional(),
  })
  .strict()
  .superRefine((action, ctx) => {
    if (
      (action.kind === "part" || action.kind === "procedure" || action.kind === "diagnostic") &&
      !action.targetId
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["targetId"],
        message: "Ação de peça, procedimento ou diagnóstico precisa de targetId.",
      });
    }
    if (action.kind === "quiz" && action.targetId) {
      ctx.addIssue({
        code: "custom",
        path: ["targetId"],
        message: "Ação de quiz não deve declarar targetId.",
      });
    }
  });

export const GuidedPathStepSchema = z
  .object({
    id: IdSchema,
    order: z.number().int().positive(),
    level: z.number().int().min(1).max(3),
    levelLabel: z.string().min(1),
    title: z.string().min(1),
    slug: SlugSchema,
    summary: z.string().min(1),
    readMinutes: z.number().int().positive(),
    explanation: z.array(z.string().min(1)).min(1),
    analogy: z.string().min(1).optional(),
    goals: z.array(z.string().min(1)).min(1),
    checkpoint: z.string().min(1),
    /** Resposta modelo exibida em “Ver uma boa resposta” (autoavaliação). */
    modelAnswer: z.string().min(1).optional(),
    /** Itens curados que provam a aprendizagem da missão (1–2). */
    practiceItemIds: z.array(IdSchema).max(2).default([]),
    actions: z.array(GuidedPathActionSchema).default([]),
  })
  .strict();

export const GuidedPathSchema = z
  .object({
    vehicleId: IdSchema,
    title: z.string().min(1),
    introduction: z.string().min(1),
    steps: z.array(GuidedPathStepSchema).min(1),
  })
  .strict();

export type GuidedPathAction = z.infer<typeof GuidedPathActionSchema>;
export type GuidedPathStep = z.infer<typeof GuidedPathStepSchema>;
export type GuidedPath = z.infer<typeof GuidedPathSchema>;
