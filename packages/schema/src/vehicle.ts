import { z } from "zod";
import { IdSchema, ReviewSchema, SourceSchema } from "./common.js";

export const EngineSchema = z
  .object({
    code: z.string().min(1),
    family: z.string().min(1),
    displacementCc: z.number().int().positive(),
    cylinders: z.number().int().positive(),
    valves: z.number().int().positive(),
    aspiration: z.enum(["natural", "turbo", "supercharged"]),
    induction: z.string().min(1),
    powerCv: z.number().positive(),
    torqueKgm: z.number().positive().optional(),
    fuel: z.enum(["gasolina", "etanol", "flex", "diesel"]),
  })
  .strict();

export const DimensionsSchema = z
  .object({
    lengthMm: z.number().int().positive(),
    widthMm: z.number().int().positive(),
    heightMm: z.number().int().positive(),
    wheelbaseMm: z.number().int().positive(),
    frontTrackMm: z.number().int().positive().optional(),
    rearTrackMm: z.number().int().positive().optional(),
    groundClearanceMm: z.number().int().positive().optional(),
    weightKg: z.number().positive().optional(),
  })
  .strict();

export const WheelsSchema = z
  .object({
    tire: z.string().min(1),
    rim: z.string().min(1).optional(),
    tireWidthMm: z.number().positive().optional(),
    tireDiameterMm: z.number().positive().optional(),
    rimDiameterMm: z.number().positive().optional(),
    boltPattern: z.string().min(1).optional(),
    centerBoreMm: z.number().positive().optional(),
  })
  .strict();

export const SuspensionSchema = z
  .object({
    front: z.string().min(1),
    rear: z.string().min(1),
  })
  .strict();

export const BrakesSchema = z
  .object({
    front: z.string().min(1),
    rear: z.string().min(1),
  })
  .strict();

export const VehicleSchema = z
  .object({
    id: IdSchema,
    make: z.string().min(1),
    model: z.string().min(1),
    generation: z.string().min(1),
    nickname: z.string().min(1).optional(),
    year: z.number().int().min(1900),
    modelYear: z.number().int().min(1900),
    trim: z.string().min(1),
    market: z.string().min(2),
    bodyStyle: z.enum(["hatch", "sedan", "pickup", "suv", "van", "wagon"]),
    doors: z.number().int().min(2).max(5),
    color: z.string().min(1),
    fuel: z.enum(["gasolina", "etanol", "flex", "diesel"]),
    transmission: z.string().min(1),
    drivetrain: z.enum(["FWD", "RWD", "AWD", "4WD"]),
    engine: EngineSchema,
    dimensions: DimensionsSchema.optional(),
    wheels: WheelsSchema.optional(),
    suspension: SuspensionSchema.optional(),
    brakes: BrakesSchema.optional(),
    notes: z.array(z.string().min(1)).default([]),
    sources: z.array(SourceSchema.shape.id).default([]),
    review: ReviewSchema,
  })
  .strict();

export type Vehicle = z.infer<typeof VehicleSchema>;
export type Engine = z.infer<typeof EngineSchema>;
