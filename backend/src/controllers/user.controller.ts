import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/ApiResponse";
import { ApiError } from "../utils/ApiError";
import { parsePagination, buildMeta } from "../utils/pagination";
import { User } from "../models/User.model";
import { FilterQuery } from "mongoose";
import { IUser } from "../models/User.model";

export const userController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const pagination = parsePagination(req, { limit: 20, sort: "-createdAt" });
    const q: FilterQuery<IUser> = {};
    if (req.query.role) q.role = req.query.role;
    if (req.query.isActive !== undefined) q.isActive = req.query.isActive === "true";
    if (req.query.search) {
      const search = String(req.query.search);
      q.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }
    const [items, total] = await Promise.all([
      User.find(q).sort(pagination.sort).skip(pagination.skip).limit(pagination.limit),
      User.countDocuments(q),
    ]);
    ApiResponse.ok(res, items, "Users", buildMeta(total, pagination));
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const user = await User.findById(req.params.id);
    if (!user) throw ApiError.notFound("User not found");
    ApiResponse.ok(res, user, "User");
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!user) throw ApiError.notFound("User not found");
    ApiResponse.ok(res, user, "User updated");
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) throw ApiError.notFound("User not found");
    ApiResponse.ok(res, null, "User deleted");
  }),
};
