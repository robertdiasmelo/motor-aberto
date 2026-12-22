import { z } from "zod";
import { ConfidenceSchema, DataStatusSchema, IdSchema, SourceSchema } from "./common.js";

export const LearningItemKindSchema = z.enum([
  "evidence-reading",
  "next-test",
  "hypothesis-match",
  "cause-effect",
  "order",
  "measurement-spec",
  "safety-trap",
  "cross-system",
  "visual-3d",
  "procedure-decision",
  "case-step",
  "bench-safety",
  "bench-fastener",
  "bench-part",
  "explain-choice",
]);

export const LearningSkillSchema = z
  .object({
    id: IdSchema,
    systemId: IdSchema,
    title: z.string().min(1),
    description: z.string().min(1),
    prerequisiteIds: z.array(IdSchema).default([]),
  })
  .strict();

export const LearningSkillListSchema = z.array(LearningSkillSchema).min(1);

export const LearningEvidenceSchema = z
  .object({
    id: IdSchema,
    label: z.string().min(1),
    value: z.string().min(1),
    unit: z.string().min(1).optional(),
    sourceIds: z.array(SourceSchema.shape.id).default([]),
    status: DataStatusSchema.default("reviewed"),
  })
  .strict();

export const LearningOptionSchema = z
  .object({
    id: IdSchema,
    text: z.string().min(1),
    correct: z.boolean(),
    misconception: z.string().min(1).optional(),
    feedback: z.string().min(1),
    contentRefs: z.array(IdSchema).default([]),
    sourceIds: z.array(SourceSchema.shape.id).default([]),
  })
  .strict();

export const LearningItemSchema = z
  .object({
    id: IdSchema,
    vehicleId: IdSchema,
    systemId: IdSchema,
    kind: LearningItemKindSchema,
    skillIds: z.array(IdSchema).min(1),
    difficulty: z.number().int().min(1).max(5),
    prompt: z.string().min(1),
    context: z.string().min(1).optional(),
    evidence: z.array(LearningEvidenceSchema).default([]),
    options: z.array(LearningOptionSchema).min(3).max(4),
    explanation: z.string().min(1),
    sourceIds: z.array(SourceSchema.shape.id).min(1),
    status: z.enum(["draft", "reviewed", "verified"]),
    confidence: ConfidenceSchema,
    tags: z.array(z.string().min(1)).default([]),
  })
  .strict();

export const LearningItemListSchema = z.array(LearningItemSchema).min(1);

export type LearningItemKind = z.infer<typeof LearningItemKindSchema>;
export type LearningSkill = z.infer<typeof LearningSkillSchema>;
export type LearningEvidence = z.infer<typeof LearningEvidenceSchema>;
export type LearningOption = z.infer<typeof LearningOptionSchema>;
export type LearningItem = z.infer<typeof LearningItemSchema>;
