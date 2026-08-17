import { z } from "zod";

export const announcementCreateSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(4000),
  price: z.number().positive(),
  category: z.enum(["sale", "service", "job", "other"]),
});

export const announcementUpdateSchema = z
  .object({
    title: z.string().trim().min(3).max(120).optional(),
    description: z.string().trim().min(10).max(4000).optional(),
    price: z.number().positive().optional(),
    category: z.enum(["sale", "service", "job", "other"]).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided",
    path: [],
  });

export const announcementQuerySchema = z.object({
  search: z
    .string()
    .optional()
    .transform((value) => value?.trim() || undefined),
  sort: z.enum(["newest", "oldest"]).optional(),
  page: z.coerce.number().int().positive().optional().default(1),
});

export const announcementParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});
