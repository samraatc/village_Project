import { Request, Response } from "express";
import { FilterQuery } from "mongoose";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/ApiResponse";
import { ApiError } from "../utils/ApiError";
import { parsePagination, buildMeta } from "../utils/pagination";
import { Gallery, IGalleryItem } from "../models/Gallery.model";

export const galleryController = {
  publicList: asyncHandler(async (req: Request, res: Response) => {
    const pagination = parsePagination(req, { limit: 24, sort: "-createdAt" });
    const q: FilterQuery<IGalleryItem> = { isPublished: true };
    if (req.query.album) q.album = req.query.album;
    if (req.query.project) q.project = req.query.project;
    if (req.query.type) q.type = req.query.type;
    const [items, total] = await Promise.all([
      Gallery.find(q).sort(pagination.sort).skip(pagination.skip).limit(pagination.limit),
      Gallery.countDocuments(q),
    ]);
    ApiResponse.ok(res, items, "Gallery", buildMeta(total, pagination));
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const item = await Gallery.create({ ...req.body, uploadedBy: req.user!.id });
    ApiResponse.created(res, item, "Uploaded");
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const item = await Gallery.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) throw ApiError.notFound("Item not found");
    ApiResponse.ok(res, item, "Updated");
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    const item = await Gallery.findByIdAndDelete(req.params.id);
    if (!item) throw ApiError.notFound("Item not found");
    ApiResponse.ok(res, null, "Deleted");
  }),
};
