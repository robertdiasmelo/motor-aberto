import { z } from "zod";
import { IdSchema, ReviewSchema, SourceSchema } from "./common.js";

export const PowertrainTypeSchema = z.enum(["combustion", "hybrid", "electric"]);

export const VehicleFuelSchema = z.enum([
  "gasolina",
  "etanol",
  "flex",
  "diesel",
  "gas_natural",
  "hidrogenio",
  "eletricidade",
]);

export const FuelSystemSchema = z.enum([
  "carburetor",
  "single_point_injection",
  "multi_point_injection",
  "direct_injection",
  "other",
]);

export const EngineSchema = z
  .object({
    code: z.string().min(1),
    family: z.string().min(1),
    displacementCc: z.number().int().positive(),
    cylinders: z.number().int().positive(),
    valves: z.number().int().positive(),
    aspiration: z.enum(["natural", "turbo", "supercharged"]),
    fuelSystem: FuelSystemSchema,
    induction: z.string().min(1),
    powerCv: z.number().positive(),
    torqueKgm: z.number().positive().optional(),
    fuel: VehicleFuelSchema.exclude(["eletricidade"]),
  })
  .strict();

export const ElectricMotorSchema = z
  .object({
    type: z.enum(["permanent_magnet", "induction", "other"]).optional(),
    count: z.number().int().positive().default(1),
    powerKw: z.number().positive(),
    torqueNm: z.number().positive().optional(),
    voltageV: z.number().positive().optional(),
  })
  .strict();

export const BatterySchema = z
  .object({
    chemistry: z.string().min(1),
    capacityKwh: z.number().positive(),
    nominalVoltageV: z.number().positive().optional(),
    notes: z.string().min(1).optional(),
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
    fuel: VehicleFuelSchema,
    powertrain: PowertrainTypeSchema.default("combustion"),
    transmission: z.string().min(1),
    drivetrain: z.enum(["FWD", "RWD", "AWD", "4WD"]),
    engine: EngineSchema.optional(),
    electricMotor: ElectricMotorSchema.optional(),
    battery: BatterySchema.optional(),
    dimensions: DimensionsSchema.optional(),
    wheels: WheelsSchema.optional(),
    suspension: SuspensionSchema.optional(),
    brakes: BrakesSchema.optional(),
    notes: z.array(z.string().min(1)).default([]),
    sources: z.array(SourceSchema.shape.id).default([]),
    review: ReviewSchema,
  })
  .strict()
  .superRefine((vehicle, ctx) => {
    const needsEngine = vehicle.powertrain !== "electric";
    const needsElectric = vehicle.powertrain !== "combustion";

    if (needsEngine && !vehicle.engine) {
      ctx.addIssue({
        code: "custom",
        path: ["engine"],
        message: "Veículos a combustão ou híbridos precisam declarar engine.",
      });
    }
    if (!needsEngine && vehicle.engine) {
      ctx.addIssue({
        code: "custom",
        path: ["engine"],
        message: "Veículo elétrico não deve declarar engine.",
      });
    }

    if (needsElectric && !vehicle.electricMotor) {
      ctx.addIssue({
        code: "custom",
        path: ["electricMotor"],
        message: "Veículos híbridos ou elétricos precisam declarar electricMotor.",
      });
    }
    if (!needsElectric && vehicle.electricMotor) {
      ctx.addIssue({
        code: "custom",
        path: ["electricMotor"],
        message: "Veículo a combustão não deve declarar electricMotor.",
      });
    }

    if (needsElectric && !vehicle.battery) {
      ctx.addIssue({
        code: "custom",
        path: ["battery"],
        message: "Veículos híbridos ou elétricos precisam declarar battery.",
      });
    }
    if (!needsElectric && vehicle.battery) {
      ctx.addIssue({
        code: "custom",
        path: ["battery"],
        message: "Veículo a combustão não deve declarar battery de tração.",
      });
    }

    if (vehicle.powertrain === "electric" && vehicle.fuel !== "eletricidade") {
      ctx.addIssue({
        code: "custom",
        path: ["fuel"],
        message: 'Veículo elétrico deve usar fuel "eletricidade".',
      });
    }
    if (vehicle.powertrain !== "electric" && vehicle.fuel === "eletricidade") {
      ctx.addIssue({
        code: "custom",
        path: ["fuel"],
        message: 'Somente veículo elétrico pode usar fuel "eletricidade".',
      });
    }
  });

/** Slot do catálogo para um veículo que ainda será produzido. */
export const PlannedVehicleSchema = z
  .object({
    id: IdSchema,
    title: z.string().min(1),
    era: z.string().min(1),
    powertrain: PowertrainTypeSchema,
    fuel: VehicleFuelSchema,
    fuelSystem: FuelSystemSchema.optional(),
    headline: z.string().min(1),
    learningFocus: z.array(z.string().min(1)).min(1),
    status: z.enum(["planned", "in_progress"]).default("planned"),
  })
  .strict();

/** Manifesto da coleção: ordem dos veículos ativos + laboratórios planejados. */
export const VehicleCatalogManifestSchema = z
  .object({
    defaultVehicleId: IdSchema,
    featured: z.array(IdSchema).min(1),
    planned: z.array(PlannedVehicleSchema).default([]),
  })
  .strict()
  .superRefine((manifest, ctx) => {
    if (!manifest.featured.includes(manifest.defaultVehicleId)) {
      ctx.addIssue({
        code: "custom",
        path: ["defaultVehicleId"],
        message: "defaultVehicleId precisa estar em featured.",
      });
    }
    const active = new Set(manifest.featured);
    for (const [index, planned] of manifest.planned.entries()) {
      if (active.has(planned.id)) {
        ctx.addIssue({
          code: "custom",
          path: ["planned", index, "id"],
          message: `"${planned.id}" não pode ser ativo e planejado ao mesmo tempo.`,
        });
      }
    }
  });

export type Vehicle = z.infer<typeof VehicleSchema>;
export type Engine = z.infer<typeof EngineSchema>;
export type ElectricMotor = z.infer<typeof ElectricMotorSchema>;
export type Battery = z.infer<typeof BatterySchema>;
export type PowertrainType = z.infer<typeof PowertrainTypeSchema>;
export type VehicleFuel = z.infer<typeof VehicleFuelSchema>;
export type FuelSystem = z.infer<typeof FuelSystemSchema>;
export type PlannedVehicle = z.infer<typeof PlannedVehicleSchema>;
export type VehicleCatalogManifest = z.infer<typeof VehicleCatalogManifestSchema>;
