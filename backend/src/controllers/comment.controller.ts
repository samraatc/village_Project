import { Request, Response } from "express";
import { FilterQuery } from "mongoose";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/ApiResponse";
import { ApiError } from "../utils/ApiError";
import { parsePagination, buildMeta } from "../utils/pagination";
import { Comment, IComment } from "../models/Comment.model";
import { COMMENT_STATUS } from "../constants/enums";

export const commentController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const pagination = parsePagination(req, { limit: 20, sort: "-createdAt" });
    const q: FilterQuery<IComment> = {};
    if (req.query.project) q.project = req.query.project;
    if (req.query.blog) q.blog = req.query.blog;
    if (req.query.announcement) q.announcement = req.query.announcement;
    if (req.query.status) q.status = req.query.status;
    else q.status = COMMENT_STATUS.APPROVED;

    const [items, total] = await Promise.all([
      Comment.find(q)
        .populate("author", "name avatar role")
        .sort(pagination.sort)
        .skip(pagination.skip)
        .limit(pagination.limit),
      Comment.countDocuments(q),
    ]);
    ApiResponse.ok(res, items, "Comments", buildMeta(total, pagination));
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const comment = await Comment.create({
      ...req.body,
      author: req.user!.id,
      status: COMMENT_STATUS.PENDING,
    });
    ApiResponse.created(res, comment, "Comment submitted for review");
  }),

  moderate: asyncHandler(async (req: Request, res: Response) => {
    const { status } = req.body as { status: keyof typeof COMMENT_STATUS };
    if (!Object.values(COMMENT_STATUS).includes(status as never)) {
      throw ApiError.badRequest("Invalid status");
    }
    const comment = await Comment.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!comment) throw ApiError.notFound("Comment not found");
    ApiResponse.ok(res, comment, "Comment moderated");
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    const c = await Comment.findByIdAndDelete(req.params.id);
    if (!c) throw ApiError.notFound("Comment not found");
    ApiResponse.ok(res, null, "Comment deleted");
  }),

  toggleLike: asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const comment = await Comment.findById(req.params.id);
    if (!comment) throw ApiError.notFound("Comment not found");
    const idx = comment.likes.findIndex((id) => id.toString() === userId);
    if (idx >= 0) comment.likes.splice(idx, 1);
    else comment.likes.push(userId as never);
    await comment.save();
    ApiResponse.ok(res, comment, "Like toggled");
  }),

  report: asyncHandler(async (req: Request, res: Response) => {
    const comment = await Comment.findByIdAndUpdate(
      req.params.id,
      { $inc: { reportCount: 1 }, status: COMMENT_STATUS.FLAGGED },
      { new: true }
    );
    if (!comment) throw ApiError.notFound("Comment not found");
    ApiResponse.ok(res, comment, "Comment reported");
  }),
};
