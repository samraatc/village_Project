import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/ApiResponse";
import { Project } from "../models/Project.model";
import { Contribution } from "../models/Contribution.model";
import { User } from "../models/User.model";
import { Comment } from "../models/Comment.model";
import { UpdateRequest } from "../models/UpdateRequest.model";

export const analyticsController = {
  dashboard: asyncHandler(async (_req: Request, res: Response) => {
    const [
      projectCount,
      projectByStatus,
      contributionTotals,
      contributionsByType,
      userCount,
      pendingComments,
      pendingRequests,
      topViewed,
      monthlyContrib,
    ] = await Promise.all([
      Project.countDocuments(),
      Project.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Contribution.aggregate([
        { $match: { status: "received" } },
        { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } },
      ]),
      Contribution.aggregate([
        { $match: { status: "received" } },
        { $group: { _id: "$type", total: { $sum: "$amount" }, count: { $sum: 1 } } },
      ]),
      User.countDocuments(),
      Comment.countDocuments({ status: "pending" }),
      UpdateRequest.countDocuments({ status: "pending" }),
      Project.find({ isPublic: true })
        .sort("-views")
        .limit(5)
        .select("title slug views status category coverImage"),
      Contribution.aggregate([
        { $match: { status: "received" } },
        {
          $group: {
            _id: { year: { $year: "$date" }, month: { $month: "$date" } },
            total: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": -1, "_id.month": -1 } },
        { $limit: 12 },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
    ]);

    ApiResponse.ok(
      res,
      {
        counts: {
          projects: projectCount,
          users: userCount,
          pendingComments,
          pendingRequests,
        },
        projectByStatus,
        contribution: {
          totals: contributionTotals[0] ?? { total: 0, count: 0 },
          byType: contributionsByType,
          monthly: monthlyContrib,
        },
        topViewed,
      },
      "Dashboard analytics"
    );
  }),
};
