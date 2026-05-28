import { z } from "zod";
import { CONTRIBUTION_STATUS, CONTRIBUTION_TYPE } from "../constants/enums";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const emptyToUndefined = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((v) => {
    if (v === "" || v === null) return undefined;
    if (typeof v === "number" && Number.isNaN(v)) return undefined;
    return v;
  }, schema);

export const createContributionSchema = z.object({
  contributorName: z.string().min(2).max(200),
  contributorEmail: emptyToUndefined(z.string().email().optional()),
  contributorPhone: emptyToUndefined(z.string().optional()),
  type: z.enum(Object.values(CONTRIBUTION_TYPE) as [string, ...string[]]),
  amount: emptyToUndefined(z.coerce.number().min(0).optional()),
  currency: emptyToUndefined(z.string().length(3).optional()),
  inKindDescription: emptyToUndefined(z.string().optional()),
  purpose: emptyToUndefined(z.string().optional()),
  project: emptyToUndefined(z.string().regex(objectIdRegex).optional()),
  date: emptyToUndefined(z.coerce.date().optional()),
  status: emptyToUndefined(
    z.enum(Object.values(CONTRIBUTION_STATUS) as [string, ...string[]]).optional()
  ),
  notes: emptyToUndefined(z.string().optional()),
  isAnonymous: z.coerce.boolean().optional(),
  receipt: z
    .object({
      url: z.string().url(),
      publicId: z.string().optional(),
    })
    .optional(),
});

export const updateContributionSchema = createContributionSchema.partial();

/** Bulk import schema — validates a single row coming from Excel.
 *  Threshold-based requirement enforcement happens server-side in the service. */
export const bulkContributionRowSchema = z.object({
  contributorName: emptyToUndefined(z.string().min(1).max(200).optional()),
  contributorEmail: emptyToUndefined(z.string().email().optional()),
  contributorPhone: emptyToUndefined(z.string().optional()),
  type: emptyToUndefined(
    z.enum(Object.values(CONTRIBUTION_TYPE) as [string, ...string[]]).optional()
  ),
  amount: z.coerce.number().min(0),
  currency: emptyToUndefined(z.string().length(3).optional()),
  purpose: emptyToUndefined(z.string().optional()),
  notes: emptyToUndefined(z.string().optional()),
  project: emptyToUndefined(z.string().regex(objectIdRegex).optional()),
  date: emptyToUndefined(z.coerce.date().optional()),
  isAnonymous: z.coerce.boolean().optional(),
});

export const bulkContributionsSchema = z.object({
  rows: z.array(bulkContributionRowSchema).min(1).max(500),
});

export const contributionQuerySchema = z.object({
  page: emptyToUndefined(z.coerce.number().min(1).optional()),
  limit: emptyToUndefined(z.coerce.number().min(1).max(100).optional()),
  sort: emptyToUndefined(z.string().optional()),
  type: emptyToUndefined(z.string().optional()),
  status: emptyToUndefined(z.string().optional()),
  project: emptyToUndefined(z.string().optional()),
  from: emptyToUndefined(z.coerce.date().optional()),
  to: emptyToUndefined(z.coerce.date().optional()),
});
