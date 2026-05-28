import { Request, Response } from "express";
import { FilterQuery } from "mongoose";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/ApiResponse";
import { ApiError } from "../utils/ApiError";
import { parsePagination, buildMeta } from "../utils/pagination";
import { Blog, IBlog } from "../models/Blog.model";

export const blogController = {
  publicList: asyncHandler(async (req: Request, res: Response) => {
    const pagination = parsePagination(req, { limit: 9, sort: "-publishedAt" });
    const q: FilterQuery<IBlog> = { status: "published" };
    if (req.query.category) q.category = req.query.category;
    if (req.query.tag) q.tags = req.query.tag;
    if (req.query.search) q.$text = { $search: String(req.query.search) };
    const [items, total] = await Promise.all([
      Blog.find(q).populate("author", "name avatar").sort(pagination.sort).skip(pagination.skip).limit(pagination.limit),
      Blog.countDocuments(q),
    ]);
    ApiResponse.ok(res, items, "Blog posts", buildMeta(total, pagination));
  }),

  adminList: asyncHandler(async (req: Request, res: Response) => {
    const pagination = parsePagination(req, { limit: 20, sort: "-createdAt" });
    const q: FilterQuery<IBlog> = {};
    if (req.query.status) q.status = req.query.status;
    const [items, total] = await Promise.all([
      Blog.find(q).populate("author", "name email").sort(pagination.sort).skip(pagination.skip).limit(pagination.limit),
      Blog.countDocuments(q),
    ]);
    ApiResponse.ok(res, items, "Blog posts", buildMeta(total, pagination));
  }),

  getBySlug: asyncHandler(async (req: Request, res: Response) => {
    const post = await Blog.findOneAndUpdate(
      { slug: req.params.slug, status: "published" },
      { $inc: { views: 1 } },
      { new: true }
    ).populate("author", "name avatar");
    if (!post) throw ApiError.notFound("Post not found");
    ApiResponse.ok(res, post, "Blog post");
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const post = await Blog.create({
      ...req.body,
      author: req.user!.id,
      publishedAt: req.body.status === "published" ? new Date() : undefined,
    });
    ApiResponse.created(res, post, "Post created");
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const payload = { ...req.body };
    if (payload.status === "published") payload.publishedAt = new Date();
    const post = await Blog.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    if (!post) throw ApiError.notFound("Post not found");
    ApiResponse.ok(res, post, "Post updated");
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    const post = await Blog.findByIdAndDelete(req.params.id);
    if (!post) throw ApiError.notFound("Post not found");
    ApiResponse.ok(res, null, "Post deleted");
  }),
};
