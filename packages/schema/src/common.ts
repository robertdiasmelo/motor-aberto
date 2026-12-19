import { z } from "zod";

export const IdSchema = z
  .string()
  .min(1)
  .regex(/^[a-z0-9][a-z0-9._-]*$/, "ID deve usar minúsculas, números, ponto, hífen ou underscore");

export const SlugSchema = z
  .string()
  .min(1)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug deve ser kebab-case");

/** URLs externas exibidas como links no app: apenas http(s), nunca javascript:/data:. */
export const HttpUrlSchema = z
  .string()
  .min(1)
  .refine((value) => {
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }, "URL deve usar http:// ou https://");

export const SourceTypeSchema = z.enum([
  "manual",
  "catalog",
  "web",
  "photo",
  "video",
  "measurement",
  "interview",
  "other",
]);

export const SourceSchema = z
  .object({
    id: IdSchema,
    type: SourceTypeSchema,
    title: z.string().min(1),
    url: HttpUrlSchema.optional(),
    page: z.string().min(1).optional(),
    accessedAt: z.string().min(1).optional(),
    license: z.string().min(1).optional(),
    notes: z.string().min(1).optional(),
  })
  .strict();

export const SourceListSchema = z.array(SourceSchema).min(1);

export const ReviewStatusSchema = z.enum(["draft", "reviewed", "verified"]);

export const ReviewSchema = z
  .object({
    status: ReviewStatusSchema,
    reviewer: z.string().min(1).optional(),
    reviewedAt: z.string().min(1).optional(),
    notes: z.string().min(1).optional(),
  })
  .strict();

export const ConfidenceSchema = z.enum(["low", "medium", "high"]);

/** Status de um dado técnico ou kit: conferido em fonte ou pendente de conferência. */
export const DataStatusSchema = z.enum(["reviewed", "to-confirm"]);

/** Aplicação da peça/kit à unidade: padrão, opcional ou confirmar no veículo. */
export const ApplicabilitySchema = z
  .object({
    status: z.enum(["standard", "optional", "to-confirm"]),
    note: z.string().min(1).optional(),
  })
  .strict();

export const MeasurementSchema = z
  .object({
    value: z.number(),
    unit: z.enum([
      "Nm",
      "kgfm",
      "mm",
      "cm",
      "cm3",
      "L",
      "ml",
      "cv",
      "rpm",
      "bar",
      "psi",
      "V",
      "A",
      "ohm",
      "°C",
    ]),
    notes: z.string().min(1).optional(),
  })
  .strict();

/** URLs de mídia: http(s) ou caminho local seguro para ilustrações do app. */
export const MediaUrlSchema = z
  .string()
  .min(1)
  .refine((value) => {
    if (value.startsWith("//") || value.includes("..")) {
      return false;
    }
    if (/^\/[a-z0-9][a-z0-9/_.-]*\.(svg|png|webp|jpg)$/i.test(value)) {
      return !value.includes("//");
    }
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }, "URL de mídia deve usar http(s) ou um caminho local seguro (/...)");

export const MediaSchema = z
  .object({
    id: IdSchema,
    type: z.enum(["image", "diagram", "video", "model3d"]),
    url: MediaUrlSchema,
    alt: z.string().min(1),
    credit: z.string().min(1).optional(),
    license: z.string().min(1).optional(),
  })
  .strict();

export type Source = z.infer<typeof SourceSchema>;
export type Review = z.infer<typeof ReviewSchema>;
export type Measurement = z.infer<typeof MeasurementSchema>;
export type Media = z.infer<typeof MediaSchema>;
export type Confidence = z.infer<typeof ConfidenceSchema>;
export type DataStatus = z.infer<typeof DataStatusSchema>;
export type Applicability = z.infer<typeof ApplicabilitySchema>;
