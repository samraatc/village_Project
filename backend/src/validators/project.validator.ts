import { z } from "zod";
import { PROJECT_CATEGORY, PROJECT_STATUS } from "../constants/enums";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

/** Strip empty strings, null, NaN before further parsing — useful for optional numeric fields posted from web forms. */
const emptyToUndefined = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((v) => {
    if (v === "" || v === null) return undefined;
    if (typeof v === "number" && Number.isNaN(v)) return undefined;
    return v;
  }, schema);

const optionalNumber = (opts?: { min?: number; max?: number }) =>
  emptyToUndefined(
    z.coerce
      .number()
      .pipe(
        opts?.min !== undefined
          ? opts?.max !== undefined
            ? z.number().min(opts.min).max(opts.max)
            : z.number().min(opts.min)
          : z.number()
      )
      .optional()
  );

const optionalString = (max?: number) =>
  emptyToUndefined(z.string().max(max ?? 10_000).optional());

export const createProjectSchema = z.object({
  title: z.string().min(3).max(200),
  summary: optionalString(400),
  description: z.string().min(10),
  category: z.enum(Object.values(PROJECT_CATEGORY) as [string, ...string[]]),
  status: emptyToUndefined(
    z.enum(Object.values(PROJECT_STATUS) as [string, ...string[]]).optional()
  ),
  progress: optionalNumber({ min: 0, max: 100 }),
  budget: optionalNumber({ min: 0 }),
  spent: optionalNumber({ min: 0 }),
  fundingSource: optionalString(),
  startDate: emptyToUndefined(z.coerce.date().optional()),
  endDate: emptyToUndefined(z.coerce.date().optional()),
  expectedCompletionDate: emptyToUndefined(z.coerce.date().optional()),
  location: z
    .object({
      name: optionalString(),
      latitude: optionalNumber(),
      longitude: optionalNumber(),
    })
    .optional(),
  tags: z.array(z.string()).optional(),
  isPublic: z.coerce.boolean().optional(),
  isFeatured: z.coerce.boolean().optional(),
});

export const updateProjectSchema = createProjectSchema.partial();

export const projectQuerySchema = z.object({
  page: optionalNumber({ min: 1 }),
  limit: optionalNumber({ min: 1, max: 100 }),
  sort: optionalString(),
  search: optionalString(),
  category: optionalString(),
  status: optionalString(),
  isFeatured: z.coerce.boolean().optional(),
  tags: optionalString(),
});

export const idParamSchema = z.object({
  id: z.string().regex(objectIdRegex, "Invalid id"),
});

export const slugParamSchema = z.object({
  slug: z.string().min(1),
});

export const milestoneSchema = z.object({
  title: z.string().min(1),
  description: optionalString(),
  dueDate: emptyToUndefined(z.coerce.date().optional()),
  status: z.enum(["pending", "completed"]).optional(),
});

export const projectUpdateSchema = z.object({
  title: z.string().min(1),
  message: z.string().min(1),
});
