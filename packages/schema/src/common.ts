import { z } from "zod";

export const IdSchema = z
  .string()
  .min(1)
  .regex(/^[a-z0-9][a-z0-9._-]*$/, "ID deve usar minúsculas, números, ponto, hífen ou underscore");

export const SlugSchema = z
  .string()
  .min(1)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug deve ser kebab-case");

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
    url: z.string().min(1).optional(),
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

export const MediaSchema = z
  .object({
    id: IdSchema,
    type: z.enum(["image", "diagram", "video", "model3d"]),
    url: z.string().min(1),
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
