import { z } from "zod";
import {
  ApplicabilitySchema,
  ConfidenceSchema,
  DataStatusSchema,
  IdSchema,
  MediaSchema,
  ReviewSchema,
  SlugSchema,
  SourceSchema,
} from "./common.js";

export const PartKindSchema = z.enum([
  "structural",
  "fastener",
  "seal",
  "gasket",
  "bearing",
  "bushing",
  "rotating",
  "valve",
  "spring",
  "belt",
  "pulley",
  "pump",
  "filter",
  "hose",
  "pipe",
  "electrical",
  "battery",
  "electric_motor",
  "inverter",
  "controller",
  "sensor",
  "actuator",
  "bracket",
  "mount",
  "other",
]);

export const PartBeginnerSchema = z
  .object({
    description: z.string().min(1),
    analogy: z.string().min(1).optional(),
  })
  .strict();

/** Dado técnico estruturado (torque, folga, medida, capacidade) com fonte e status. */
export const TechnicalFactSchema = z
  .object({
    id: IdSchema,
    label: z.string().min(1),
    value: z.string().min(1),
    unit: z.string().min(1).optional(),
    note: z.string().min(1).optional(),
    sources: z.array(SourceSchema.shape.id).default([]),
    confidence: ConfidenceSchema,
    status: DataStatusSchema,
  })
  .strict();

export const KitTypeSchema = z.enum([
  "fastener",
  "seal",
  "gasket",
  "clamp",
  "clip",
  "bushing",
  "mount",
  "pulley",
  "hose",
  "filter",
  "electrical",
  "bulb",
  "fuse",
  "consumable",
  "other",
]);

/** Micro-peça dentro de um kit (parafuso, abraçadeira, anel, presilha...). */
export const KitItemSchema = z
  .object({
    id: IdSchema,
    name: z.string().min(1),
    quantity: z.number().int().positive().default(1),
    specification: z.string().min(1).optional(),
    position: z.string().min(1).optional(),
    torque: z.string().min(1).optional(),
    oemNumbers: z.array(z.string().min(1)).default([]),
    note: z.string().min(1).optional(),
    sources: z.array(SourceSchema.shape.id).default([]),
    status: DataStatusSchema,
  })
  .strict();

/** Kit de fixação/vedação/micro-peças vinculado à peça-mãe. */
export const KitSchema = z
  .object({
    id: IdSchema,
    name: z.string().min(1),
    type: KitTypeSchema,
    description: z.string().min(1).optional(),
    items: z.array(KitItemSchema).min(1),
    sources: z.array(SourceSchema.shape.id).default([]),
    status: DataStatusSchema,
    applicability: ApplicabilitySchema.optional(),
  })
  .strict();

export const PartSchema = z
  .object({
    id: IdSchema,
    systemId: IdSchema,
    assemblyId: IdSchema,
    kind: PartKindSchema.default("other"),
    /** Conteúdo Nível 2/oficina: só aparece no catálogo quando a densidade Oficina está ativa. */
    workshopOnly: z.boolean().optional(),
    name: z.string().min(1),
    slug: SlugSchema,
    aliases: z.array(z.string().min(1)).default([]),
    function: z.string().min(1),
    beginner: PartBeginnerSchema.optional(),
    location: z.string().min(1),
    material: z.string().min(1).optional(),
    oemNumbers: z.array(z.string().min(1)).default([]),
    serviceNotes: z.array(z.string().min(1)).default([]),
    tools: z.array(z.string().min(1)).default([]),
    warnings: z.array(z.string().min(1)).default([]),
    difficulty: z.number().int().min(1).max(5).optional(),
    media: z.array(MediaSchema).default([]),
    sources: z.array(SourceSchema.shape.id).default([]),
    technicalFacts: z.array(TechnicalFactSchema).default([]),
    kits: z.array(KitSchema).default([]),
    applicability: ApplicabilitySchema.optional(),
    review: ReviewSchema,
    confidence: ConfidenceSchema,
    tags: z.array(z.string().min(1)).default([]),
  })
  .strict();

export const PartListSchema = z.array(PartSchema).min(1);

export type Part = z.infer<typeof PartSchema>;
export type PartBeginner = z.infer<typeof PartBeginnerSchema>;
export type PartKind = z.infer<typeof PartKindSchema>;
export type TechnicalFact = z.infer<typeof TechnicalFactSchema>;
export type KitType = z.infer<typeof KitTypeSchema>;
export type KitItem = z.infer<typeof KitItemSchema>;
export type Kit = z.infer<typeof KitSchema>;
