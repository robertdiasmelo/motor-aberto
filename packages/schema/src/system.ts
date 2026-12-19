import { z } from "zod";
import { DataStatusSchema, IdSchema, SlugSchema, SourceSchema } from "./common.js";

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

/** Instância posicionada de uma peça-tipo dentro de uma montagem. */
export const OccurrenceSchema = z
  .object({
    id: IdSchema,
    assemblyId: IdSchema,
    partId: IdSchema,
    quantity: z.number().int().positive().default(1),
    nodeNames: z.array(z.string().min(1)).optional(),
  })
  .strict();

export const RelationTypeSchema = z.enum([
  "fastens",
  "sealsBetween",
  "matesWith",
  "connectsFluid",
  "connectsElectrical",
  "connectsMechanical",
]);

/** Relação mecânica entre ocorrências (fixação, vedação, encaixe ou conexão). */
export const RelationSchema = z
  .object({
    id: IdSchema,
    type: RelationTypeSchema,
    from: IdSchema,
    to: z.array(IdSchema).min(1),
    description: z.string().min(1).optional(),
  })
  .strict();

/** Insumo/capacidade do sistema (fluido, óleo, aditivo) — não é uma peça. */
export const FluidSpecSchema = z
  .object({
    id: IdSchema,
    name: z.string().min(1),
    capacity: z.string().min(1).optional(),
    specification: z.string().min(1),
    note: z.string().min(1).optional(),
    sources: z.array(SourceSchema.shape.id).default([]),
    status: DataStatusSchema,
  })
  .strict();

export const SystemSchema = z
  .object({
    id: IdSchema,
    vehicleId: IdSchema,
    name: z.string().min(1),
    slug: SlugSchema,
    description: z.string().min(1),
    order: z.number().int().nonnegative(),
    assemblies: z.array(AssemblySchema).min(1),
    occurrences: z.array(OccurrenceSchema).default([]),
    relations: z.array(RelationSchema).default([]),
    fluidSpecs: z.array(FluidSpecSchema).default([]),
  })
  .strict();

export const SystemListSchema = z.array(SystemSchema).min(1);

export type Assembly = z.infer<typeof AssemblySchema>;
export type System = z.infer<typeof SystemSchema>;
export type ExplodeVector = z.infer<typeof ExplodeVectorSchema>;
export type Occurrence = z.infer<typeof OccurrenceSchema>;
export type Relation = z.infer<typeof RelationSchema>;
export type RelationType = z.infer<typeof RelationTypeSchema>;
export type FluidSpec = z.infer<typeof FluidSpecSchema>;
