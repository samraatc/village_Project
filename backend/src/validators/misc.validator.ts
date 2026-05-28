import { z } from "zod";
import { ANNOUNCEMENT_TYPE, UPDATE_REQUEST_STATUS } from "../constants/enums";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const idParamSchema = z.object({
  id: z.string().regex(objectIdRegex, "Invalid id"),
});

export const announcementSchema = z.object({
  title: z.string().min(3).max(200),
  content: z.string().min(5),
  type: z.enum(Object.values(ANNOUNCEMENT_TYPE) as [string, ...string[]]).optional(),
  priority: z.enum(["low", "normal", "high", "critical"]).optional(),
  isPinned: z.coerce.boolean().optional(),
  isPublished: z.coerce.boolean().optional(),
  expiresAt: z.coerce.date().optional(),
});

export const blogSchema = z.object({
  title: z.string().min(3).max(220),
  excerpt: z.string().max(400).optional(),
  content: z.string().min(10),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  status: z.enum(["draft", "published", "archived"]).optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
});

export const commentSchema = z.object({
  content: z.string().min(1).max(2000),
  project: z.string().regex(objectIdRegex).optional(),
  blog: z.string().regex(objectIdRegex).optional(),
  announcement: z.string().regex(objectIdRegex).optional(),
  parent: z.string().regex(objectIdRegex).optional(),
});

export const updateRequestSchema = z.object({
  type: z.enum(["correction", "wrong_data", "local_news", "project_update", "other"]),
  title: z.string().min(3).max(200),
  description: z.string().min(5).max(4000),
  targetProject: z.string().regex(objectIdRegex).optional(),
});

export const reviewUpdateRequestSchema = z.object({
  status: z.enum(Object.values(UPDATE_REQUEST_STATUS) as [string, ...string[]]),
  reviewNotes: z.string().optional(),
});

export const transparencyReportSchema = z.object({
  title: z.string().min(3).max(200),
  period: z.object({
    from: z.coerce.date(),
    to: z.coerce.date(),
  }),
  summary: z.string().optional(),
  totalFunding: z.coerce.number().min(0).optional(),
  totalSpent: z.coerce.number().min(0).optional(),
  breakdown: z
    .array(
      z.object({
        category: z.string(),
        amount: z.coerce.number().min(0),
        note: z.string().optional(),
      })
    )
    .optional(),
  highlights: z.array(z.string()).optional(),
  isPublished: z.coerce.boolean().optional(),
});

export const settingsSchema = z.object({
  villageName: z.string().min(2).optional(),
  villageTagline: z.string().optional(),
  description: z.string().optional(),
  district: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  pincode: z.string().optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().optional(),
  officeAddress: z.string().optional(),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
  primaryColor: z.string().optional(),
  socials: z
    .object({
      facebook: z.string().optional(),
      twitter: z.string().optional(),
      instagram: z.string().optional(),
      youtube: z.string().optional(),
    })
    .optional(),
  seo: z
    .object({
      metaTitle: z.string().optional(),
      metaDescription: z.string().optional(),
      keywords: z.array(z.string()).optional(),
      ogImage: z.string().optional(),
    })
    .optional(),
  features: z
    .object({
      commentsEnabled: z.boolean().optional(),
      updateRequestsEnabled: z.boolean().optional(),
      publicContributionsEnabled: z.boolean().optional(),
    })
    .optional(),
});

export const userUpdateSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  phone: z.string().optional(),
  role: z.enum(["super_admin", "admin", "editor", "user"]).optional(),
  isActive: z.boolean().optional(),
  isVerified: z.boolean().optional(),
});
