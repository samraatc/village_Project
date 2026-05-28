import { Request, Response } from "express";
import { FilterQuery } from "mongoose";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/ApiResponse";
import { ApiError } from "../utils/ApiError";
import { parsePagination, buildMeta } from "../utils/pagination";
import { TransparencyReport, ITransparencyReport } from "../models/TransparencyReport.model";

export const transparencyController = {
  publicList: asyncHandler(async (req: Request, res: Response) => {
    const pagination = parsePagination(req, { limit: 12, sort: "-publishedAt" });
    const q: FilterQuery<ITransparencyReport> = { isPublished: true };
    const [items, total] = await Promise.all([
      TransparencyReport.find(q).sort(pagination.sort).skip(pagination.skip).limit(pagination.limit),
      TransparencyReport.countDocuments(q),
    ]);
    ApiResponse.ok(res, items, "Transparency reports", buildMeta(total, pagination));
  }),

  adminList: asyncHandler(async (req: Request, res: Response) => {
    const pagination = parsePagination(req, { limit: 20, sort: "-createdAt" });
    const [items, total] = await Promise.all([
      TransparencyReport.find().sort(pagination.sort).skip(pagination.skip).limit(pagination.limit),
      TransparencyReport.countDocuments(),
    ]);
    ApiResponse.ok(res, items, "Transparency reports", buildMeta(total, pagination));
  }),

  getBySlug: asyncHandler(async (req: Request, res: Response) => {
    const r = await TransparencyReport.findOne({ slug: req.params.slug });
    if (!r) throw ApiError.notFound("Report not found");
    ApiResponse.ok(res, r, "Report");
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const r = await TransparencyReport.create({
      ...req.body,
      publishedBy: req.user!.id,
      publishedAt: req.body.isPublished ? new Date() : undefined,
    });
    ApiResponse.created(res, r, "Report created");
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const payload = { ...req.body };
    if (payload.isPublished) payload.publishedAt = new Date();
    const r = await TransparencyReport.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    if (!r) throw ApiError.notFound("Report not found");
    ApiResponse.ok(res, r, "Report updated");
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    const r = await TransparencyReport.findByIdAndDelete(req.params.id);
    if (!r) throw ApiError.notFound("Report not found");
    ApiResponse.ok(res, null, "Report deleted");
  }),
};
