import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/ApiResponse";
import { ApiError } from "../utils/ApiError";
import { parsePagination, buildMeta } from "../utils/pagination";
import { Announcement, IAnnouncement } from "../models/Announcement.model";
import { FilterQuery } from "mongoose";

export const announcementController = {
  publicList: asyncHandler(async (req: Request, res: Response) => {
    const pagination = parsePagination(req, { limit: 10, sort: "-isPinned -publishedAt" });
    const q: FilterQuery<IAnnouncement> = {
      isPublished: true,
      $or: [{ expiresAt: { $exists: false } }, { expiresAt: null }, { expiresAt: { $gte: new Date() } }],
    };
    if (req.query.type) q.type = req.query.type;
    if (req.query.priority) q.priority = req.query.priority;
    if (req.query.search) q.$text = { $search: String(req.query.search) };

    const [items, total] = await Promise.all([
      Announcement.find(q)
        .populate("author", "name avatar")
        .sort(pagination.sort)
        .skip(pagination.skip)
        .limit(pagination.limit),
      Announcement.countDocuments(q),
    ]);
    ApiResponse.ok(res, items, "Announcements", buildMeta(total, pagination));
  }),

  adminList: asyncHandler(async (req: Request, res: Response) => {
    const pagination = parsePagination(req, { limit: 20, sort: "-createdAt" });
    const q: FilterQuery<IAnnouncement> = {};
    if (req.query.type) q.type = req.query.type;
    if (req.query.isPublished !== undefined) q.isPublished = req.query.isPublished === "true";
    const [items, total] = await Promise.all([
      Announcement.find(q)
        .populate("author", "name email")
        .sort(pagination.sort)
        .skip(pagination.skip)
        .limit(pagination.limit),
      Announcement.countDocuments(q),
    ]);
    ApiResponse.ok(res, items, "Announcements", buildMeta(total, pagination));
  }),

  getBySlug: asyncHandler(async (req: Request, res: Response) => {
    const a = await Announcement.findOneAndUpdate(
      { slug: req.params.slug },
      { $inc: { views: 1 } },
      { new: true }
    ).populate("author", "name avatar");
    if (!a) throw ApiError.notFound("Announcement not found");
    ApiResponse.ok(res, a, "Announcement");
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const doc = await Announcement.create({ ...req.body, author: req.user!.id });
    ApiResponse.created(res, doc, "Announcement created");
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const doc = await Announcement.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!doc) throw ApiError.notFound("Announcement not found");
    ApiResponse.ok(res, doc, "Announcement updated");
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    const doc = await Announcement.findByIdAndDelete(req.params.id);
    if (!doc) throw ApiError.notFound("Announcement not found");
    ApiResponse.ok(res, null, "Announcement deleted");
  }),
};
