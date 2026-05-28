import { Request, Response } from "express";
import { FilterQuery } from "mongoose";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/ApiResponse";
import { ApiError } from "../utils/ApiError";
import { parsePagination, buildMeta } from "../utils/pagination";
import { UpdateRequest, IUpdateRequest } from "../models/UpdateRequest.model";
import { UPDATE_REQUEST_STATUS } from "../constants/enums";

export const updateRequestController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const pagination = parsePagination(req, { limit: 15, sort: "-createdAt" });
    const q: FilterQuery<IUpdateRequest> = {};
    if (req.query.status) q.status = req.query.status;
    if (req.query.type) q.type = req.query.type;
    const [items, total] = await Promise.all([
      UpdateRequest.find(q)
        .populate("submittedBy", "name email")
        .populate("targetProject", "title slug")
        .sort(pagination.sort)
        .skip(pagination.skip)
        .limit(pagination.limit),
      UpdateRequest.countDocuments(q),
    ]);
    ApiResponse.ok(res, items, "Update requests", buildMeta(total, pagination));
  }),

  mine: asyncHandler(async (req: Request, res: Response) => {
    const pagination = parsePagination(req, { limit: 15, sort: "-createdAt" });
    const q = { submittedBy: req.user!.id };
    const [items, total] = await Promise.all([
      UpdateRequest.find(q)
        .populate("targetProject", "title slug")
        .sort(pagination.sort)
        .skip(pagination.skip)
        .limit(pagination.limit),
      UpdateRequest.countDocuments(q),
    ]);
    ApiResponse.ok(res, items, "My update requests", buildMeta(total, pagination));
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const doc = await UpdateRequest.create({ ...req.body, submittedBy: req.user!.id });
    ApiResponse.created(res, doc, "Update request submitted");
  }),

  review: asyncHandler(async (req: Request, res: Response) => {
    const { status, reviewNotes } = req.body;
    if (!Object.values(UPDATE_REQUEST_STATUS).includes(status as never))
      throw ApiError.badRequest("Invalid status");
    const doc = await UpdateRequest.findByIdAndUpdate(
      req.params.id,
      { status, reviewNotes, reviewedAt: new Date(), reviewedBy: req.user!.id },
      { new: true }
    );
    if (!doc) throw ApiError.notFound("Request not found");
    ApiResponse.ok(res, doc, "Request reviewed");
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    const doc = await UpdateRequest.findByIdAndDelete(req.params.id);
    if (!doc) throw ApiError.notFound("Request not found");
    ApiResponse.ok(res, null, "Request deleted");
  }),
};
